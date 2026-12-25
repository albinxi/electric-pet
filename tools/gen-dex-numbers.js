'use strict';

/** 从 pokedex-new.json 生成 src/main/dex-numbers.js（搜索用全国编号） */

const fs = require('fs');
const path = require('path');

const pokedex = require('./pokedex-new.json');
const extra = {
  mimikyu: 778, sylveon: 700, aegislash: 681, litten: 725,
  tapukoko: 785, tapulele: 786, tapubulu: 787, tapufini: 788,
  buzzwole: 794, kartana: 798, pheromosa: 795, magearna: 801,
  sinistea: 854, polteageist: 855, sirfetchd: 865, dragapult: 887,
  chespin: 650, fennekin: 653, froakie: 656, rowlet: 722, popplio: 728,
  grookey: 810, scorbunny: 813, sobble: 816, sprigatito: 906, fuecoco: 909,
  quaxly: 912, gholdengo: 1000,
  gengar: 94, gastly: 92, charizard: 6, charmander: 4, butterfree: 12,
  pikachu: 25, snorlax: 143, mew: 151, weezing: 110,
  eevee: 133, vaporeon: 134, jolteon: 135, flareon: 136, espeon: 196,
  umbreon: 197, leafeon: 470, glaceon: 471, togepi: 175, whimsicott: 547,
  plusle: 311, minun: 312, chimecho: 358, jirachi: 385, pachirisu: 417,
  froslass: 478, piplup: 393, chandelure: 609, meowth: 52, gyarados: 130,
  lapras: 131, dratini: 147, dragonair: 148, dragonite: 149, bagon: 371,
  shelgon: 372, salamence: 373, hitmonlee: 106, hitmonchan: 107,
  greninja: 658, toxtricity: 849,
};

const dex = {};
for (const e of pokedex) dex[e.name] = e.id;
Object.assign(dex, extra);
for (let i = 0; i < 28; i++) {
  const form = i < 26 ? String.fromCharCode(97 + i) : (i === 26 ? 'exclamation' : 'question');
  dex[`unown-${form}`] = 201;
}
dex.unown = 201;
Object.assign(dex, {
  'pikachu-rockstar': 25, 'pikachu-popstar': 25, 'pikachu-belle': 25,
  'pikachu-phd': 25, 'pikachu-cosplay': 25, 'pikachu-partner': 25, 'pikachu-gmax': 25,
  'meowth-alola': 52, 'meowth-galar': 52, 'meowth-gmax': 52,
  'greninja-ash': 658, 'mimikyu-busted': 778, 'magearna-original': 801,
});

const out = path.join(__dirname, '..', 'src', 'main', 'dex-numbers.js');
fs.writeFileSync(
  out,
  `'use strict';\n\n/** dex-numbers.js — 角色 id → 全国图鉴编号（搜索用；特别嘉宾无编号） */\n\nmodule.exports = ${JSON.stringify(dex, null, 2)};\n`
);
console.log('dex entries', Object.keys(dex).length);
