'use strict';

/**
 * build-sprite-boxes.js — 扫描所有 sprite GIF 的全部帧，取并集包围盒，
 * 生成 src/renderer/pet/sprite-boxes.js（node tools/build-sprite-boxes.js）
 *
 * 为什么不用首帧：同一只宠物的原色/异色 GIF 是同一段动画，但循环起点可能不同
 * （例如帕奇利兹 SD 版原色首帧尾巴张开、异色首帧尾巴收拢），只测首帧会让
 * 两版算出不同的缩放比例，切异色时大小跳变。取全部帧的并集则与起点无关。
 */

const fs = require('fs');
const path = require('path');
const gif = require('@jimp/js-gif').default();

const spritesRoot = path.join(__dirname, '..', 'assets', 'sprites');
const outFile = path.join(__dirname, '..', 'src', 'renderer', 'pet', 'sprite-boxes.js');

/** 并集包围盒 + 内容占比 + 水平中心 + 底边（画布比例） */
function measureGif(file) {
  const frames = gif.decodeFrames(fs.readFileSync(file)).frames;
  const f0 = frames[0].bitmap || frames[0];
  const W = f0.width;
  const H = f0.height;
  let minX = W, minY = H, maxX = -1, maxY = -1;
  for (const f of frames) {
    const bm = f.bitmap || f;
    const { width: w, height: h, data } = bm;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
  }
  if (maxX < 0) return { ratio: 1, cx: 0.5, by: 1 };
  return {
    ratio: Math.max((maxX - minX + 1) / W, (maxY - minY + 1) / H),
    cx: (minX + maxX + 1) / 2 / W,
    by: (maxY + 1) / H,
  };
}

const boxes = {};
const dirs = fs.readdirSync(spritesRoot).filter((d) => fs.statSync(path.join(spritesRoot, d)).isDirectory());
let n = 0;
const skipped = [];
for (const dir of dirs) {
  for (const f of fs.readdirSync(path.join(spritesRoot, dir))) {
    if (!f.endsWith('.gif')) continue;
    const rel = `${dir}/${f}`;
    let b;
    try {
      b = measureGif(path.join(spritesRoot, dir, f));
    } catch (e) {
      skipped.push(rel);
      continue;
    }
    boxes[rel] = [
      Number(b.ratio.toFixed(4)),
      Number(b.cx.toFixed(4)),
      Number(b.by.toFixed(4)),
    ];
    n++;
    if (n % 400 === 0) console.log(`  ${n} files…`);
  }
}

const body = `// sprite-boxes.js — 各 sprite GIF 全帧并集包围盒（由 build-sprite-boxes.js 生成，勿手改）
// 值 = [内容占比, 水平中心, 底边]，均为画布比例。取全部帧并集，原色/异色结果一致。
window.SPRITE_BOXES = ${JSON.stringify(boxes, null, 0)};
`;
fs.writeFileSync(outFile, body);
console.log(`sprite-boxes.js: ${n} files, ${(body.length / 1024 / 1024).toFixed(2)} MB`);
if (skipped.length) {
  console.log(`skipped ${skipped.length} unreadable file(s):`);
  for (const s of skipped) console.log(`  ${s}`);
}
