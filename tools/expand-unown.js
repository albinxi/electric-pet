'use strict';

/** expand-unown.js — 把 pokedex-new.json 里的单条 unown 换成 28 形态条目 */

const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'pokedex-new.json');
const entries = JSON.parse(fs.readFileSync(FILE, 'utf8'));

const idx = entries.findIndex((e) => e.name === 'unown');
if (idx < 0) {
  console.log('no unown entry, nothing to do');
  process.exit(0);
}
const base = entries[idx]; // { id: 201, name: 'unown', zh: '未知图腾', type: '超能力', types: ['超能力'], height: 0.5 }

const forms = [
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => [`unown-${l}`, l.toUpperCase()]),
  ['unown-exclamation', '！'],
  ['unown-question', '？'],
];
const expanded = forms.map(([name, mark]) => ({
  id: base.id,
  name,
  zh: `未知图腾${mark}`,
  type: '未知图腾',
  types: ['未知图腾'],
  height: base.height,
}));

entries.splice(idx, 1, ...expanded);
fs.writeFileSync(FILE, JSON.stringify(entries, null, 2));
console.log(`pokedex-new.json: unown → ${expanded.length} forms, total ${entries.length}`);
