// card-catalog.js — the four tides and all 32 original cards, plus the three opponents.
// Each tide is told apart by colour AND shape: ember triangle, wave circle,
// grove diamond, gloom square. Power is the big readable number on the card.

export const TIDES = {
  ember: { label: 'Ember', glyph: '▲', cssClass: 'tide-ember' },
  wave: { label: 'Wave', glyph: '●', cssClass: 'tide-wave' },
  grove: { label: 'Grove', glyph: '◆', cssClass: 'tide-grove' },
  gloom: { label: 'Gloom', glyph: '■', cssClass: 'tide-gloom' },
};

// kind: hit | shield | heal | draw | burn | venom | drain | surge | weaken | thorns
function card(id, name, tide, cost, power, kind, text) {
  return { id, name, tide, cost, power, kind, text };
}

export const CARD_CATALOG = [
  // Ember ▲ — direct fire and burning over time
  card('ember-spark', 'Cinder Spark', 'ember', 0, 3, 'hit', 'Deal 3 damage.'),
  card('ember-lance', 'Flame Lance', 'ember', 1, 6, 'hit', 'Deal 6 damage.'),
  card('ember-brand', 'Smoulder Brand', 'ember', 1, 3, 'burn', 'Burn 3: damage each turn.'),
  card('ember-wall', 'Ashen Bulwark', 'ember', 1, 7, 'shield', 'Gain 7 shield.'),
  card('ember-fan', 'Bellows Fan', 'ember', 1, 2, 'draw', 'Draw 2 cards.'),
  card('ember-arc', 'Solar Arc', 'ember', 2, 10, 'hit', 'Deal 10 damage.'),
  card('ember-pyro', 'Pyre Heart', 'ember', 2, 5, 'burn', 'Burn 5: damage each turn.'),
  card('ember-comet', 'Comet Fall', 'ember', 3, 16, 'hit', 'Deal 16 damage.'),
  // Wave ● — flow, energy and frosty control
  card('wave-splash', 'Cold Splash', 'wave', 0, 2, 'weaken', 'Deal 2, weaken foe by 2.'),
  card('wave-jet', 'Pressure Jet', 'wave', 1, 5, 'hit', 'Deal 5 damage.'),
  card('wave-tide', 'Rising Tide', 'wave', 1, 1, 'surge', 'Gain 1 energy, draw 1.'),
  card('wave-shell', 'Shell Ward', 'wave', 1, 8, 'shield', 'Gain 8 shield.'),
  card('wave-mist', 'Healing Mist', 'wave', 1, 6, 'heal', 'Heal 6 life.'),
  card('wave-undertow', 'Undertow', 'wave', 2, 9, 'hit', 'Deal 9 damage.'),
  card('wave-frost', 'Frost Lock', 'wave', 2, 4, 'weaken', 'Deal 4, weaken foe by 4.'),
  card('wave-maelstrom', 'Maelstrom', 'wave', 3, 14, 'hit', 'Deal 14, draw 1.'),
  // Grove ◆ — healing, thorns and steady growth
  card('grove-thorn', 'Thorn Flick', 'grove', 0, 3, 'hit', 'Deal 3 damage.'),
  card('grove-bark', 'Bark Armour', 'grove', 1, 9, 'shield', 'Gain 9 shield.'),
  card('grove-berry', 'Moon Berries', 'grove', 1, 8, 'heal', 'Heal 8 life.'),
  card('grove-bramble', 'Bramble Coat', 'grove', 1, 4, 'thorns', 'Thorns 4: attackers bleed.'),
  card('grove-seed', 'Seed Scatter', 'grove', 1, 2, 'draw', 'Draw 2 cards.'),
  card('grove-antler', 'Antler Charge', 'grove', 2, 11, 'hit', 'Deal 11 damage.'),
  card('grove-venom', 'Venom Sap', 'grove', 2, 4, 'venom', 'Venom 4: grows each turn.'),
  card('grove-elder', 'Elder Canopy', 'grove', 3, 14, 'heal', 'Heal 14, gain 6 shield.'),
  // Gloom ■ — draining shadows and venom
  card('gloom-nip', 'Shadow Nip', 'gloom', 0, 3, 'hit', 'Deal 3 damage.'),
  card('gloom-drain', 'Soul Siphon', 'gloom', 1, 4, 'drain', 'Deal 4, heal 4.'),
  card('gloom-veil', 'Umbral Veil', 'gloom', 1, 8, 'shield', 'Gain 8 shield.'),
  card('gloom-whisper', 'Grave Whisper', 'gloom', 1, 3, 'weaken', 'Deal 3, weaken foe by 3.'),
  card('gloom-venom', 'Widow Venom', 'gloom', 2, 5, 'venom', 'Venom 5: grows each turn.'),
  card('gloom-reaper', 'Reaper Stroke', 'gloom', 2, 12, 'hit', 'Deal 12 damage.'),
  card('gloom-feast', 'Midnight Feast', 'gloom', 2, 7, 'drain', 'Deal 7, heal 7.'),
  card('gloom-eclipse', 'Eclipse Maw', 'gloom', 3, 15, 'hit', 'Deal 15, weaken foe by 3.'),
];

