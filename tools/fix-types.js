'use strict';

/** fix-types.js — 从 PokéAPI 补拉双属性，写入 pokedex-new.json 的 types 数组（中文） */

const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'pokedex-new.json');
const entries = JSON.parse(fs.readFileSync(FILE, 'utf8'));

const TYPE_ZH = {
  normal: '一般', fire: '火', water: '水', electric: '电', grass: '草', ice: '冰',
  fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能力',
  bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精',
};

(async () => {
  let done = 0;
  let fixed = 0;
  const CONCURRENCY = 12;
  let idx = 0;
  async function worker() {
    while (idx < entries.length) {
      const e = entries[idx++];
      try {
        const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${e.id}`, {
          headers: { 'User-Agent': 'ElectricPet/1.0' },
        });
        const p = await r.json();
        const types = p.types
          .sort((a, b) => a.slot - b.slot)
          .map((t) => TYPE_ZH[t.type.name])
          .filter(Boolean);
        if (types.length && JSON.stringify(types) !== JSON.stringify(e.types)) {
          e.types = types;
          fixed++;
        }
      } catch { /* 保留原值 */ }
      if (++done % 100 === 0) console.log(`progress ${done}/${entries.length}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  fs.writeFileSync(FILE, JSON.stringify(entries, null, 2));
  console.log(`fixed types ${fixed}/${entries.length}`);
})();
