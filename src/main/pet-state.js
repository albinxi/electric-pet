'use strict';

/**
 * pet-state.js — 宠物目录与快照（纯逻辑，无 Electron 依赖，可单测）
 *
 * 养成系统（饱食/心情/精力/洁净、投喂/沐浴等）已移除：
 * 只保留角色目录、异色开关、精灵球样式与成名招式。
 */

// 系别顺序（右键菜单按此分组）；「未知图腾」是伪系别，单独一组排在最后
const TYPE_ORDER = [
  '特殊时装',
  '一般', '火', '水', '电', '草', '冰', '格斗', '毒',
  '地面', '飞行', '超能力', '虫', '岩石', '幽灵', '龙', '恶', '钢', '妖精',
  '未知图腾',
];

// 可切换宠物：显示名 + 系别 + sprite 前缀；anim: true 表示动态 GIF
const CHARACTERS = {
  gengar:     { name: '耿鬼',     type: '幽灵',   bases: ['gengar'],     anim: true },
  gastly:     { name: '鬼斯',     type: '幽灵',   bases: ['gastly'],     anim: true },
  charizard:  { name: '喷火龙',   type: '火',     bases: ['charizard'],  anim: true },
  charmander: { name: '小火龙',   type: '火',     bases: ['charmander'], anim: true },
  butterfree: { name: '巴大蝴',   type: '虫',     bases: ['butterfree'], anim: true },
  pikachu:    { name: '皮卡丘',   type: '电',     bases: ['pikachu'],    anim: true },
  snorlax:    { name: '卡比兽',   type: '一般',   bases: ['snorlax'],    anim: true },
  mew:        { name: '梦幻',     type: '超能力', bases: ['mew'],        anim: true },
  weezing:    { name: '双蛋瓦斯', type: '毒',     bases: ['weezing'],    anim: true },
  mimikyu:    { name: '迷你丘',   type: '幽灵',   bases: ['mimikyu'],    anim: true },
  gholdengo:  { name: '赛富豪',   type: '钢',     bases: ['gholdengo'],  anim: true },
  // 特别嘉宾（非宝可梦，素材为粉丝二创透明 GIF，四张图内容相同）
  doraemon:     { name: '哆啦A梦',       type: '特别', bases: ['doraemon'],     anim: true },
  'doraemon-fly': { name: '哆啦A梦（飞行）', type: '特别', bases: ['doraemon-fly'], anim: true },
  // 伊布家族
  eevee:    { name: '伊布',     type: '一般',   bases: ['eevee'],    anim: true },
  vaporeon: { name: '水伊布',   type: '水',     bases: ['vaporeon'], anim: true },
  jolteon:  { name: '雷伊布',   type: '电',     bases: ['jolteon'],  anim: true },
  flareon:  { name: '火伊布',   type: '火',     bases: ['flareon'],  anim: true },
  espeon:   { name: '太阳伊布', type: '超能力', bases: ['espeon'],   anim: true },
  umbreon:  { name: '月亮伊布', type: '恶',     bases: ['umbreon'],  anim: true },
  leafeon:  { name: '叶伊布',   type: '草',     bases: ['leafeon'],  anim: true },
  glaceon:  { name: '冰伊布',   type: '冰',     bases: ['glaceon'],  anim: true },
  sylveon:  { name: '仙子伊布', type: '妖精',   bases: ['sylveon'],  anim: true },
  togepi:     { name: '波克比',     type: '妖精',   bases: ['togepi'],     anim: true },
  whimsicott: { name: '风妖精',     type: '草',     bases: ['whimsicott'], anim: true },
  plusle:     { name: '正电拍拍',   type: '电',     bases: ['plusle'],     anim: true },
  minun:      { name: '负电拍拍',   type: '电',     bases: ['minun'],      anim: true },
  chimecho:   { name: '风铃铃',     type: '超能力', bases: ['chimecho'],   anim: true },
  jirachi:    { name: '基拉祈',     type: '钢',     bases: ['jirachi'],    anim: true },
  pachirisu:  { name: '帕奇利兹',   type: '电',     bases: ['pachirisu'],  anim: true },
  froslass:   { name: '雪妖女',     type: '冰',     bases: ['froslass'],   anim: true },
  piplup:     { name: '波加曼',     type: '水',     bases: ['piplup'],     anim: true },
  chandelure: { name: '水晶灯火灵', type: '幽灵',   bases: ['chandelure'], anim: true },
  aegislash:  { name: '坚盾剑怪',   type: '钢',     bases: ['aegislash'],  anim: true },
  litten:     { name: '火斑喵',     type: '火',     bases: ['litten'],     anim: true },
  tapukoko:   { name: '卡璞·鸣鸣',  type: '电',     bases: ['tapukoko'],   anim: true },
  tapulele:   { name: '卡璞·蝶蝶',  type: '超能力', bases: ['tapulele'],   anim: true },
  tapubulu:   { name: '卡璞·哞哞',  type: '草',     bases: ['tapubulu'],   anim: true },
  tapufini:   { name: '卡璞·鳍鳍',  type: '水',     bases: ['tapufini'],   anim: true },
  buzzwole:   { name: '爆肌蚊',     type: '虫',     bases: ['buzzwole'],   anim: true },
  kartana:    { name: '纸御剑',     type: '草',     bases: ['kartana'],    anim: true },
  pheromosa:  { name: '费洛美螂',   type: '虫',     bases: ['pheromosa'],  anim: true },
  magearna:   { name: '玛机雅娜',   type: '钢',     bases: ['magearna'],   anim: true },
  sinistea:   { name: '来悲茶',     type: '幽灵',   bases: ['sinistea'],   anim: true },
  polteageist:{ name: '怖思壶',     type: '幽灵',   bases: ['polteageist'],anim: true },
  sirfetchd:  { name: '葱游兵',     type: '格斗',   bases: ['sirfetchd'],  anim: true },
  dragapult:  { name: '多龙巴鲁托', type: '龙',     bases: ['dragapult'],  anim: true },
  // 九个世代御三家（charmander/piplup/litten 已在上面）
  bulbasaur:  { name: '妙蛙种子', type: '草', bases: ['bulbasaur'],  anim: true },
  squirtle:   { name: '杰尼龟',   type: '水', bases: ['squirtle'],   anim: true },
  chikorita:  { name: '菊草叶',   type: '草', bases: ['chikorita'],  anim: true },
  cyndaquil:  { name: '火球鼠',   type: '火', bases: ['cyndaquil'],  anim: true },
  totodile:   { name: '小锯鳄',   type: '水', bases: ['totodile'],   anim: true },
  treecko:    { name: '木守宫',   type: '草', bases: ['treecko'],    anim: true },
  torchic:    { name: '火稚鸡',   type: '火', bases: ['torchic'],    anim: true },
  mudkip:     { name: '水跃鱼',   type: '水', bases: ['mudkip'],     anim: true },
  turtwig:    { name: '草苗龟',   type: '草', bases: ['turtwig'],    anim: true },
  chimchar:   { name: '小火焰猴', type: '火', bases: ['chimchar'],   anim: true },
  snivy:      { name: '藤藤蛇',   type: '草', bases: ['snivy'],      anim: true },
  tepig:      { name: '暖暖猪',   type: '火', bases: ['tepig'],      anim: true },
  oshawott:   { name: '水水獭',   type: '水', bases: ['oshawott'],   anim: true },
  chespin:    { name: '哈力栗',   type: '草', bases: ['chespin'],    anim: true },
  fennekin:   { name: '火狐狸',   type: '火', bases: ['fennekin'],   anim: true },
  froakie:    { name: '呱呱泡蛙', type: '水', bases: ['froakie'],    anim: true },
  rowlet:     { name: '木木枭',   type: '草', bases: ['rowlet'],     anim: true },
  popplio:    { name: '球球海狮', type: '水', bases: ['popplio'],    anim: true },
  grookey:    { name: '敲音猴',   type: '草', bases: ['grookey'],    anim: true },
  scorbunny:  { name: '炎兔儿',   type: '火', bases: ['scorbunny'],  anim: true },
  sobble:     { name: '泪眼蜥',   type: '水', bases: ['sobble'],     anim: true },
  sprigatito: { name: '新叶喵',   type: '草', bases: ['sprigatito'], anim: true },
  fuecoco:    { name: '呆火鳄',   type: '火', bases: ['fuecoco'],    anim: true },
  quaxly:     { name: '润水鸭',   type: '水', bases: ['quaxly'],     anim: true },
  // 第二批：喵喵 / 暴鲤龙 / 乘龙 / 快龙组 / 暴飞龙组 / 格斗组
  meowth:    { name: '喵喵',     type: '一般', bases: ['meowth'],    anim: true },
  gyarados:  { name: '暴鲤龙',   type: '水',   bases: ['gyarados'],  anim: true },
  lapras:    { name: '拉普拉斯', type: '冰',   bases: ['lapras'],    anim: true },
  dratini:   { name: '迷你龙',   type: '龙',   bases: ['dratini'],   anim: true },
  dragonair: { name: '哈克龙',   type: '龙',   bases: ['dragonair'], anim: true },
  dragonite: { name: '快龙',     type: '龙',   bases: ['dragonite'], anim: true },
  bagon:     { name: '宝贝龙',   type: '龙',   bases: ['bagon'],     anim: true },
  shelgon:   { name: '甲壳龙',   type: '龙',   bases: ['shelgon'],   anim: true },
  salamence: { name: '暴飞龙',   type: '龙',   bases: ['salamence'], anim: true },
  hitmonlee: { name: '沙瓦郎',   type: '格斗', bases: ['hitmonlee'], anim: true },
  hitmonchan:{ name: '快拳郎',   type: '格斗', bases: ['hitmonchan'],anim: true },
};

