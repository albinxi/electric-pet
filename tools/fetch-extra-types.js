'use strict';

/** fetch-extra-types.js — 拉主表 27 只（六代后，不在 pokedex-new.json 里）的双属性 → tools/extra-types.json */

const fs = require('fs');
const path = require('path');

const TYPE_ZH = {
  normal: '一般', fire: '火', water: '水', electric: '电', grass: '草', ice: '冰',
  fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能力',
  bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精',
};

const ids = process.argv.slice(2);

(async () => {
  const out = {};
  for (const id of ids) {
    try {
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`, {
        headers: { 'User-Agent': 'ElectricPet/1.0' },
      });
      const p = await r.json();
      out[id] = p.types
        .sort((a, b) => a.slot - b.slot)
        .map((t) => TYPE_ZH[t.type.name])
        .filter(Boolean);
      console.log(`${id}: ${out[id].join('/')}`);
    } catch {
      console.log(`${id}: FAILED`);
    }
  }
  fs.writeFileSync(path.join(__dirname, 'extra-types.json'), JSON.stringify(out, null, 2));
  console.log(`extra-types.json: ${Object.keys(out).length} entries`);
})();
