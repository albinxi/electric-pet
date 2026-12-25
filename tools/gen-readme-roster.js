// 生成 README 用的阵容清单（双属性：一只计入每个所属系别）
// 用法：node tools/gen-readme-roster.js [--en]
const ps = require('../src/main/pet-state');

const english = process.argv.includes('--en');
const nameHeader = english ? 'Name' : '中文名';
const idHeader = english ? 'ID' : '英文 id';

function cell(value) {
  return String(value).replace(/\|/g, '\\|');
}

const base = Object.entries(ps.CHARACTERS).filter(([id]) => !id.endsWith('-sd'));
const byType = {};
for (const [id, c] of base) {
  for (const t of c.types || [c.type]) (byType[t] = byType[t] || []).push([id, c]);
}

console.log('总数: ' + base.length);
const order = ps.TYPE_ORDER.filter((t) => byType[t]);
for (const t of order) {
  const rows = byType[t];
  console.log('');
  console.log(`### ${t}（${rows.length}）`);
  console.log('');
  console.log(`| ${nameHeader} | ${idHeader} |`);
  console.log('| --- | --- |');
  for (const [id, c] of rows) {
    console.log(`| ${cell(c.name)} | \`${id}\` |`);
  }
}
