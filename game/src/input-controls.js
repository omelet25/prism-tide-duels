// input-controls.js — mouse buttons and the full keyboard map.
// 1–7 play a card (or pick a reward), Space/Enter ends the turn or confirms,
// H toggles help, M mutes, Esc closes overlays. Mouse does everything too.

export function bindInputControls(handlers) {
  document.getElementById('end-turn-button').addEventListener('click', handlers.onEndTurn);
  document.getElementById('help-button').addEventListener('click', handlers.onToggleHelp);
  document.getElementById('mute-button').addEventListener('click', handlers.onToggleMute);

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '7') { handlers.onNumberKey(Number(key) - 1); return; }
    if (key === ' ' || key === 'enter') { event.preventDefault(); handlers.onConfirmKey(); return; }
    if (key === 'h') { handlers.onToggleHelp(); return; }
    if (key === 'm') { handlers.onToggleMute(); return; }
    if (key === 'escape') { handlers.onEscape(); }
  });
}

export function updateMuteButton(muted) {
  document.getElementById('mute-button').textContent = muted ? 'Sound off (M)' : 'Sound on (M)';
}
