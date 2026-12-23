'use strict';

/**
 * summarize-pokedex.js — 生成精灵库汇总表 docs/pokedex-summary.md
 * （node tools/summarize-pokedex.js）
 */

const fs = require('fs');
const path = require('path');
const pet = require('../src/main/pet-state');

const spritesRoot = path.join(__dirname, '..', 'assets', 'sprites');
const criesRoot = path.join(__dirname, '..', 'assets', 'cries');

const rows = [];
let missingFiles = 0;

for (const [id, ch] of Object.entries(pet.CHARACTERS)) {
  if (id.endsWith('-sd')) continue;
  const full = pet.characterOf({ character: id });
  const base = ch.bases[0];
  const files = [
    `${base}/${base}-anim.gif`, `${base}/${base}-shiny.gif`,
    `${base}/${base}-back.gif`, `${base}/${base}-back-shiny.gif`,
    `${base}-sd/${base}-sd-anim.gif`, `${base}-sd/${base}-sd-shiny.gif`,
    `${base}-sd/${base}-sd-back.gif`, `${base}-sd/${base}-sd-back-shiny.gif`,
  ];
  const missing = files.filter((f) => !fs.existsSync(path.join(spritesRoot, f)));
  const cry = fs.existsSync(path.join(criesRoot, `${base}.mp3`));
  missingFiles += missing.length + (cry ? 0 : 1);
  rows.push({
    id, name: ch.name, type: ch.type, height: full.height,
    winSize: full.winSize, move: full.skills[0] ? full.skills[0].name : '-',
    missing, cry,
  });
}

const lines = [];
lines.push('# Electric.Pet 精灵库汇总');
lines.push('');
lines.push(`共 **${rows.length}** 只小精灵（每只 官方+SD 两版 × 正/背面 × 原/异色 8 张 + 叫声）。`);
lines.push(`素材缺失 ${missingFiles} 个（详见下表「缺失」列）。`);
lines.push('');
lines.push('| # | 中文名 | 目录名 | 系别 | 身高(m) | 窗口(px) | 成名招式 | 缺失 |');
lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');
for (const r of rows) {
  const miss = [...r.missing.map((m) => m.split('/').pop()), ...(r.cry ? [] : ['cry.mp3'])].join(', ') || '-';
  lines.push(`| ${rows.indexOf(r) + 1} | ${r.name} | ${r.id} | ${r.type} | ${r.height} | ${r.winSize} | ${r.move} | ${miss} |`);
}
lines.push('');

fs.writeFileSync(path.join(__dirname, '..', 'docs', 'pokedex-summary.md'), lines.join('\n'));
console.log(`pokedex-summary.md: ${rows.length} rows, missing files: ${missingFiles}`);
