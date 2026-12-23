// 校验：同一宠物的原色/异色/背面应得到相同缩放比例
const fs = require('fs');
const path = require('path');

const src = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'renderer', 'pet', 'sprite-boxes.js'),
  'utf8'
);
const json = src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1);
const BOXES = JSON.parse(json);
const REF = BOXES['whimsicott/whimsicott-anim.gif'][0];

const scaleOf = (f) => (BOXES[f] ? Math.min(2.5, Math.max(0.5, REF / BOXES[f][0])) : NaN);

function checkGroup(label, files) {
  const scales = files.map((f) => ({ f, s: scaleOf(f) }));
  const vals = scales.map((x) => x.s);
  const max = Math.max(...vals);
  const min = Math.min(...vals);
  const ok = max / min < 1.02; // 允许 2% 误差
  console.log(`${ok ? 'OK  ' : 'FAIL'} ${label}: ${vals.map((v) => v.toFixed(3)).join(' / ')}`);
  if (!ok) for (const x of scales) console.log(`      ${x.f} → ${x.s.toFixed(3)}`);
}

// 帕奇利兹（用户报告的 bug）
checkGroup('pachirisu-sd', [
  'pachirisu-sd/pachirisu-sd-anim.gif',
  'pachirisu-sd/pachirisu-sd-shiny.gif',
  'pachirisu-sd/pachirisu-sd-back.gif',
  'pachirisu-sd/pachirisu-sd-back-shiny.gif',
]);
checkGroup('pachirisu (official)', [
  'pachirisu/pachirisu-anim.gif',
  'pachirisu/pachirisu-shiny.gif',
  'pachirisu/pachirisu-back.gif',
  'pachirisu/pachirisu-back-shiny.gif',
]);
checkGroup('whimsicott', [
  'whimsicott/whimsicott-anim.gif',
  'whimsicott/whimsicott-shiny.gif',
  'whimsicott/whimsicott-back.gif',
  'whimsicott/whimsicott-back-shiny.gif',
]);

// 全局统计：有多少只宠物的 4 张图缩放不一致
const groups = new Map();
for (const key of Object.keys(BOXES)) {
  const dir = key.split('/')[0];
  if (!groups.has(dir)) groups.set(dir, []);
  groups.get(dir).push(key);
}
let bad = 0;
const badList = [];
for (const [dir, files] of groups) {
  const vals = files.map(scaleOf).filter((v) => !Number.isNaN(v));
  if (vals.length < 2) continue;
  const ratio = Math.max(...vals) / Math.min(...vals);
  if (ratio >= 1.02) {
    bad++;
    badList.push(`${dir}: ${ratio.toFixed(2)}x  ${files.map((f) => scaleOf(f).toFixed(2)).join('/')}`);
  }
}
console.log(`\n${groups.size} sprite dirs, ${bad} with inconsistent scale across versions`);
for (const l of badList.slice(0, 40)) console.log('  ' + l);
if (badList.length > 40) console.log(`  … and ${badList.length - 40} more`);
