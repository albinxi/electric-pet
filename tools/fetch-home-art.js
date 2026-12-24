'use strict';

/**
 * fetch-home-art.js — 下载全部图鉴角色的 Pokémon HOME 高清立绘到 assets/art/
 * 文件名 = 角色 id（bulbasaur.png / unown-b.png / tapukoko.png），图鉴面板大图用。
 * 源 URL 用全国编号（未知图腾形态带后缀，如 201-b.png）；已存在则跳过。
 */

const fs = require('fs');
const path = require('path');
const pokedex = require('./pokedex-new.json');

const ROOT = path.join(__dirname, '..');
const BASE = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/home';

// 角色 id → HOME 文件名（未知图腾 A 形态也是 201-a.png，规则统一）
function homeName(entry) {
  if (entry.name.startsWith('unown-')) return `201-${entry.name.slice(6)}.png`;
  return `${entry.id}.png`;
}

// 主表 27 只（六代后，不在 pokedex-new.json）：角色 id → PokéAPI slug
const EXTRA_SLUGS = {
  mimikyu: 'mimikyu-disguised', aegislash: 'aegislash-shield',
  tapukoko: 'tapu-koko', tapulele: 'tapu-lele', tapubulu: 'tapu-bulu', tapufini: 'tapu-fini',
};
const EXTRA_IDS = [
  'mimikyu', 'sylveon', 'aegislash', 'litten', 'tapukoko', 'tapulele', 'tapubulu', 'tapufini',
  'buzzwole', 'kartana', 'pheromosa', 'magearna', 'sinistea', 'polteageist', 'sirfetchd',
  'dragapult', 'chespin', 'fennekin', 'froakie', 'rowlet', 'popplio', 'grookey', 'scorbunny',
  'sobble', 'sprigatito', 'fuecoco', 'quaxly', 'gholdengo',
];

async function download(url, dest) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ElectricPet/1.0' } });
  if (!r.ok) return false;
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return true;
}

(async () => {
  const dir = path.join(ROOT, 'assets', 'art');
  fs.mkdirSync(dir, { recursive: true });
  let ok = 0;
  const miss = [];
  let done = 0;
  for (const entry of pokedex) {
    const dest = path.join(dir, `${entry.name}.png`);
    if (fs.existsSync(dest)) { ok++; done++; continue; }
    const r = await fetch(`${BASE}/${homeName(entry)}`);
    if (r.ok) {
      fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
      ok++;
    } else miss.push(entry.name);
    if (++done % 50 === 0) console.log(`${done}/${pokedex.length}…`);
  }
  console.log(`art ok=${ok} miss=${miss.length}${miss.length ? ': ' + miss.join(',') : ''}`);

  // 主表 27 只：先查 PokéAPI 拿全国编号，再下 HOME 立绘
  for (const id of EXTRA_IDS) {
    const dest = path.join(dir, `${id}.png`);
    if (fs.existsSync(dest)) continue;
    try {
      const r = await fetch(`https://pokeapi.co/api/v2/pokemon/${EXTRA_SLUGS[id] || id}`, {
        headers: { 'User-Agent': 'ElectricPet/1.0' },
      });
      const p = await r.json();
      if (await download(`${BASE}/${p.id}.png`, dest)) console.log(`${id}: #${p.id} ok`);
      else console.log(`${id}: #${p.id} HOME 404`);
    } catch {
      console.log(`${id}: FAILED`);
    }
  }
})();
