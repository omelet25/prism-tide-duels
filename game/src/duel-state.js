// duel-state.js — the whole game state and how a duel, a round and a turn begin.
// Rules that change life, shield or status live in card-effects.js; this file
// only builds and resets state so every screen renders from one source of truth.

import { CARD_BY_ID, OPPONENTS, STARTER_DECK_IDS } from './card-catalog.js';
import { makeSeededRandom, shuffleWithRandom } from './seeded-random.js';

export const PLAYER_MAX_LIFE = 46;
export const PLAYER_MAX_ENERGY = 3;
export const HAND_LIMIT = 7;

function makeFighter(name, life) {
  return {
    name, life, maxLife: life, shield: 0, burn: 0, venom: 0, thorns: 0, weaken: 0,
    hand: [], deck: [], discard: [],
  };
}

export function createCampaign(seed) {
  return {
    seed,
    random: makeSeededRandom(seed),
    screen: 'title', // title | duel | reward | victory | defeat
    roundIndex: 0,
    score: 0,
    cardsPlayed: 0,
    bestCombo: 0,
    deckIds: STARTER_DECK_IDS.slice(),
    player: makeFighter('You, Tidecaller', PLAYER_MAX_LIFE),
    enemy: makeFighter('', 1),
    opponent: OPPONENTS[0],
    energy: PLAYER_MAX_ENERGY,
    enemyEnergy: 3,
    turn: 'player', // player | enemy | over
    comboTide: null,
    comboChain: 0,
    playedThisTurn: [],
    intent: null,
    message: 'Play cards, then end your turn.',
    rewardChoices: [],
    busy: false,
  };
}

export function drawCards(state, fighter, count) {
  for (let n = 0; n < count; n += 1) {
    if (fighter.hand.length >= HAND_LIMIT) return;
    if (fighter.deck.length === 0) {
      if (fighter.discard.length === 0) return; // empty everywhere: simply no draw
      fighter.deck = shuffleWithRandom(fighter.discard, state.random);
      fighter.discard = [];
    }
    fighter.hand.push(fighter.deck.pop());
  }
}

export function startRound(state, roundIndex, keepPlayerLife) {
  const opponent = OPPONENTS[roundIndex];
  state.roundIndex = roundIndex;
  state.opponent = opponent;
  const playerLife = keepPlayerLife ? Math.min(PLAYER_MAX_LIFE, state.player.life + 12) : PLAYER_MAX_LIFE;
  state.player = makeFighter('You, Tidecaller', PLAYER_MAX_LIFE);
  state.player.life = playerLife;
  state.player.deck = shuffleWithRandom(state.deckIds.map((id) => CARD_BY_ID[id]), state.random);
  state.enemy = makeFighter(opponent.name, opponent.life);
  state.enemy.deck = shuffleWithRandom(opponent.deckIds.map((id) => CARD_BY_ID[id]), state.random);
  drawCards(state, state.player, 5);
  drawCards(state, state.enemy, 4);
  state.energy = PLAYER_MAX_ENERGY;
  state.enemyEnergy = opponent.energy;
  state.turn = 'player';
  state.comboTide = null;
  state.comboChain = 0;
  state.playedThisTurn = [];
  state.intent = null;
  state.screen = 'duel';
  state.busy = false;
  state.message = `${opponent.name}: “${opponent.taunt}”`;
  return state;
}

export function beginPlayerTurn(state) {
  state.turn = 'player';
  state.energy = PLAYER_MAX_ENERGY;
  state.comboTide = null;
  state.comboChain = 0;
  state.playedThisTurn = [];
  state.player.shield = 0;
  drawCards(state, state.player, 2);
  state.message = 'Your turn — chain one tide for combo power.';
}

export function isDuelOver(state) {
  return state.enemy.life <= 0 || state.player.life <= 0;
}

export function campaignSummary(state) {
  return {
    score: state.score,
    roundsWon: state.enemy.life <= 0 ? state.roundIndex + 1 : state.roundIndex,
    cardsPlayed: state.cardsPlayed,
    bestCombo: state.bestCombo,
    playerLife: Math.max(0, state.player.life),
  };
}
