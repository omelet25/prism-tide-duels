// screen-flow.js — title, reward choice, victory, defeat and help overlays.
// Every overlay floats over the live table, so both hands and the life totals
// stay visible behind the title and the result screens.

import { campaignSummary } from './duel-state.js';
import { createCardFace } from './card-renderer.js';

function showPanel(html, extraClass = '') {
  const root = document.getElementById('overlay-root');
  root.innerHTML = `<div class="overlay-shade"><div class="panel ${extraClass}">${html}</div></div>`;
  return root;
}
export function hideOverlay() { document.getElementById('overlay-root').innerHTML = ''; }

export function showTitleScreen(state, onStart) {
  const root = showPanel(`
    <div class="game-title">PRISM TIDE<br>DUELS</div>
    <div class="title-sub">A card game of four tides — out-chain three duelists.</div>
    <div class="tide-legend">
      <span class="legend-ember">▲ EMBER burns</span>
      <span class="legend-wave">● WAVE flows</span>
      <span class="legend-grove">◆ GROVE heals</span>
      <span class="legend-gloom">■ GLOOM drains</span>
    </div>
    <button class="big-button" id="start-button" type="button">▶ START DUEL</button>
    <div class="fine-print">Click cards or press 1–7 · Space ends turn · H help · M mute<br>
    Chain the same tide for combo power. The enemy intent is always shown — counter it!</div>`);
  root.querySelector('#start-button').addEventListener('click', onStart);
}

export function showRewardScreen(state, onPick) {
  const root = showPanel(`
    <div class="result-title result-victory" style="font-size:44px">ROUND WON! ★</div>
    <div class="title-sub">${state.opponent.name} yields. Choose a card to add to your deck (+12 life restored).</div>
    <div class="reward-row"></div>
    <div class="fine-print">Score ${state.score} · Next: a stronger duelist awaits.</div>`);
  const row = root.querySelector('.reward-row');
  state.rewardChoices.forEach((cardDef, index) => {
    const el = createCardFace(cardDef, { extraClass: 'reward-card', keyHint: String(index + 1) });
    el.addEventListener('click', () => onPick(index));
    row.appendChild(el);
  });
}

function statsRow(state) {
  const s = campaignSummary(state);
  return `<div class="result-stats">
    <div><b>${s.score}</b><small>FINAL SCORE</small></div>
    <div><b>${s.roundsWon} / 3</b><small>ROUNDS WON</small></div>
    <div><b>${s.cardsPlayed}</b><small>CARDS PLAYED</small></div>
    <div><b>×${s.bestCombo}</b><small>BEST COMBO</small></div>
    <div><b>${s.playerLife} ♥</b><small>LIFE LEFT</small></div>
  </div>`;
}

export function showVictoryScreen(state, onRestart) {
  const root = showPanel(`
    <div class="result-title result-victory">★ VICTORY ★</div>
    <div class="title-sub">All three duelists fall. The prism tide is yours, Tidecaller!</div>
    ${statsRow(state)}
    <button class="big-button" id="restart-button" type="button">↻ PLAY AGAIN</button>
    <div class="fine-print">Press Enter to play again · add ?seed=NUMBER to the address for a rematch.</div>`);
  root.querySelector('#restart-button').addEventListener('click', onRestart);
}

export function showDefeatScreen(state, onRestart) {
  const root = showPanel(`
    <div class="result-title result-defeat">☾ DEFEAT ☾</div>
    <div class="title-sub">${state.opponent.name} wins this time. Study the intent, shield earlier, chain harder.</div>
    ${statsRow(state)}
    <button class="big-button" id="restart-button" type="button">↻ TRY AGAIN</button>
    <div class="fine-print">Press Enter to retry · the same seed deals the same opening hand.</div>`);
  root.querySelector('#restart-button').addEventListener('click', onRestart);
}

export function showHelpScreen(onClose) {
  const root = showPanel(`
    <h2>How to duel</h2>
    <ul>
      <li><b>Goal:</b> beat 3 duelists in a row. Between rounds pick a reward card and heal 12.</li>
      <li><b>Energy:</b> 3 per turn. The gold diamond is a card's cost; the big number is its power.</li>
      <li><b>Tide combo:</b> playing the same tide (▲ ● ◆ ■) back-to-back adds +2, +4, +6 power.</li>
      <li><b>Enemy intent:</b> the red panel shows exactly what the foe will do — shield, heal, or kill first.</li>
      <li><b>Status:</b> 🔥 burn and ☠ venom tick each turn (venom grows), ✿ thorns bite attackers, ❄ weaken cuts foe damage, 🛡 shield blocks then fades.</li>
      <li><b>Controls:</b> click a card or press 1–7 · Space/Enter ends turn · H help · M mute · Esc closes.</li>
      <li><b>Seed:</b> add ?seed=NUMBER to the address to replay the same deals.</li>
    </ul>
    <button class="big-button" id="help-close" type="button">BACK TO THE DUEL</button>`, 'help-panel');
  root.querySelector('#help-close').addEventListener('click', onClose);
}
