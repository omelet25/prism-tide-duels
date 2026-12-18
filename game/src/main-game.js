// main-game.js — wires state, rules, AI, rendering, input and sound together.
// Turn flow: player plays any affordable cards -> end turn -> status ticks ->
// enemy executes its announced intent -> new intent is planned and shown.

import { CARD_CATALOG } from './card-catalog.js';
import { readSeedFromAddress, pickRandomItems } from './seeded-random.js';
import { createCampaign, startRound, beginPlayerTurn, drawCards, isDuelOver } from './duel-state.js';
import { applyCardEffect, comboBonusFor, tickStatuses } from './card-effects.js';
import { planEnemyTurn } from './opponent-ai.js';
import { renderTable } from './table-renderer.js';
import {
  showTitleScreen, showRewardScreen, showVictoryScreen, showDefeatScreen, showHelpScreen, hideOverlay,
} from './screen-flow.js';
import { bindInputControls, updateMuteButton } from './input-controls.js';
import { floatDamage, floatHeal, floatShield, floatCombo, shakeTable, rainConfetti } from './animation-effects.js';
import {
  playCardSound, playHitSound, playShieldSound, playHealSound, playComboSound,
  playTurnSound, playVictoryFanfare, playDefeatDirge, toggleMuted,
} from './sound-synth.js';

const seed = readSeedFromAddress();
let state = createCampaign(seed);
let helpOpen = false;
const wait = (ms) => new Promise((resolve) => window.setTimeout(resolve, ms));

function render() { renderTable(state, { onPlayCard: playPlayerCard }); }

function refreshIntent() { state.intent = planEnemyTurn(state); }

function announceEvent(event, onEnemy) {
  floatDamage(event.damage, onEnemy);
  floatHeal(event.healed, onEnemy ? false : true);
  floatShield(event.shielded, !onEnemy);
  if (event.damage >= 10) { shakeTable(); playHitSound(true); }
  else if (event.damage > 0) playHitSound(false);
  if (event.shielded > 0) playShieldSound();
  if (event.healed > 0) playHealSound();
}

function playPlayerCard(index) {
  if (state.screen !== 'duel' || state.turn !== 'player' || state.busy || helpOpen) return;
  const cardDef = state.player.hand[index];
  if (!cardDef) return;
  if (cardDef.cost > state.energy) {
    state.message = `Not enough energy for ${cardDef.name} (cost ${cardDef.cost}).`;
    render();
    return;
  }
  const bonus = comboBonusFor(state, cardDef);
  state.energy -= cardDef.cost;
  state.player.hand.splice(index, 1);
  state.player.discard.push(cardDef);
  state.comboChain = state.comboTide === cardDef.tide ? state.comboChain + 1 : 1;
  state.comboTide = cardDef.tide;
  state.bestCombo = Math.max(state.bestCombo, state.comboChain);
  state.cardsPlayed += 1;
  state.playedThisTurn.push(cardDef);
  const event = applyCardEffect(state, state.player, state.enemy, cardDef, bonus);
  state.score += event.damage * 10 + event.healed * 4 + event.shielded * 3 + (bonus > 0 ? bonus * 15 : 0);
  state.message = `${cardDef.name}: ${event.text}${bonus > 0 ? ` (combo +${bonus}!)` : ''}`;
  playCardSound(cardDef.tide);
  if (bonus > 0) { floatCombo(state.comboChain, bonus); playComboSound(state.comboChain); }
  announceEvent(event, true);
  refreshIntent();
  render();
  checkDuelEnd();
}

async function endPlayerTurn() {
  if (state.screen !== 'duel' || state.turn !== 'player' || state.busy || helpOpen) return;
  state.busy = true;
  state.turn = 'enemy';
  playTurnSound();
  render();
  await wait(420);

  const burnDamage = tickStatuses(state.enemy);
  if (burnDamage > 0) {
    state.message = `Status effects bite ${state.opponent.name} for ${burnDamage}.`;
    floatDamage(burnDamage, true);
    render();
    await wait(520);
    if (checkDuelEnd()) return;
  }

  state.enemy.shield = 0;
  const plan = state.intent ? state.intent.plan : [];
  let chainTide = null;
  let chain = 0;
  for (const step of plan) {
    const cardDef = step.cardDef;
    const handIndex = state.enemy.hand.indexOf(cardDef);
    if (handIndex < 0) continue;
    state.enemy.hand.splice(handIndex, 1);
    state.enemy.discard.push(cardDef);
    chain = chainTide === cardDef.tide ? chain + 1 : 1;
    chainTide = cardDef.tide;
    const bonus = Math.max(0, step.combo - (state.enemy.weaken > 0 && isDamagingKind(cardDef.kind) ? state.enemy.weaken : 0));
    const weakened = isDamagingKind(cardDef.kind) ? state.enemy.weaken : 0;
    const event = applyWeakenedCard(cardDef, bonus, weakened);
    state.message = `${state.opponent.name} plays ${cardDef.name}: ${event.text}`;
    playCardSound(cardDef.tide);
    announceEvent(event, false);
    render();
    await wait(640);
    if (checkDuelEnd()) return;
  }
  state.enemy.weaken = 0;
  drawCards(state, state.enemy, 1);

  const playerStatus = tickStatuses(state.player);
  if (playerStatus > 0) {
    state.message = `Burn and venom bite you for ${playerStatus}.`;
    floatDamage(playerStatus, false);
    render();
    await wait(520);
    if (checkDuelEnd()) return;
  }
  beginPlayerTurn(state);
  refreshIntent();
  state.busy = false;
  render();
}

