// 生成 README 用的阵容清单
const ps = require('../src/main/pet-state');
const base = Object.entries(ps.CHARACTERS).filter(([id]) => !id.endsWith('-sd'));
const byType = {};
for (const [id, c] of base) (byType[c.type] = byType[c.type] || []).push([id, c]);
console.log('总数: ' + base.length);
for (const t of Object.keys(byType).sort()) {
  const list = byType[t].map(([id, c]) => `${c.name} / ${id}`).join('、');
  console.log(`${t}（${byType[t].length}）：${list}`);
}
