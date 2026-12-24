'use strict';

/**
 * remove-gif-white-border.js — 去掉贴纸 GIF 的白色描边（die-cut 白边）
 * 用法: node tools/remove-gif-white-border.js <in.gif> <out.gif> [阈值=240]
 * 原理: 从画布边缘的透明像素做 flood fill，可通行的像素 = 透明 或 近白色。
 *       与背景相连的近白色区域（即白边）被置为透明；角色内部被描线包围的白色
 *       （脸、肚皮）不会被波及。最后按内容裁剪并重新编码。
 */

const fs = require('fs');
const gif = require('@jimp/js-gif').default();
const { GIFEncoder, quantize, applyPalette } = require('gifenc');

const [, , inFile, outFile, thArg] = process.argv;
if (!inFile || !outFile) {
  console.error('usage: node tools/remove-gif-white-border.js <in.gif> <out.gif> [threshold=240]');
  process.exit(1);
}
const TH = Number(thArg || 240);

const decoded = gif.decodeFrames(fs.readFileSync(inFile));
const frames = decoded.frames.map((f) => f.bitmap || f);
const W = frames[0].width;
const H = frames[0].height;

function isNearWhite(d, i) {
  return d[i] >= TH && d[i + 1] >= TH && d[i + 2] >= TH;
}

function deborder(d) {
  // passable: 透明 或 近白；从边缘所有透明像素出发 flood fill
  const visited = new Uint8Array(W * H);
  const stack = [];
  let removed = 0;
  const push = (x, y) => {
    const p = y * W + x;
    if (visited[p]) return;
    const i = p * 4;
    if (d[i + 3] > 8 && !isNearWhite(d, i)) return; // 实体内容，不可通行
    visited[p] = 1;
    stack.push(p);
  };
  for (let x = 0; x < W; x++) { push(x, 0); push(x, H - 1); }
  for (let y = 0; y < H; y++) { push(0, y); push(W - 1, y); }
  while (stack.length) {
    const p = stack.pop();
    const x = p % W;
    const y = (p - x) / W;
    const i = p * 4;
    if (d[i + 3] > 8) { d[i + 3] = 0; removed++; } // 白边 → 透明
    if (x > 0) push(x - 1, y);
    if (x < W - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < H - 1) push(x, y + 1);
  }
  return removed;
}

// 先处理全部帧，再算并集包围盒
frames.forEach((f, i) => console.log(`frame ${i}: removed ${deborder(f.data)}`));

let minX = W, maxX = -1, minY = H, maxY = -1;
for (const f of frames) {
  const d = f.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
}
if (maxX < 0) { console.error('no content left'); process.exit(1); }
const outW = maxX - minX + 1;
const outH = maxY - minY + 1;
console.log(`deborder+crop: ${W}x${H} -> ${outW}x${outH}`);

const enc = GIFEncoder();
for (const f of frames) {
  const d = f.data;
  const cropped = Buffer.alloc(outW * outH * 4);
  for (let y = 0; y < outH; y++) {
    const srcRow = (y + minY) * W + minX;
    d.copy(cropped, y * outW * 4, srcRow * 4, (srcRow + outW) * 4);
  }
  // 透明像素 RGB 清零，避免量化时把透明区归到白色
  for (let p = 0; p < outW * outH; p++) {
    if (cropped[p * 4 + 3] <= 8) { cropped[p * 4] = 0; cropped[p * 4 + 1] = 0; cropped[p * 4 + 2] = 0; cropped[p * 4 + 3] = 0; }
  }
  // 255 色量化 + 手动把透明色钉在调色板 index 0（gifenc 默认 transparentIndex=0）
  const palette = quantize(cropped, 255, { format: 'rgba4444' });
  const index = applyPalette(cropped, palette, 'rgba4444');
  for (let p = 0; p < outW * outH; p++) {
    index[p] = cropped[p * 4 + 3] === 0 ? 0 : Math.min(index[p] + 1, 255);
  }
  palette.unshift([0, 0, 0, 0]);
  if (palette.length > 256) palette.length = 256;
  enc.writeFrame(index, outW, outH, {
    palette,
    delay: f.delay != null ? f.delay * 10 : 100,
    transparent: true,
    transparentIndex: 0,
  });
}
enc.finish();
fs.writeFileSync(outFile, enc.bytes());
console.log(`written: ${outFile} (${(fs.statSync(outFile).size / 1024).toFixed(0)} KB)`);
