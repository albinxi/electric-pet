'use strict';

/** make-icon.js — 用异色风妖精正面 GIF 生成 Windows icon.ico */

const fs = require('fs');
const path = require('path');
const { Jimp, ResizeStrategy } = require('jimp');

const ROOT = path.join(__dirname, '..');
const SRC = path.join(ROOT, 'assets', 'sprites', 'whimsicott', 'whimsicott-shiny.gif');
const DEST = path.join(ROOT, 'assets', 'icon.ico');
const MAC_DEST = path.join(ROOT, 'assets', 'icon-mac.png');
const SIZES = [16, 24, 32, 48, 64, 128, 256];
const PAD_RATIO = 0.1;

function opaqueBounds(img) {
  let minX = img.width;
  let minY = img.height;
  let maxX = -1;
  let maxY = -1;
  img.scan(0, 0, img.width, img.height, function scan(x, y, idx) {
    if (this.bitmap.data[idx + 3] > 16) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  });
  if (maxX < 0) throw new Error('shiny whimsicott frame is empty');
  return { x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 };
}

function renderSize(sprite, size) {
  const canvas = new Jimp({ width: size, height: size, color: 0x00000000 });
  const pad = size <= 32 ? 0.04 : PAD_RATIO;
  const inner = Math.max(1, Math.round(size * (1 - pad * 2)));
  const scale = Math.min(inner / sprite.width, inner / sprite.height);
  const w = Math.max(1, Math.round(sprite.width * scale));
  const h = Math.max(1, Math.round(sprite.height * scale));
  const fitted = sprite.clone().resize({ w, h, mode: ResizeStrategy.NEAREST_NEIGHBOR });
  const x = Math.round((size - w) / 2);
  const y = Math.round((size - h) / 2);
  canvas.blit({ src: fitted, x, y });
  return canvas;
}

function encodeIco(pngs) {
  const count = pngs.length;
  const headerSize = 6 + count * 16;
  let offset = headerSize;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);
  pngs.forEach((png, i) => {
    const entry = 6 + i * 16;
    const size = png.size;
    header.writeUInt8(size >= 256 ? 0 : size, entry);
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1);
    header.writeUInt8(0, entry + 2);
    header.writeUInt8(0, entry + 3);
    header.writeUInt16LE(1, entry + 4);
    header.writeUInt16LE(32, entry + 6);
    header.writeUInt32LE(png.buffer.length, entry + 8);
    header.writeUInt32LE(offset, entry + 12);
    offset += png.buffer.length;
  });
  return Buffer.concat([header, ...pngs.map((png) => png.buffer)]);
}

async function main() {
  const frame = await Jimp.read(SRC);
  const box = opaqueBounds(frame);
  const sprite = frame.clone().crop(box);
  const pngs = [];
  for (const size of SIZES) {
    const canvas = renderSize(sprite, size);
    pngs.push({ size, buffer: await canvas.getBuffer('image/png') });
  }
  fs.writeFileSync(DEST, encodeIco(pngs));
  await renderSize(sprite, 1024).write(MAC_DEST);
  console.log(`icon saved: ${DEST}`);
  console.log(`mac icon saved: ${MAC_DEST}`);
  console.log(`source crop: ${box.w}x${box.h} from shiny whimsicott`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
