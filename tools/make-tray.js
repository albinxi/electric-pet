'use strict';

/** make-tray.js — 从 sprite 生成 16x16 托盘图标 */
const { Jimp } = require('jimp');

async function main() {
  const img = await Jimp.read('assets/sprites/fox.png');
  img.resize({ w: 16, h: 16 });
  await img.write('assets/sprites/tray.png');
  console.log('tray icon saved: assets/sprites/tray.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
