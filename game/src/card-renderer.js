// card-renderer.js — builds one card face (or an enemy card back) as DOM.
// Cost sits in a gold diamond, the tide glyph is huge, power is the biggest
// number on the card: readable even shrunk to thumbnail size.

import { TIDES, describeCardPower } from './card-catalog.js';

export function createCardFace(cardDef, options = {}) {
  const tide = TIDES[cardDef.tide];
  const el = document.createElement('div');
  el.className = `card ${tide.cssClass}${options.mini ? ' mini-card' : ''}${options.extraClass ? ` ${options.extraClass}` : ''}`;
  el.dataset.cardId = cardDef.id;
  el.setAttribute('role', 'button');
  el.setAttribute('aria-label', `${cardDef.name}, cost ${cardDef.cost}, ${cardDef.text}`);
  el.innerHTML = `
    <span class="cost-badge" title="Energy cost">${cardDef.cost}</span>
    <div class="suit-glyph">${tide.glyph}</div>
    <div class="card-name">${cardDef.name}</div>
    <div class="card-power">${describeCardPower(cardDef)}</div>
    <div class="card-text">${cardDef.text}</div>
    ${options.keyHint ? `<span class="key-hint">${options.keyHint}</span>` : ''}`;
  return el;
}

export function createEnemyCardBack(index) {
  const el = document.createElement('div');
  el.className = 'enemy-card-back';
  el.style.animationDelay = `${index * 70}ms`;
  el.textContent = '✦';
  el.setAttribute('aria-label', 'Face-down enemy card');
  return el;
}

export function createPlayedChip(cardDef) {
  const tide = TIDES[cardDef.tide];
  const el = document.createElement('span');
  el.className = `played-chip ${tide.cssClass}`;
  el.textContent = `${tide.glyph} ${cardDef.name} ${describeCardPower(cardDef)}`;
  return el;
}
