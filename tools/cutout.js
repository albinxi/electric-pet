'use strict';

/**
 * cutout.js — 纯色背景抠图（泛洪填充，保留主体内部的相近颜色）
 *
 * 用法: node tools/cutout.js <input> <output> [threshold]
 * 从四边采样背景色，只把与边界相连、颜色相近的像素抠掉，
 * 主体内部的白毛/浅色不会被误抠。边缘做简单羽化。
 */

const { Jimp } = require('jimp');

async function main() {
  const [, , input, output, thresholdArg] = process.argv;
  if (!input || !output) {
    console.error('usage: node tools/cutout.js <input> <output> [threshold]');
    process.exit(1);
  }
  const threshold = Number(thresholdArg || 90); // 与背景色的距离阈值

  const img = await Jimp.read(input);
  const { width: w, height: h, data } = img.bitmap;

  const at = (x, y) => (y * w + x) * 4;
  const dist = (i, r, g, b) =>
    Math.sqrt((data[i] - r) ** 2 + (data[i + 1] - g) ** 2 + (data[i + 2] - b) ** 2);

  // 采样四角平均色作为背景色
  const corners = [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)];
  const bg = [0, 1, 2].map(
    (c) => corners.reduce((sum, i) => sum + data[i + c], 0) / corners.length
  );
  const [br, bgG, bb] = bg;
  console.log(`background color: rgb(${br | 0}, ${bgG | 0}, ${bb | 0})`);

  // BFS 泛洪：从所有边界像素出发，标记与背景色相近的连通区域
  const isBg = new Uint8Array(w * h);
  const queue = [];
  const push = (x, y) => {
    const p = y * w + x;
    if (isBg[p]) return;
    if (dist(at(x, y), br, bgG, bb) > threshold) return;
    isBg[p] = 1;
    queue.push(p);
  };
  for (let x = 0; x < w; x++) {
    push(x, 0);
    push(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    push(0, y);
    push(w - 1, y);
  }
  while (queue.length) {
    const p = queue.pop();
    const x = p % w;
    const y = (p / w) | 0;
    if (x > 0) push(x - 1, y);
    if (x < w - 1) push(x + 1, y);
    if (y > 0) push(x, y - 1);
    if (y < h - 1) push(x, y + 1);
  }

  // 抠除背景；与背景相邻的主体像素按颜色距离做 alpha 羽化
  const feather = threshold * 0.6;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const i = p * 4;
      if (isBg[p]) {
        data[i + 3] = 0;
        continue;
      }
      // 是否紧贴背景（边缘像素）
      const nearBg =
        (x > 0 && isBg[p - 1]) ||
        (x < w - 1 && isBg[p + 1]) ||
        (y > 0 && isBg[p - w]) ||
        (y < h - 1 && isBg[p + w]);
      if (nearBg) {
        const d = dist(i, br, bgG, bb);
        if (d < threshold + feather) {
          const a = Math.round(((d - threshold) / feather) * 255);
          data[i + 3] = Math.max(0, Math.min(255, a));
        }
      }
    }
  }

  img.autocrop({ tolerance: 0, cropOnlyFrames: false });
  await img.write(output);
  console.log(`cutout saved: ${output} (${img.bitmap.width}x${img.bitmap.height})`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