export const CARD_BY_ID = Object.fromEntries(CARD_CATALOG.map((c) => [c.id, c]));

// A balanced starter deck: two copies of the cheap core, one of each finisher.
export const STARTER_DECK_IDS = [
  'ember-spark', 'ember-lance', 'ember-lance', 'ember-brand', 'ember-wall', 'ember-fan', 'ember-arc',
  'wave-splash', 'wave-jet', 'wave-jet', 'wave-tide', 'wave-shell', 'wave-mist', 'wave-undertow',
  'grove-thorn', 'grove-bark', 'grove-bark', 'grove-berry', 'grove-bramble', 'grove-seed', 'grove-antler',
  'gloom-nip', 'gloom-drain', 'gloom-drain', 'gloom-veil', 'gloom-whisper', 'gloom-reaper',
];

export const OPPONENTS = [
  {
    name: 'Mira of the Shallows', face: '◐', life: 26, energy: 3, personality: 'cautious',
    deckIds: ['wave-jet', 'wave-shell', 'wave-mist', 'grove-bark', 'grove-thorn', 'wave-splash',
      'grove-berry', 'wave-jet', 'grove-antler', 'wave-shell', 'ember-lance', 'grove-seed'],
    taunt: 'The shallows hide sharp shells.',
  },
  {
    name: 'Bram the Bramble Knight', face: '♞', life: 34, energy: 3, personality: 'bruiser',
    deckIds: ['grove-antler', 'grove-bramble', 'ember-arc', 'grove-bark', 'ember-lance', 'grove-venom',
      'ember-brand', 'grove-antler', 'ember-wall', 'grove-berry', 'ember-lance', 'grove-bramble'],
    taunt: 'Every path through my wood is thorns.',
  },
  {
    name: 'The Eclipse Warden', face: '☾', life: 38, energy: 3, personality: 'ruthless',
    deckIds: ['gloom-reaper', 'gloom-venom', 'ember-comet', 'gloom-veil', 'gloom-drain', 'ember-pyro',
      'gloom-eclipse', 'gloom-feast', 'ember-arc', 'gloom-whisper', 'gloom-reaper', 'ember-brand'],
    taunt: 'Your tide goes out. Mine does not.',
  },
];

export function describeCardPower(cardDef) {
  const icons = { hit: '⚔', shield: '🛡', heal: '✚', draw: '🃏', burn: '🔥',
    venom: '☠', drain: '♥', surge: '⚡', weaken: '❄', thorns: '✿' };
  return `${icons[cardDef.kind] || '✦'} ${cardDef.power}`;
}