function isDamagingKind(kind) { return kind === 'hit' || kind === 'drain' || kind === 'weaken'; }

// Weaken reduces the power of damaging enemy cards; implemented by temporarily
// presenting a reduced-power copy to the shared effect engine.
function applyWeakenedCard(cardDef, bonus, weakened) {
  if (weakened <= 0) return applyCardEffect(state, state.enemy, state.player, cardDef, bonus);
  const reduced = { ...cardDef, power: Math.max(0, cardDef.power - weakened) };
  return applyCardEffect(state, state.enemy, state.player, reduced, bonus);
}

function checkDuelEnd() {
  if (!isDuelOver(state)) return false;
  state.turn = 'over';
  state.busy = false;
  if (state.player.life <= 0) {
    state.screen = 'defeat';
    state.message = 'Your life reaches zero.';
    render();
    playDefeatDirge();
    showDefeatScreen(state, restartCampaign);
    return true;
  }
  state.score += 300 + state.roundIndex * 200 + Math.max(0, state.player.life) * 5;
  if (state.roundIndex >= 2) {
    state.screen = 'victory';
    state.message = 'The Eclipse Warden falls!';
    render();
    playVictoryFanfare();
    rainConfetti(80);
    showVictoryScreen(state, restartCampaign);
    return true;
  }
  state.screen = 'reward';
  state.rewardChoices = pickRewardChoices();
  state.message = 'Round won — choose your reward.';
  render();
  playVictoryFanfare();
  rainConfetti(40);
  showRewardScreen(state, pickReward);
  return true;
}

function pickRewardChoices() {
  const pool = CARD_CATALOG.filter((c) => c.cost >= 2);
  return pickRandomItems(pool, 3, state.random);
}

function pickReward(index) {
  const choice = state.rewardChoices[index];
  if (!choice) return;
  state.deckIds.push(choice.id);
  hideOverlay();
  startRound(state, state.roundIndex + 1, true);
  refreshIntent();
  render();
}

function startCampaign() {
  hideOverlay();
  if (state.screen === 'title' && state.player.hand.length > 0) {
    // The title already sits over the dealt table; keep that exact hand.
    state.screen = 'duel';
    state.message = `${state.opponent.name}: “${state.opponent.taunt}”`;
    refreshIntent();
    render();
    return;
  }
  startRound(state, 0, false);
  refreshIntent();
  render();
}

function restartCampaign() {
  state = createCampaign(seed);
  hideOverlay();
  startRound(state, 0, false);
  refreshIntent();
  render();
}

function toggleHelp() {
  if (helpOpen) { helpOpen = false; hideOverlay(); restoreScreenOverlay(); return; }
  helpOpen = true;
  showHelpScreen(toggleHelp);
}
function restoreScreenOverlay() {
  if (state.screen === 'title') showTitleScreen(state, startCampaign);
  else if (state.screen === 'reward') showRewardScreen(state, pickReward);
  else if (state.screen === 'victory') showVictoryScreen(state, restartCampaign);
  else if (state.screen === 'defeat') showDefeatScreen(state, restartCampaign);
}

// Boot: deal the first duel behind the title so the cover shows the full table.
startRound(state, 0, false);
state.screen = 'title';
refreshIntent();
render();
showTitleScreen(state, startCampaign);

bindInputControls({
  onEndTurn: endPlayerTurn,
  onToggleHelp: toggleHelp,
  onToggleMute: () => updateMuteButton(toggleMuted()),
  onNumberKey: (index) => {
    if (helpOpen) return;
    if (state.screen === 'reward') pickReward(index);
    else playPlayerCard(index);
  },
  onConfirmKey: () => {
    if (helpOpen) { toggleHelp(); return; }
    if (state.screen === 'title') startCampaign();
    else if (state.screen === 'victory' || state.screen === 'defeat') restartCampaign();
    else endPlayerTurn();
  },
  onEscape: () => { if (helpOpen) toggleHelp(); },
});
