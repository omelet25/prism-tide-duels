// table-renderer.js — paints the whole table from state: portraits, life bars,
// both hands, the enemy intent, combo meter, decks, energy and banners.

import { TIDES } from './card-catalog.js';
import { statusChips } from './card-effects.js';
import { describeIntent, intentHeadlineCard } from './opponent-ai.js';
import { createCardFace, createEnemyCardBack, createPlayedChip } from './card-renderer.js';
import { PLAYER_MAX_ENERGY } from './duel-state.js';

function setText(id, text) { document.getElementById(id).textContent = text; }
function setBarWidth(id, life, maxLife) {
  document.getElementById(id).style.width = `${Math.max(0, Math.min(100, (life / maxLife) * 100))}%`;
}
function renderStatusChips(id, fighter) {
  const row = document.getElementById(id);
  row.innerHTML = '';
  for (const chip of statusChips(fighter)) {
    const el = document.createElement('span');
    el.className = 'status-chip';
    el.textContent = chip;
    row.appendChild(el);
  }
}

export function renderTable(state, handlers) {
  setText('round-banner', `Round ${state.roundIndex + 1} of 3 — ${state.opponent.name}`);
  setText('score-banner', `★ Score ${state.score}`);
  setText('seed-banner', `Seed ${state.seed}`);
  setText('enemy-face', state.opponent.face);
  setText('enemy-name', state.opponent.name);
  setText('enemy-life', String(Math.max(0, state.enemy.life)));
  setText('enemy-life-max', `/ ${state.enemy.maxLife}`);
  setBarWidth('enemy-life-fill', state.enemy.life, state.enemy.maxLife);
  setText('player-life', String(Math.max(0, state.player.life)));
  setBarWidth('player-life-fill', state.player.life, state.player.maxLife);
  renderStatusChips('enemy-status', state.enemy);
  renderStatusChips('player-status', state.player);

  const pips = document.getElementById('energy-pips');
  pips.innerHTML = '';
  for (let i = 0; i < PLAYER_MAX_ENERGY; i += 1) {
    const pip = document.createElement('span');
    pip.className = `energy-pip${i < state.energy ? '' : ' spent'}`;
    pips.appendChild(pip);
  }
  setText('energy-text', `${state.energy} / ${PLAYER_MAX_ENERGY}`);

  const enemyHand = document.getElementById('enemy-hand');
  enemyHand.innerHTML = '';
  state.enemy.hand.forEach((_, index) => enemyHand.appendChild(createEnemyCardBack(index)));

  const intentSlot = document.getElementById('intent-card-slot');
  intentSlot.innerHTML = '';
  const headline = intentHeadlineCard(state);
  if (headline) intentSlot.appendChild(createCardFace(headline, { mini: true }));
  setText('intent-text', describeIntent(state));

  const comboPips = document.getElementById('combo-pips');
  if (state.comboChain > 0 && state.comboTide) {
    const tide = TIDES[state.comboTide];
    comboPips.textContent = tide.glyph.repeat(state.comboChain);
    comboPips.style.color = { ember: '#ff8a5c', wave: '#5cc8ff', grove: '#7be8b0', gloom: '#c99aff' }[state.comboTide];
    setText('combo-text', `${tide.label} chain ×${state.comboChain} — next ${tide.label} card +${Math.min(6, state.comboChain * 2)} power!`);
  } else {
    comboPips.textContent = '▲ ● ◆ ■';
    comboPips.style.color = '#5a7a8c';
    setText('combo-text', 'Chain one tide for +2 power');
  }

  setText('turn-banner', state.screen !== 'duel' ? 'Prism Tide Duels'
    : state.turn === 'player' ? '⚔ Your turn' : state.turn === 'enemy' ? '☾ Enemy turn' : 'Duel over');
  setText('message-line', state.message);
  const playedRow = document.getElementById('played-row');
  playedRow.innerHTML = '';
  state.playedThisTurn.forEach((cardDef) => playedRow.appendChild(createPlayedChip(cardDef)));
  setText('draw-count', String(state.player.deck.length));
  setText('discard-count', String(state.player.discard.length));

  const playerHand = document.getElementById('player-hand');
  playerHand.innerHTML = '';
  state.player.hand.forEach((cardDef, index) => {
    const affordable = cardDef.cost <= state.energy && state.turn === 'player' && !state.busy;
    const el = createCardFace(cardDef, {
      keyHint: String(index + 1),
      extraClass: `hand-card${affordable ? '' : ' unaffordable'}${state.comboTide === cardDef.tide && state.comboChain > 0 ? ' combo-glow' : ''}`,
    });
    el.style.animationDelay = `${index * 60}ms`;
    el.addEventListener('click', () => handlers.onPlayCard(index));
    playerHand.appendChild(el);
  });

  document.getElementById('end-turn-button').disabled =
    !(state.screen === 'duel' && state.turn === 'player' && !state.busy);
}
