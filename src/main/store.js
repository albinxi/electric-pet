'use strict';

/** store.js — electron-store 持久化封装 */

const Store = require('electron-store');
const pet = require('./pet-state');

const store = new Store({
  name: 'pet-save',
  defaults: { petState: null },
});

function sanitizeParty(party, fallbackId) {
  const ids = [];
  for (const id of Array.isArray(party) ? party : []) {
    if (pet.CHARACTERS[id] && !ids.includes(id)) ids.push(id);
  }
  if (ids.length === 0 && fallbackId && pet.CHARACTERS[fallbackId]) ids.push(fallbackId);
  return ids.slice(0, pet.PARTY_SIZE);
}

function loadState() {
  const saved = store.get('petState');
  if (saved && saved.character) {
    // 只取仍有效的字段（旧存档的 stats/mood 等养成字段直接丢弃）
    const base = pet.createInitialState();
    const character = pet.CHARACTERS[saved.character] ? saved.character : base.character;
    return {
      character,
      shiny: !!saved.shiny,
      ballStyle: pet.isBallStyle(saved.ballStyle) ? saved.ballStyle : base.ballStyle,
      roaming: saved.roaming !== false,
      x: Number.isFinite(saved.x) ? saved.x : null,
      y: Number.isFinite(saved.y) ? saved.y : null,
      party: sanitizeParty(saved.party, character),
    };
  }
  return pet.createInitialState();
}

function saveState(state) {
  state.lastSavedAt = Date.now();
  store.set('petState', state);
}

module.exports = { loadState, saveState };
