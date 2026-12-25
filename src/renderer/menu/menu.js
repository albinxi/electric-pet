'use strict';

/** menu.js — 图鉴风格右键菜单：主面板 + 侧弹子菜单（切换宠物/精灵球样式） */

const listEl = document.getElementById('menu-list');
const flyoutEl = document.getElementById('flyout');
const petNameEl = document.getElementById('pet-name');
const searchEl = document.getElementById('search');

let DATA = null;
let searchSeq = 0;

function el(tag, className, text) {
  const e = document.createElement(tag);
  if (className) e.className = className;
  if (text !== undefined) e.textContent = text;
  return e;
}

function addItem(parent, label, onClick, opts = {}) {
  const item = el('div', `item${opts.sub ? ' sub' : ''}${opts.current ? ' current' : ''}`);
  item.appendChild(el('span', '', label));
  if (opts.arrow) item.appendChild(el('span', 'arrow', opts.arrow));
  if (opts.check) item.appendChild(el('span', 'check', '✓'));
  item.addEventListener('click', (ev) => {
    ev.stopPropagation();
    onClick(item);
  });
  parent.appendChild(item);
  return item;
}

const act = (cmd) => window.petAPI.menuAction(cmd);

// ---------- 侧弹子菜单 ----------

function closeFlyout() {
  flyoutEl.classList.add('hidden');
  flyoutEl.innerHTML = '';
}

/** 子菜单骨架：标题 + 列表容器 */
function openFlyout(title) {
  flyoutEl.innerHTML = '';
  flyoutEl.appendChild(el('div', 'fly-title', title));
  const list = el('div', 'fly-list');
  flyoutEl.appendChild(list);
  flyoutEl.classList.remove('hidden');
  return list;
}

function groupLabel(type) {
  return type === '特殊时装' ? type : `${type}系`;
}

/** 切换宠物：一级飞出系别列表，点系别再飞出 官方/SD，最后飞出该版本小精灵 */
function openTypeFlyout() {
  const list = openFlyout('宠物小精灵');
  for (const group of DATA.groups) {
    addItem(list, groupLabel(group.type), () => openEditionFlyout(group), { arrow: '▶' });
  }
}

/** 版本选择：官方 / SD */
function openEditionFlyout(group) {
  const list = openFlyout(groupLabel(group.type));
  addItem(list, '← 返回', openTypeFlyout);
  list.appendChild(el('div', 'separator'));
  addItem(list, '官方', () => openPetFlyout(group, 'official'), { arrow: '▶' });
  addItem(list, 'SD', () => openPetFlyout(group, 'sd'), { arrow: '▶' });
}

function openPetFlyout(group, edition) {
  const list = openFlyout(`${groupLabel(group.type)} · ${edition === 'sd' ? 'SD' : '官方'}`);
  addItem(list, '← 返回', () => openEditionFlyout(group));
  list.appendChild(el('div', 'separator'));
  const isSd = edition === 'sd';
  for (const ch of group.chars) {
    if (ch.id.endsWith('-sd') !== isSd) continue;
    // 显示「中文 / 英文」；SD 版名字去掉 SD 后缀
    const zh = isSd ? ch.name.replace(/SD$/, '') : ch.name;
    const en = isSd ? ch.id.replace(/-sd$/, '') : ch.id;
    addItem(list, `${zh} / ${en}`, () => act({ kind: 'switch', id: ch.id }), {
      current: DATA.snap.character === ch.id,
    });
  }
}

/** 精灵球样式（列表由主进程 BALL_STYLES 提供） */
function openBallFlyout() {
  const list = openFlyout('精灵球样式');
  for (const b of DATA.ballStyles || []) {
    addItem(list, b.name, () => act({ kind: 'ballStyle', style: b.id }), {
      check: DATA.snap.ballStyle === b.id,
    });
  }
}

function petLabel(ch) {
  const isSd = ch.id.endsWith('-sd');
  const zh = isSd ? ch.name.replace(/SD$/, '') : ch.name;
  const en = isSd ? ch.id.replace(/-sd$/, '') : ch.id;
  return isSd ? `${zh} / ${en} SD` : `${zh} / ${en}`;
}

async function openSearchFlyout(query) {
  const seq = ++searchSeq;
  const hits = await window.petAPI.menuAction({ kind: 'search', query });
  if (seq !== searchSeq) return;
  const list = openFlyout('搜索');
  if (!hits.length) {
    addItem(list, '没有匹配', () => {});
    return;
  }
  for (const ch of hits) {
    addItem(list, petLabel(ch), () => act({ kind: 'switch', id: ch.id }), {
      current: DATA.snap.character === ch.id,
    });
  }
}

function openPartyFlyout() {
  const list = openFlyout('收藏');
  const party = DATA.party || [];
  if (!party.length) {
    addItem(list, '还没有收藏', () => {});
    return;
  }
  for (const ch of party) {
    addItem(list, petLabel(ch), () => act({ kind: 'switch', id: ch.id }), {
      current: DATA.snap.character === ch.id,
    });
  }
}

/** 哆啦A梦（特别嘉宾）：飞出站立/飞行两个版本 */
function openDoraemonFlyout() {
  const list = openFlyout('哆啦A梦');
  addItem(list, '站立', () => act({ kind: 'switch', id: 'doraemon' }), {
    current: DATA.snap.character === 'doraemon' || DATA.snap.character === 'doraemon-sd',
  });
  addItem(list, '飞行（竹蜻蜓）', () => act({ kind: 'switch', id: 'doraemon-fly' }), {
    current: DATA.snap.character === 'doraemon-fly' || DATA.snap.character === 'doraemon-fly-sd',
  });
}

// ---------- 主面板 ----------

function render(data) {
  DATA = data;
  const { snap, roaming, side } = data;
  document.body.classList.toggle('fly-left', side === 'left');
  petNameEl.textContent = `${snap.characterName}${snap.shiny ? ' ★异色' : ''}`;
  listEl.innerHTML = '';
  closeFlyout();

  addItem(listEl, '收藏', openPartyFlyout, { arrow: '▶' });
  listEl.appendChild(el('div', 'separator'));
  addItem(listEl, '宠物小精灵', openTypeFlyout, { arrow: '▶' });
  // 特别嘉宾：直接切换，不进图鉴系别分组
  addItem(listEl, '哆啦A梦', openDoraemonFlyout, { arrow: '▶' });

  listEl.appendChild(el('div', 'separator'));
  addItem(listEl, '异色', () => act({ kind: 'shiny' }), { check: snap.shiny });
  addItem(listEl, '精灵球样式', openBallFlyout, { arrow: '▶' });

  listEl.appendChild(el('div', 'separator'));
  addItem(listEl, roaming ? '暂停漫游' : '恢复漫游', () => act({ kind: 'roam' }));
  addItem(listEl, '退出', () => act({ kind: 'quit' }));
}

searchEl.addEventListener('input', () => {
  const query = searchEl.value.trim();
  if (!query) {
    closeFlyout();
    return;
  }
  openSearchFlyout(query);
});
searchEl.addEventListener('keydown', (e) => e.stopPropagation());

// Esc 关闭
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.petAPI.closeMenu();
});

window.petAPI.getMenu().then(render);
