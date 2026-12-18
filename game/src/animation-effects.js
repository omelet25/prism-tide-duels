// animation-effects.js — floating damage numbers, table shake, victory confetti.
// Pure decoration: removing this file would not change any rule.

const CONFETTI_COLOURS = ['#ff5a3c', '#ffd23c', '#3fd68f', '#38b6ff', '#b06ee8'];

export function floatNumber(text, colour, xPercent, yPercent) {
  const layer = document.getElementById('float-layer');
  const el = document.createElement('div');
  el.className = 'float-number';
  el.textContent = text;
  el.style.color = colour;
  el.style.left = `${xPercent}%`;
  el.style.top = `${yPercent}%`;
  layer.appendChild(el);
  window.setTimeout(() => el.remove(), 1200);
}

export function floatDamage(amount, onEnemy) {
  if (amount <= 0) return;
  floatNumber(`−${amount} ♥`, onEnemy ? '#ffb03c' : '#ff7a8a', onEnemy ? 16 : 16, onEnemy ? 12 : 66);
}
export function floatHeal(amount, onEnemy) {
  if (amount <= 0) return;
  floatNumber(`+${amount} ♥`, '#7be8b0', 16, onEnemy ? 12 : 66);
}
export function floatShield(amount, onEnemy) {
  if (amount <= 0) return;
  floatNumber(`🛡 +${amount}`, '#9fd8e8', 16, onEnemy ? 12 : 66);
}
export function floatCombo(chain, bonus) {
  floatNumber(`COMBO ×${chain}  +${bonus}`, '#ffd23c', 42, 38);
}

export function shakeTable() {
  const app = document.getElementById('app');
  app.classList.remove('shake');
  void app.offsetWidth; // restart the animation
  app.classList.add('shake');
}

export function rainConfetti(count = 70) {
  const layer = document.getElementById('float-layer');
  for (let i = 0; i < count; i += 1) {
    const bit = document.createElement('div');
    bit.className = 'confetti-bit';
    bit.style.left = `${Math.random() * 98}%`;
    bit.style.top = '-24px';
    bit.style.background = CONFETTI_COLOURS[i % CONFETTI_COLOURS.length];
    bit.style.animationDelay = `${Math.random() * 0.9}s`;
    layer.appendChild(bit);
    window.setTimeout(() => bit.remove(), 3600);
  }
}