// 官方图鉴身高（米）：渲染层以此为相对大小依据（风妖精 0.7m = 最小单位 1.0）
const HEIGHTS = {
  doraemon: 1.29, // 官方设定 129.3cm
  gengar: 1.5, gastly: 1.3, charizard: 1.7, charmander: 0.6, butterfree: 1.1,
  pikachu: 0.4, snorlax: 2.1, mew: 0.4, weezing: 1.2, mimikyu: 0.2, gholdengo: 1.2,
  eevee: 0.3, vaporeon: 1.0, jolteon: 0.8, flareon: 0.9, espeon: 0.9,
  umbreon: 1.0, leafeon: 1.0, glaceon: 0.8, sylveon: 1.0,
  togepi: 0.3, whimsicott: 0.7, plusle: 0.4, minun: 0.4, chimecho: 0.6,
  jirachi: 0.3, pachirisu: 0.4, froslass: 1.3, piplup: 0.4, chandelure: 1.0,
  aegislash: 1.7, litten: 0.4, tapukoko: 1.8, tapulele: 1.2, tapubulu: 1.9,
  tapufini: 1.3, buzzwole: 2.4, kartana: 0.3, pheromosa: 1.8, magearna: 1.0,
  sinistea: 0.1, polteageist: 0.2, sirfetchd: 0.8, dragapult: 3.0,
  bulbasaur: 0.7, squirtle: 0.5, chikorita: 0.9, cyndaquil: 0.5, totodile: 0.6,
  treecko: 0.5, torchic: 0.4, mudkip: 0.4, turtwig: 0.4, chimchar: 0.5,
  snivy: 0.6, tepig: 0.5, oshawott: 0.5, chespin: 0.4, fennekin: 0.4,
  froakie: 0.3, rowlet: 0.3, popplio: 0.4, grookey: 0.3, scorbunny: 0.3,
  sobble: 0.3, sprigatito: 0.4, fuecoco: 0.4, quaxly: 0.5,
  meowth: 0.4, gyarados: 6.5, lapras: 2.5,
  dratini: 1.8, dragonair: 4.0, dragonite: 2.2,
  bagon: 0.6, shelgon: 1.1, salamence: 1.5,
  hitmonlee: 1.5, hitmonchan: 1.4,
};

