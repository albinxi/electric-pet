'use strict';

/**
 * fetch-all.js — 全量扩充精灵库（node tools/fetch-all.js）
 *
 * 对全国图鉴 #1..649：
 * 1. SD（Showdown）4 张：正面/异色正面/背面/异色背面
 * 2. 官方五代 BW 动态 4 张（动态 404 时回退同代静态 PNG）
 * 3. 叫声 assets/cries/<name>.mp3
 * 4. PokéAPI 取中文名/系别/身高 → 输出 tools/pokedex-new.json
 * 已有文件自动跳过。断点续跑安全。
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SPRITES = path.join(ROOT, 'assets', 'sprites');
const CRIES = path.join(ROOT, 'assets', 'cries');
const OUT = path.join(__dirname, 'pokedex-new.json');

const BW = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white';
const SD = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/showdown';
const CRY = 'https://play.pokemonshowdown.com/audio/cries';
const API = 'https://pokeapi.co/api/v2';

const MAX_ID = 649;
const CONCURRENCY = 12;

const TYPE_ZH = {
  normal: '一般', fire: '火', water: '水', electric: '电', grass: '草', ice: '冰',
  fighting: '格斗', poison: '毒', ground: '地面', flying: '飞行', psychic: '超能力',
  bug: '虫', rock: '岩石', ghost: '幽灵', dragon: '龙', dark: '恶', steel: '钢', fairy: '妖精',
};

const stats = { sdOk: 0, sdMiss: 0, bwOk: 0, bwStatic: 0, bwMiss: 0, cryOk: 0, cryMiss: 0, skip: 0 };
const missing = [];

async function fetchBytes(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ElectricPet/1.0' } });
  if (!r.ok) throw new Error(`${r.status}`);
  return Buffer.from(await r.arrayBuffer());
}

async function download(url, dst) {
  if (fs.existsSync(dst)) { stats.skip++; return true; }
  try {
    fs.writeFileSync(dst, await fetchBytes(url));
    return true;
  } catch { return false; }
}

async function fetchJson(url) {
  const r = await fetch(url, { headers: { 'User-Agent': 'ElectricPet/1.0' } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
}

async function one(id) {
  const [pkm, species] = await Promise.all([
    fetchJson(`${API}/pokemon/${id}`),
    fetchJson(`${API}/pokemon-species/${id}`),
  ]);
  const name = species.name; // 英文目录名（nidoran-f 等）
  const zhEntry = species.names.find((n) => n.language.name === 'zh-Hans');
  const zh = zhEntry ? zhEntry.name : name;
  const type = TYPE_ZH[pkm.types[0].type.name] || '一般';
  const height = pkm.height / 10; // dm → m

  const dir = path.join(SPRITES, name);
  const sdir = path.join(SPRITES, `${name}-sd`);
  fs.mkdirSync(dir, { recursive: true });
  fs.mkdirSync(sdir, { recursive: true });

  // SD 4 张
  const sdTargets = [
    [`${SD}/${id}.gif`, path.join(sdir, `${name}-sd-anim.gif`)],
    [`${SD}/shiny/${id}.gif`, path.join(sdir, `${name}-sd-shiny.gif`)],
    [`${SD}/back/${id}.gif`, path.join(sdir, `${name}-sd-back.gif`)],
    [`${SD}/back/shiny/${id}.gif`, path.join(sdir, `${name}-sd-back-shiny.gif`)],
  ];
  for (const [url, dst] of sdTargets) {
    if (await download(url, dst)) stats.sdOk++;
    else { stats.sdMiss++; missing.push(`sd ${name} ${path.basename(dst)}`); }
  }

  // 官方 BW 4 张（动态 → 静态回退）
  const bwTargets = [
    ['', `${name}-anim.gif`],
    ['shiny/', `${name}-shiny.gif`],
    ['back/', `${name}-back.gif`],
    ['back/shiny/', `${name}-back-shiny.gif`],
  ];
  for (const [sub, file] of bwTargets) {
    const dst = path.join(dir, file);
    if (await download(`${BW}/animated/${sub}${id}.gif`, dst)) { stats.bwOk++; continue; }
    if (await download(`${BW}/${sub}${id}.png`, dst)) { stats.bwStatic++; continue; }
    stats.bwMiss++; missing.push(`bw ${name} ${file}`);
  }

  // 叫声
  if (await download(`${CRY}/${name}.mp3`, path.join(CRIES, `${name}.mp3`))) stats.cryOk++;
  else { stats.cryMiss++; missing.push(`cry ${name}`); }

  return { id, name, zh, type, height };
}

(async () => {
  const results = [];
  let next = 1;
  let done = 0;
  async function worker() {
    while (next <= MAX_ID) {
      const id = next++;
      try {
        results.push(await one(id));
      } catch (e) {
        missing.push(`api #${id} ${e.message}`);
      }
      if (++done % 25 === 0) console.log(`progress ${done}/${MAX_ID}`);
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  results.sort((a, b) => a.id - b.id);
  fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
  console.log('\nDONE', JSON.stringify(stats));
  if (missing.length) {
    fs.writeFileSync(path.join(__dirname, 'fetch-all-missing.txt'), missing.join('\n'));
    console.log(`missing ${missing.length} → tools/fetch-all-missing.txt`);
  }
  console.log(`pokedex-new.json: ${results.length} entries`);
})();
