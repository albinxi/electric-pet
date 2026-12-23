'use strict';

/** fix-zh-names.js — 重新拉取中文名（语言代码小写 zh-hans），更新 pokedex-new.json */

const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, 'pokedex-new.json');
const entries = JSON.parse(fs.readFileSync(FILE, 'utf8'));

(async () => {
  let fixed = 0;
  let done = 0;
  const CONCURRENCY = 12;
  let idx = 0;
  async function worker() {
    while (idx < entries.length) {
      const e = entries[idx++];
      try {
        const r = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${e.id}`, {
          headers: { 'User-Agent': 'ElectricPet/1.0' },
        });
        const s = await r.json();
        const zh = s.names.find((n) => n.language.name.toLowerCase() === 'zh-hans');
        if (zh && zh.name !== e.zh) { e.zh = zh.name; fixed++; }
      } catch { /* 保留原名 */ }
      if (++done % 100 === 0) console.log(`progress ${done}/${entries.length}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  fs.writeFileSync(FILE, JSON.stringify(entries, null, 2));
  console.log(`fixed ${fixed}/${entries.length}`);
})();
