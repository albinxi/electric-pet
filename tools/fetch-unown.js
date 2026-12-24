'use strict';

/**
 * fetch-unown.js — 下载未知图腾 28 形态（A–Z + ! + ?）的官方五代 + SD 各 4 张 GIF
 * 源文件名为数字编号带形态后缀（201-b.gif），落盘按项目规范改名（unown-b-anim.gif 等）
 * 叫声共用 unown.mp3（若不存在则从 201.mp3 拉）
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const SD_BASE = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/showdown';
const BW_BASE = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated';

const forms = [
  ...'abcdefghijklmnopqrstuvwxyz'.split('').map((l) => `unown-${l}`),
  'unown-exclamation',
  'unown-question',
];

async function download(url, dest) {
  const r = await fetch(url);
  if (!r.ok) return false;
  fs.writeFileSync(dest, Buffer.from(await r.arrayBuffer()));
  return true;
}

(async () => {
  let ok = 0, miss = [];
  for (const f of forms) {
    const letter = f.replace('unown-', '');
    const num = `201-${letter}`;
    // Showdown 的 A 形态是默认形态，文件名无后缀（201.gif）
    const sdNum = letter === 'a' ? '201' : num;
    const dir = path.join(ROOT, 'assets', 'sprites', f);
    const sdDir = path.join(ROOT, 'assets', 'sprites', `${f}-sd`);
    fs.mkdirSync(dir, { recursive: true });
    fs.mkdirSync(sdDir, { recursive: true });
    // 官方五代 BW：front / shiny / back / back-shiny
    const bwJobs = [
      [`${BW_BASE}/${num}.gif`, path.join(dir, `${f}-anim.gif`)],
      [`${BW_BASE}/shiny/${num}.gif`, path.join(dir, `${f}-shiny.gif`)],
      [`${BW_BASE}/back/${num}.gif`, path.join(dir, `${f}-back.gif`)],
      [`${BW_BASE}/back/shiny/${num}.gif`, path.join(dir, `${f}-back-shiny.gif`)],
    ];
    // SD（Showdown）：同布局
    const sdJobs = [
      [`${SD_BASE}/${sdNum}.gif`, path.join(sdDir, `${f}-sd-anim.gif`)],
      [`${SD_BASE}/shiny/${sdNum}.gif`, path.join(sdDir, `${f}-sd-shiny.gif`)],
      [`${SD_BASE}/back/${sdNum}.gif`, path.join(sdDir, `${f}-sd-back.gif`)],
      [`${SD_BASE}/back/shiny/${sdNum}.gif`, path.join(sdDir, `${f}-sd-back-shiny.gif`)],
    ];
    for (const [url, dest] of [...bwJobs, ...sdJobs]) {
      if (fs.existsSync(dest)) { ok++; continue; }
      if (await download(url, dest)) ok++;
      else miss.push(url.split('/').slice(-2).join('/'));
    }
    console.log(`${f} done`);
  }
  // 叫声（共用）
  const cry = path.join(ROOT, 'assets', 'cries', 'unown.mp3');
  if (!fs.existsSync(cry)) {
    const okc = await download(
      'https://cdn.jsdelivr.net/gh/PokeAPI/cries@main/cries/pokemon/legacy/201.ogg',
      path.join(ROOT, 'assets', 'cries', 'unown.ogg')
    );
    console.log(`cry: ${okc ? 'unown.ogg' : 'MISSING'}`);
  }
  console.log(`files ok=${ok} miss=${miss.length}`);
  if (miss.length) console.log(miss.join('\n'));
})();
