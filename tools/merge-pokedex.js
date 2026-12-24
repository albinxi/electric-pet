'use strict';

/**
 * merge-pokedex.js — 把 tools/pokedex-new.json 生成 src/main/pokedex-data.js
 * （node tools/merge-pokedex.js）
 *
 * 只收录 pet-state.js 里还没有的小精灵；成名招式按系别给默认（可后续逐个精修）。
 */

const fs = require('fs');
const path = require('path');
const pet = require('../src/main/pet-state');

const entries = JSON.parse(fs.readFileSync(path.join(__dirname, 'pokedex-new.json'), 'utf8'));

// 系别默认成名招式（fx 对应 pet.css 属性特效 class；地面/岩石/飞行归 normal）
const DEFAULT_MOVES = {
  一般: { name: '电光一闪', fx: 'normal' },
  火: { name: '喷射火焰', fx: 'fire' },
  水: { name: '水炮', fx: 'water' },
  电: { name: '十万伏特', fx: 'electric' },
  草: { name: '飞叶快刀', fx: 'grass' },
  冰: { name: '冰冻光束', fx: 'ice' },
  格斗: { name: '音速拳', fx: 'fighting' },
  毒: { name: '污泥炸弹', fx: 'poison' },
  地面: { name: '地震', fx: 'normal' },
  飞行: { name: '空气斩', fx: 'normal' },
  超能力: { name: '精神强念', fx: 'psychic' },
  虫: { name: '虫鸣', fx: 'bug' },
  岩石: { name: '岩崩', fx: 'normal' },
  幽灵: { name: '暗影球', fx: 'ghost' },
  龙: { name: '龙之波动', fx: 'dragon' },
  恶: { name: '恶之波动', fx: 'dark' },
  钢: { name: '加农光炮', fx: 'steel' },
  妖精: { name: '月亮之力', fx: 'fairy' },
  未知图腾: { name: '觉醒力量', fx: 'psychic' },
};

const added = [];
// 注意：pet-state require 时会合并旧 pokedex-data，所以要用「不在旧生成表里」来识别手写条目，
// 否则重跑会把所有生成条目误判为已有而清空
const generated = require('../src/main/pokedex-data').CHARACTERS;
for (const e of entries) {
  if (pet.CHARACTERS[e.name] && !generated[e.name]) continue; // 手写已有的跳过
  added.push(e);
}

const lines = [];
lines.push(`'use strict';`);
lines.push(``);
lines.push(`/**`);
lines.push(` * pokedex-data.js — 全量图鉴数据（由 tools/merge-pokedex.js 生成，勿手改）`);
lines.push(` * 来源：PokéAPI（中文名/系别/身高）；成名招式为按系别的默认值`);
lines.push(` * 生成时间：${new Date().toISOString()}；共 ${added.length} 只`);
lines.push(` */`);
lines.push(``);
lines.push(`const CHARACTERS = {`);
for (const e of added) {
  lines.push(`  '${e.name}': { name: '${e.zh}', type: '${e.type}', bases: ['${e.name}'], anim: true },`);
}
lines.push(`};`);
lines.push(``);
lines.push(`const HEIGHTS = {`);
for (const e of added) {
  lines.push(`  '${e.name}': ${e.height},`);
}
lines.push(`};`);
lines.push(``);
lines.push(`const SIGNATURE_MOVES = {`);
for (const e of added) {
  const mv = DEFAULT_MOVES[e.type] || DEFAULT_MOVES['一般'];
  lines.push(`  '${e.name}': { name: '${mv.name}', fx: '${mv.fx}' },`);
}
lines.push(`};`);
lines.push(``);
// 双属性表：覆盖全部图鉴条目（含主表已有 78 只），pet-state 合并时挂到角色上
const TYPES = {};
for (const e of entries) {
  if (Array.isArray(e.types) && e.types.length) TYPES[e.name] = e.types;
}
// 主表 27 只（六代后）来自 extra-types.json
const extra = JSON.parse(fs.readFileSync(path.join(__dirname, 'extra-types.json'), 'utf8'));
Object.assign(TYPES, extra);
lines.push(`const TYPES = ${JSON.stringify(TYPES)};`);
lines.push(``);
lines.push(`module.exports = { CHARACTERS, HEIGHTS, SIGNATURE_MOVES, TYPES };`);
lines.push(``);

fs.writeFileSync(path.join(__dirname, '..', 'src', 'main', 'pokedex-data.js'), lines.join('\n'));
console.log(`pokedex-data.js: ${added.length} new (skipped ${entries.length - added.length} existing)`);
