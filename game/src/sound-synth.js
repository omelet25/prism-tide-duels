// sound-synth.js — every sound is synthesised with WebAudio; no audio files.
// Sounds only start after a user gesture, and M / the button mutes everything.

let audioContext = null;
let muted = false;

export function isMuted() { return muted; }
export function toggleMuted() { muted = !muted; return muted; }

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    audioContext = new Factory();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(frequency, seconds, type, volume, delay = 0, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();
  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);
  if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
  oscillator.connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + seconds + 0.02);
}

export function playCardSound(tide) {
  const base = { ember: 392, wave: 330, grove: 294, gloom: 233 }[tide] || 330;
  tone(base, 0.16, 'triangle', 0.16);
  tone(base * 1.5, 0.2, 'sine', 0.1, 0.05);
}
export function playHitSound(big) {
  tone(big ? 140 : 190, 0.22, 'sawtooth', 0.14, 0, 60);
}
export function playShieldSound() { tone(520, 0.18, 'sine', 0.12); tone(780, 0.22, 'sine', 0.08, 0.06); }
export function playHealSound() { tone(523, 0.2, 'sine', 0.1); tone(659, 0.24, 'sine', 0.1, 0.09); tone(784, 0.3, 'sine', 0.09, 0.18); }
export function playComboSound(chain) { tone(440 + chain * 110, 0.22, 'square', 0.07); tone(660 + chain * 110, 0.26, 'square', 0.06, 0.07); }
export function playTurnSound() { tone(262, 0.14, 'triangle', 0.1); }
export function playVictoryFanfare() {
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.14, i * 0.13));
}
export function playDefeatDirge() {
  [392, 330, 262, 196].forEach((f, i) => tone(f, 0.42, 'sine', 0.13, i * 0.2));
}
