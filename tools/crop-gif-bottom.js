'use strict';

/**
 * crop-gif-bottom.js — 裁掉 GIF 底部的文字带（逐帧裁剪后重新编码）
 * 用法: node tools/crop-gif-bottom.js <in.gif> <out.gif>
 * 原理: 统计全帧并集的逐行透明度，在下半部分找最宽的全透明行间隙，从那里切断。
 */

const fs = require('fs');
const gif = require('@jimp/js-gif').default();
const { GIFEncoder, quantize, applyPalette } = require('gifenc');

const [, , inFile, outFile] = process.argv;
if (!inFile || !outFile) {
  console.error('usage: node tools/crop-gif-bottom.js <in.gif> <out.gif>');
  process.exit(1);
}

const decoded = gif.decodeFrames(fs.readFileSync(inFile));
const frames = decoded.frames.map((f) => f.bitmap || f);
const W = frames[0].width;
const H = frames[0].height;

// 全帧并集：每一行是否有不透明像素
const rowHasContent = new Array(H).fill(false);
for (const f of frames) {
  const d = f.data;
  for (let y = 0; y < H; y++) {
    if (rowHasContent[y]) continue;
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 8) { rowHasContent[y] = true; break; }
    }
  }
}

// 第一条内容行（角色顶部）
const top = rowHasContent.findIndex(Boolean);
// 下半部分找「下面仍有内容」的全透明间隙：角色与文字之间的空隙（底部边距下面没内容，不算）
let cutY = H;
{
  const lastContent = (() => { for (let y = H - 1; y >= 0; y--) if (rowHasContent[y]) return y; return H - 1; })();
  let run = 0, runStart = -1;
  for (let y = Math.floor(H / 2); y < lastContent; y++) {
    if (!rowHasContent[y]) {
      if (run === 0) runStart = y;
      run++;
    } else {
      if (run >= 3) { cutY = runStart; break; } // 第一个 >=3px 且下面还有内容的间隙
      run = 0;
    }
  }
}

// 左右也按内容收紧
let minX = W, maxX = 0;
for (const f of frames) {
  const d = f.data;
  for (let y = top; y < cutY; y++) {
    for (let x = 0; x < W; x++) {
      if (d[(y * W + x) * 4 + 3] > 8) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
}
if (minX > maxX) { minX = 0; maxX = W - 1; }

const outW = maxX - minX + 1;
const outH = cutY - top;
console.log(`crop: ${W}x${H} -> ${outW}x${outH} (top=${top}, cutY=${cutY}, x=${minX}..${maxX})`);

// 逐帧裁剪 + 重新编码
const enc = GIFEncoder();
for (const f of frames) {
  const d = f.data;
  const cropped = Buffer.alloc(outW * outH * 4);
  for (let y = 0; y < outH; y++) {
    const srcRow = (y + top) * W + minX;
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
    delay: f.delay != null ? f.delay * 10 : 100, // jimp delay 是秒级 tick? 兼容两种
    transparent: true,
    transparentIndex: 0,
  });
}
enc.finish();
fs.writeFileSync(outFile, enc.bytes());
console.log(`written: ${outFile} (${(fs.statSync(outFile).size / 1024).toFixed(0)} KB)`);
