// card-effects.js — what every card kind does, damage through shield, status ticks,
// and the same-tide combo bonus. Returns human-readable events for the renderer.

import { drawCards } from './duel-state.js';

export function comboBonusFor(state, cardDef) {
  if (state.comboTide !== cardDef.tide) return 0;
  return Math.min(6, state.comboChain * 2); // 2nd card +2, 3rd +4, 4th +6
}

export function dealDamage(target, amount) {
  const blocked = Math.min(target.shield, amount);
  target.shield -= blocked;
  const through = amount - blocked;
  target.life -= through;
  return { blocked, through };
}

function healFighter(fighter, amount) {
  const before = fighter.life;
  fighter.life = Math.min(fighter.maxLife, fighter.life + amount);
  return fighter.life - before;
}

// Applies one card from `actor` against `foe`. `bonus` is the combo bonus.
// Returns an event { text, damage, healed, shielded } for floating numbers.
export function applyCardEffect(state, actor, foe, cardDef, bonus) {
  const power = cardDef.power + bonus;
  const event = { text: '', damage: 0, healed: 0, shielded: 0, cardDef };
  switch (cardDef.kind) {
    case 'hit': {
      const hit = dealDamage(foe, power);
      event.damage = hit.through; event.text = `⚔ ${power} damage`;
      if (cardDef.id === 'wave-maelstrom') drawCards(state, actor, 1);
      if (cardDef.id === 'gloom-eclipse') foe.weaken += 3;
      break;
    }
    case 'shield':
      actor.shield += power; event.shielded = power; event.text = `🛡 +${power} shield`;
      break;
    case 'heal':
      event.healed = healFighter(actor, power); event.text = `✚ heal ${event.healed}`;
      if (cardDef.id === 'grove-elder') { actor.shield += 6; event.shielded = 6; }
      break;
    case 'draw':
      drawCards(state, actor, cardDef.power); event.text = `🃏 draw ${cardDef.power}`;
      break;
    case 'burn':
      foe.burn += power; event.text = `🔥 burn ${power}/turn`;
      break;
    case 'venom':
      foe.venom += power; event.text = `☠ venom ${power}, growing`;
      break;
    case 'drain': {
      const hit = dealDamage(foe, power);
      event.damage = hit.through;
      event.healed = healFighter(actor, power);
      event.text = `♥ drain ${power}`;
      break;
    }
    case 'surge':
      if (actor === state.player) state.energy += 1; else state.enemyEnergy += 1;
      drawCards(state, actor, 1); event.text = '⚡ +1 energy, draw 1';
      break;
    case 'weaken': {
      const hit = dealDamage(foe, power);
      event.damage = hit.through;
      foe.weaken += cardDef.power;
      event.text = `❄ ${power} damage, foe weakened`;
      break;
    }
    case 'thorns':
      actor.thorns += power; event.text = `✿ thorns ${power}`;
      break;
    default:
      event.text = cardDef.text;
  }
  // Thorns bite back when a damaging card lands on a thorny fighter.
  if (event.damage > 0 && foe.thorns > 0 && foe.life > 0) {
    const bite = dealDamage(actor, foe.thorns);
    event.thornsDamage = bite.through;
  }
  return event;
}

// Start-of-turn status: burn ticks flat, venom ticks then grows by 1.
// Returns the total damage dealt, for the message line.
export function tickStatuses(fighter) {
  let total = 0;
  if (fighter.burn > 0) { total += dealDamage(fighter, fighter.burn).through; }
  if (fighter.venom > 0) {
    total += dealDamage(fighter, fighter.venom).through;
    fighter.venom += 1;
  }
  return total;
}

export function statusChips(fighter) {
  const chips = [];
  if (fighter.shield > 0) chips.push(`🛡 ${fighter.shield}`);
  if (fighter.burn > 0) chips.push(`🔥 ${fighter.burn}`);
  if (fighter.venom > 0) chips.push(`☠ ${fighter.venom}`);
  if (fighter.thorns > 0) chips.push(`✿ ${fighter.thorns}`);
  if (fighter.weaken > 0) chips.push(`❄ −${fighter.weaken}`);
  return chips;
}
