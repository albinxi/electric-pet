'use strict';

/**
 * fetch-balls.js — 下载全部精灵球道具图标（PokeAPI items，SD 同源）到 assets/balls/
 * 菜单「精灵球样式」用；已存在则跳过。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/items';

// 与 pet-state.js 的 BALL_STYLES 对应
const BALLS = [
  'poke-ball', 'great-ball', 'ultra-ball', 'master-ball',
  'safari-ball', 'fast-ball', 'level-ball', 'lure-ball', 'heavy-ball',
  'love-ball', 'friend-ball', 'moon-ball', 'sport-ball', 'net-ball',
  'dive-ball', 'nest-ball', 'repeat-ball', 'timer-ball', 'luxury-ball',
  'premier-ball', 'dusk-ball', 'heal-ball', 'quick-ball', 'cherish-ball',
  'park-ball', 'dream-ball', 'beast-ball', 'strange-ball',
];

(async () => {
  const dir = path.join(ROOT, 'assets', 'balls');
  fs.mkdirSync(dir, { recursive: true });
  let ok = 0;
  const miss = [];
  for (const b of BALLS) {
    const dest = path.join(dir, `${b}.png`);
    if (fs.existsSync(dest)) { ok++; continue; }
    const r = await fetch(`${BASE}/${b}.png`);
    if (r.ok) {
      fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
      ok++;
    } else miss.push(b);
  }
  console.log(`balls ok=${ok} miss=${miss.length}${miss.length ? ': ' + miss.join(',') : ''}`);
})();
