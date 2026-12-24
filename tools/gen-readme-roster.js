// 生成 README 用的阵容清单（双属性：一只计入每个所属系别）
const ps = require('../src/main/pet-state');
const base = Object.entries(ps.CHARACTERS).filter(([id]) => !id.endsWith('-sd'));
const byType = {};
for (const [id, c] of base) {
  for (const t of c.types || [c.type]) (byType[t] = byType[t] || []).push([id, c]);
}
console.log('总数: ' + base.length);
const order = ps.TYPE_ORDER.filter((t) => byType[t]);
for (const t of order) {
  const list = byType[t].map(([id, c]) => `${c.name} / ${id}`).join('、');
  console.log(`${t}（${byType[t].length}）：${list}`);
}
