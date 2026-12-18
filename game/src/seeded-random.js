// seeded-random.js — deterministic randomness so a seed always deals the same duel.
// The seed comes from ?seed= in the address bar; without one a fresh seed is rolled
// and shown on the table, so any game can be replayed exactly.

export function readSeedFromAddress() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('seed');
  const parsed = raw === null ? NaN : Number.parseInt(raw, 10);
  if (Number.isFinite(parsed)) return ((parsed % 100000) + 100000) % 100000;
  return Math.floor(Math.random() * 100000);
}

export function makeSeededRandom(seed) {
  let state = (seed * 2654435761 + 1013904223) >>> 0;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

export function shuffleWithRandom(items, random) {
  const deck = items.slice();
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function pickRandomItems(items, count, random) {
  return shuffleWithRandom(items, random).slice(0, count);
}