// 成名招式：fx 对应渲染层特效 class（按属性通用演出）
const SIGNATURE_MOVES = {
  doraemon: { name: '任意门', fx: 'psychic' },
  'doraemon-fly': { name: '竹蜻蜓', fx: 'normal' },
  gengar: { name: '暗影球', fx: 'ghost' },
  gastly: { name: '黑夜魔影', fx: 'ghost' },
  charizard: { name: '喷射火焰', fx: 'fire' },
  charmander: { name: '火花', fx: 'fire' },
  butterfree: { name: '催眠粉', fx: 'sleep' },
  pikachu: { name: '十万伏特', fx: 'electric' },
  snorlax: { name: '泰山压顶', fx: 'normal' },
  mew: { name: '精神强念', fx: 'psychic' },
  weezing: { name: '污泥炸弹', fx: 'poison' },
  mimikyu: { name: '嬉闹', fx: 'fairy' },
  gholdengo: { name: '淘金潮', fx: 'steel' },
  eevee: { name: '电光一闪', fx: 'normal' },
  vaporeon: { name: '水炮', fx: 'water' },
  jolteon: { name: '打雷', fx: 'electric' },
  flareon: { name: '闪焰冲锋', fx: 'fire' },
  espeon: { name: '精神干扰', fx: 'psychic' },
  umbreon: { name: '恶之波动', fx: 'dark' },
  leafeon: { name: '叶刃', fx: 'grass' },
  glaceon: { name: '冰冻光束', fx: 'ice' },
  sylveon: { name: '月亮之力', fx: 'fairy' },
  togepi: { name: '挥指', fx: 'fairy' },
  whimsicott: { name: '棉花孢子', fx: 'grass' },
  plusle: { name: '放电', fx: 'electric' },
  minun: { name: '放电', fx: 'electric' },
  chimecho: { name: '精神波', fx: 'psychic' },
  jirachi: { name: '破灭之愿', fx: 'steel' },
  pachirisu: { name: '放电', fx: 'electric' },
  froslass: { name: '暴风雪', fx: 'ice' },
  piplup: { name: '泡沫光线', fx: 'water' },
  chandelure: { name: '鬼火', fx: 'fire' },
  aegislash: { name: '圣剑', fx: 'steel' },
  litten: { name: '火花', fx: 'fire' },
  tapukoko: { name: '十万伏特', fx: 'electric' },
  tapulele: { name: '精神强念', fx: 'psychic' },
  tapubulu: { name: '木槌', fx: 'grass' },
  tapufini: { name: '浊流', fx: 'water' },
  buzzwole: { name: '吸取拳', fx: 'fighting' },
  kartana: { name: '叶刃', fx: 'grass' },
  pheromosa: { name: '虫鸣', fx: 'bug' },
  magearna: { name: '加农光炮', fx: 'steel' },
  sinistea: { name: '暗影球', fx: 'ghost' },
  polteageist: { name: '暗影球', fx: 'ghost' },
  sirfetchd: { name: '流星突击', fx: 'fighting' },
  dragapult: { name: '龙箭', fx: 'dragon' },
  bulbasaur: { name: '藤鞭', fx: 'grass' },
  squirtle: { name: '水枪', fx: 'water' },
  chikorita: { name: '飞叶快刀', fx: 'grass' },
  cyndaquil: { name: '火花', fx: 'fire' },
  totodile: { name: '水枪', fx: 'water' },
  treecko: { name: '能量球', fx: 'grass' },
  torchic: { name: '火花', fx: 'fire' },
  mudkip: { name: '水枪', fx: 'water' },
  turtwig: { name: '飞叶快刀', fx: 'grass' },
  chimchar: { name: '火花', fx: 'fire' },
  snivy: { name: '藤鞭', fx: 'grass' },
  tepig: { name: '火花', fx: 'fire' },
  oshawott: { name: '水枪', fx: 'water' },
  chespin: { name: '藤鞭', fx: 'grass' },
  fennekin: { name: '火花', fx: 'fire' },
  froakie: { name: '泡沫', fx: 'water' },
  rowlet: { name: '树叶', fx: 'grass' },
  popplio: { name: '水枪', fx: 'water' },
  grookey: { name: '树枝', fx: 'grass' },
  scorbunny: { name: '火花', fx: 'fire' },
  sobble: { name: '水枪', fx: 'water' },
  sprigatito: { name: '树叶', fx: 'grass' },
  fuecoco: { name: '火花', fx: 'fire' },
  quaxly: { name: '水枪', fx: 'water' },
  meowth:    { name: '聚宝功', fx: 'normal' },
  gyarados:  { name: '破坏光线', fx: 'normal' },
  lapras:    { name: '冰冻光束', fx: 'ice' },
  dratini:   { name: '龙之怒', fx: 'dragon' },
  dragonair: { name: '龙之波动', fx: 'dragon' },
  dragonite: { name: '神速', fx: 'normal' },
  bagon:     { name: '龙息', fx: 'dragon' },
  shelgon:   { name: '龙爪', fx: 'dragon' },
  salamence: { name: '逆鳞', fx: 'dragon' },
  hitmonlee: { name: '飞膝踢', fx: 'fighting' },
  hitmonchan:{ name: '音速拳', fx: 'fighting' },
};

