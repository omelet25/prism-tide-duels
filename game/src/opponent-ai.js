// opponent-ai.js — the opponent reads the table and commits to a readable plan.
// The plan is chosen before the player's turn ends and shown as the enemy
// intent, so every enemy move can be anticipated and countered with shield,
// healing or a faster kill. Personalities change what the AI values.

function scoreCardForAi(state, cardDef) {
  const foe = state.player;
  const self = state.enemy;
  const personality = state.opponent.personality;
  let score = cardDef.power;
  if (cardDef.kind === 'hit' || cardDef.kind === 'drain' || cardDef.kind === 'weaken') {
    score += 3;
    if (cardDef.power >= foe.life + foe.shield) score += 100; // take the kill
    if (personality === 'bruiser') score += 3;
    if (personality === 'ruthless') score += 5;
  }
  if (cardDef.kind === 'shield' || cardDef.kind === 'thorns') {
    score += self.life < self.maxLife * 0.45 ? 7 : 1;
    if (personality === 'cautious') score += 1;
  }
  if (cardDef.kind === 'heal') score += self.life < self.maxLife * 0.55 ? 8 : -4;
  if (cardDef.kind === 'burn' || cardDef.kind === 'venom') score += personality === 'ruthless' ? 6 : 3;
  if (cardDef.kind === 'draw' || cardDef.kind === 'surge') score += 2;
  return score - cardDef.cost;
}

// Greedy plan within the energy budget, best card first, same-tide aware.
export function planEnemyTurn(state) {
  const budget = state.enemyEnergy;
  const candidates = state.enemy.hand
    .map((cardDef, index) => ({ cardDef, index, score: scoreCardForAi(state, cardDef) }))
    .sort((a, b) => b.score - a.score);
  const plan = [];
  let spent = 0;
  let chainTide = null;
  for (const candidate of candidates) {
    if (spent + candidate.cardDef.cost > budget) continue;
    if (candidate.score < 0 && plan.length > 0) continue;
    const combo = chainTide === candidate.cardDef.tide ? 2 : 0;
    plan.push({ ...candidate, combo });
    spent += candidate.cardDef.cost;
    chainTide = candidate.cardDef.tide;
    if (plan.length >= 3) break;
  }
  if (plan.length === 0 && candidates.length > 0) {
    const cheapest = candidates.slice().sort((a, b) => a.cardDef.cost - b.cardDef.cost)[0];
    if (cheapest.cardDef.cost <= budget) plan.push({ ...cheapest, combo: 0 });
  }
  return { plan, spent };
}

export function describeIntent(state) {
  const { plan } = state.intent || { plan: [] };
  if (plan.length === 0) return 'The foe gathers strength…';
  let damage = 0; let shield = 0; let other = [];
  for (const step of plan) {
    const power = Math.max(0, step.cardDef.power + step.combo - (isDamaging(step.cardDef) ? state.enemy.weaken : 0));
    if (isDamaging(step.cardDef)) damage += power;
    else if (step.cardDef.kind === 'shield') shield += power;
    else other.push(step.cardDef.name);
  }
  const parts = [];
  if (damage > 0) parts.push(`⚔ ${damage} dmg`);
  if (shield > 0) parts.push(`🛡 +${shield}`);
  if (other.length > 0) parts.push(other.join(' + '));
  return `Next: ${parts.join(' · ')} — counter it!`;
}

function isDamaging(cardDef) {
  return cardDef.kind === 'hit' || cardDef.kind === 'drain' || cardDef.kind === 'weaken';
}

export function intentHeadlineCard(state) {
  const plan = state.intent ? state.intent.plan : [];
  return plan.length > 0 ? plan[0].cardDef : null;
}
