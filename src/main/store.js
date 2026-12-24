'use strict';

/** store.js — electron-store 持久化封装 */

const Store = require('electron-store');
const pet = require('./pet-state');

const store = new Store({
  name: 'pet-save',
  defaults: { petState: null },
});

function loadState() {
  const saved = store.get('petState');
  if (saved && saved.character) {
    // 只取仍有效的字段（旧存档的 stats/mood 等养成字段直接丢弃）
    const base = pet.createInitialState();
    return {
      character: pet.CHARACTERS[saved.character] ? saved.character : base.character,
      shiny: !!saved.shiny,
      ballStyle: pet.isBallStyle(saved.ballStyle) ? saved.ballStyle : base.ballStyle,
    };
  }
  return pet.createInitialState();
}

function saveState(state) {
  state.lastSavedAt = Date.now();
  store.set('petState', state);
}

module.exports = { loadState, saveState };