const DEFAULT_CHARACTER = 'gengar';

// 全量图鉴数据（tools/merge-pokedex.js 生成）：合并到目录/身高/招式表，再补 SD 条目
// （SD = Showdown 战斗待机版：每只小精灵自动生成 <id>-sd 条目，命名「XXSD」）
const pokedexData = require('./pokedex-data');
Object.assign(CHARACTERS, pokedexData.CHARACTERS);
Object.assign(HEIGHTS, pokedexData.HEIGHTS);
Object.assign(SIGNATURE_MOVES, pokedexData.SIGNATURE_MOVES);
// 双属性：pokedex-data 的 TYPES 提供完整属性数组，挂到角色上（SD 条目复制）
const TYPES = pokedexData.TYPES || {};
for (const [id, ch] of Object.entries(CHARACTERS)) {
  ch.types = TYPES[id] || [ch.type];
}
// 特殊时装：四向动态齐全的特殊形态，只进「特殊时装」分组（SD 条目随后自动生成）
const COSTUME_FORMS = {
  'pikachu-rockstar': { name: '摇滚皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-popstar': { name: '偶像皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-belle': { name: '贵妇皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-phd': { name: '博士皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-cosplay': { name: '换装皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-partner': { name: '搭档皮卡丘', height: 0.4, move: { name: '十万伏特', fx: 'electric' } },
  'pikachu-gmax': { name: '超极巨化皮卡丘', height: 21.0, move: { name: '十万伏特', fx: 'electric' } },
  'meowth-alola': { name: '阿罗拉喵喵', height: 0.4, move: { name: '聚宝功', fx: 'normal' } },
  'meowth-galar': { name: '伽勒尔喵喵', height: 0.4, move: { name: '聚宝功', fx: 'normal' } },
  'meowth-gmax': { name: '超极巨化喵喵', height: 33.0, move: { name: '聚宝功', fx: 'normal' } },
  'greninja-ash': { name: '小智版甲贺忍蛙', height: 1.5, move: { name: '水手里剑', fx: 'water' } },
  'mimikyu-busted': { name: '迷你丘（现形）', height: 0.2, move: { name: '嬉闹', fx: 'fairy' } },
  'magearna-original': { name: '玛机雅娜（原色）', height: 1.0, move: { name: '加农光炮', fx: 'steel' } },
  toxtricity: { name: '颤弦蝾螈', height: 1.6, move: { name: '过载放电', fx: 'electric' } },
};
for (const [id, form] of Object.entries(COSTUME_FORMS)) {
  CHARACTERS[id] = {
    name: form.name,
    type: '特殊时装',
    types: ['特殊时装'],
    bases: [id],
    anim: true,
  };
  HEIGHTS[id] = form.height;
  SIGNATURE_MOVES[id] = form.move;
}
for (const [id, ch] of Object.entries(CHARACTERS)) {
  const sdId = `${id}-sd`;
  if (!CHARACTERS[sdId]) {
    CHARACTERS[sdId] = {
      name: `${ch.name}SD`,
      type: ch.type,
      types: ch.types,
      bases: [`${ch.bases[0]}-sd`],
      anim: true,
    };
  }
}

// ---------- 窗口尺寸（方案 A：窗口随宠物体型变化） ----------
// 风妖精（0.7m）= 150px 基准；按身高开平方压缩倍率，避免巨型宠撑爆屏幕。
// 例：皮卡丘 0.4m→120，喷火龙 1.7m→230，卡比兽 2.1m→260，暴鲤龙 6.5m→280（封顶）
const WIN_SIZE_BASE = 150;
const WIN_SIZE_MIN = 120;
const WIN_SIZE_MAX = 280;

function winSizeOf(heightM) {
  const factor = Math.sqrt((heightM || 0.7) / 0.7);
  const size = Math.round((WIN_SIZE_BASE * factor) / 10) * 10;
  return Math.min(WIN_SIZE_MAX, Math.max(WIN_SIZE_MIN, size));
}

// 个别宠物窗口尺寸覆盖（用户审定；优先级高于公式）
const WIN_SIZE_OVERRIDES = {
  gengar: 150, // 耿鬼按 150（公式给 220 太大）
};

function characterOf(state) {
  const ch = CHARACTERS[state.character] || CHARACTERS[DEFAULT_CHARACTER];
  // SD 版沿用原色小精灵的成名招式与身高
  const baseId = (state.character || DEFAULT_CHARACTER).replace(/-sd$/, '');
  const move = SIGNATURE_MOVES[baseId];
  const height = HEIGHTS[baseId] || 0.7;
  return {
    ...ch,
    height,
    winSize: WIN_SIZE_OVERRIDES[baseId] || winSizeOf(height),
    skills: move ? [{ id: move.fx, name: move.name }] : [],
  };
}

// 精灵球样式：official 官方红白球（pokeball.png）/ gen4 四代风格（投掷序列图）
// 其余为 PokeAPI items 道具图标（assets/balls/<id>.png，tools/fetch-balls.js 下载）
const BALL_STYLES = [
  { id: 'official', name: '官方红白球' },
  { id: 'gen4', name: '四代风格' },
  { id: 'poke-ball', name: '精灵球' },
  { id: 'great-ball', name: '超级球' },
  { id: 'ultra-ball', name: '高级球' },
  { id: 'master-ball', name: '大师球' },
  { id: 'safari-ball', name: '狩猎球' },
  { id: 'fast-ball', name: '速度球' },
  { id: 'level-ball', name: '等级球' },
  { id: 'lure-ball', name: '诱饵球' },
  { id: 'heavy-ball', name: '沉重球' },
  { id: 'love-ball', name: '爱心球' },
  { id: 'friend-ball', name: '友友球' },
  { id: 'moon-ball', name: '月亮球' },
  { id: 'sport-ball', name: '竞赛球' },
  { id: 'net-ball', name: '捕网球' },
  { id: 'dive-ball', name: '潜水球' },
  { id: 'nest-ball', name: '巢穴球' },
  { id: 'repeat-ball', name: '重复球' },
  { id: 'timer-ball', name: '计时球' },
  { id: 'luxury-ball', name: '豪华球' },
  { id: 'premier-ball', name: '纪念球' },
  { id: 'dusk-ball', name: '黑暗球' },
  { id: 'heal-ball', name: '治愈球' },
  { id: 'quick-ball', name: '先机球' },
  { id: 'cherish-ball', name: '贵重球' },
  { id: 'park-ball', name: '公园球' },
  { id: 'dream-ball', name: '梦境球' },
  { id: 'beast-ball', name: '究极球' },
  { id: 'strange-ball', name: '奇异球' },
];
const BALL_STYLE_IDS = new Set(BALL_STYLES.map((b) => b.id));

function isBallStyle(s) {
  return BALL_STYLE_IDS.has(s);
}

const PARTY_SIZE = 6; // 收藏栏长度：宝可梦队伍人数
const DEX_NUMBERS = require('./dex-numbers');

function createInitialState() {
  return {
    character: DEFAULT_CHARACTER,
    shiny: false, // 异色开关：true 时展示异色 GIF
    ballStyle: 'official', // 精灵球样式，见 BALL_STYLES
    roaming: true,
    x: null,
    y: null,
    party: [DEFAULT_CHARACTER],
  };
}

function dexNumberOf(id) {
  const base = String(id || '').replace(/-sd$/, '');
  return DEX_NUMBERS[base] || null;
}

/** 叫声文件名（不含 .mp3）。未知图腾共用 unown；特殊时装共用本体。 */
function cryFileOf(character) {
  const id = String(character || '').replace(/-sd$/, '');
  if (/^unown-/.test(id)) return 'unown';
  if (/^pikachu-/.test(id)) return 'pikachu';
  if (/^meowth-/.test(id)) return 'meowth';
  if (id === 'greninja-ash') return 'greninja';
  if (id === 'mimikyu-busted') return 'mimikyu';
  if (id === 'magearna-original') return 'magearna';
  if (id === 'doraemon' || id === 'doraemon-fly') return null;
  return id || null;
}

function pushParty(party, id) {
  const next = [id, ...(Array.isArray(party) ? party : [])]
    .filter((item, index, arr) => petCharacterExists(item) && arr.indexOf(item) === index);
  return next.slice(0, PARTY_SIZE);
}

function petCharacterExists(id) {
  return !!(id && CHARACTERS[id]);
}

function searchCharacters(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const hits = [];
  const asDex = /^\d+$/.test(q) ? Number(q) : null;
  for (const [id, ch] of Object.entries(CHARACTERS)) {
    const dex = dexNumberOf(id);
    if (asDex !== null) {
      if (dex === asDex) hits.push({ id, name: ch.name, dex });
      continue;
    }
    const hay = `${ch.name} ${id}`.toLowerCase();
    if (hay.includes(q)) hits.push({ id, name: ch.name, dex });
  }
  return hits;
}

/** 对外快照（传给渲染层）。 */
function snapshot(state) {
  const ch = characterOf(state);
  return {
    character: state.character || DEFAULT_CHARACTER,
    characterName: ch.name,
    bases: ch.bases,
    anim: !!ch.anim,
    height: ch.height, // 官方图鉴身高（米）
    winSize: ch.winSize, // 该宠物的窗口边长（px），主进程据此 resize
    shiny: !!state.shiny,
    ballStyle: isBallStyle(state.ballStyle) ? state.ballStyle : 'official',
  };
}

module.exports = {
  CHARACTERS,
  TYPE_ORDER,
  SIGNATURE_MOVES,
  HEIGHTS,
  BALL_STYLES,
  isBallStyle,
  winSizeOf,
  WIN_SIZE_OVERRIDES,
  WIN_SIZE_BASE,
  WIN_SIZE_MIN,
  WIN_SIZE_MAX,
  DEFAULT_CHARACTER,
  PARTY_SIZE,
  characterOf,
  createInitialState,
  snapshot,
  dexNumberOf,
  cryFileOf,
  pushParty,
  searchCharacters,
};
