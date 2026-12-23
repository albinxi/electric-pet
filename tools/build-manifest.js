'use strict';

/** build-manifest.js — 生成缩略图清单 tools/manifest.json（node tools/build-manifest.js） */

const fs = require('fs');
const path = require('path');
const pet = require('../src/main/pet-state');

const spritesRoot = path.join(__dirname, '..', 'assets', 'sprites');
const entries = [];

for (const [id, ch] of Object.entries(pet.CHARACTERS)) {
  if (id.endsWith('-sd')) continue; // SD 版跟随原色条目
  const base = ch.bases[0];
  const sdBase = `${base}-sd`;
  const hasSd = fs.existsSync(path.join(spritesRoot, sdBase, `${sdBase}-anim.gif`));
  const height = pet.HEIGHTS[id] || 0.7;
  entries.push({
    id,
    name: ch.name,
    height,
    winSize: pet.characterOf({ character: id }).winSize,
    official: `${base}/${base}-anim.gif`,
    sd: hasSd ? `${sdBase}/${sdBase}-anim.gif` : null,
  });
}

fs.writeFileSync(
  path.join(__dirname, 'manifest.js'),
  `// manifest.js — 缩略图清单（由 build-manifest.js 生成，勿手改）\nwindow.MANIFEST = ${JSON.stringify(entries)};\n`
);
console.log(`manifest.js: ${entries.length} characters`);
