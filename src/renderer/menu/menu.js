'use strict';

/** menu.js — 图鉴风格右键菜单：主面板 + 侧弹子菜单（切换宠物/精灵球样式） */

const listEl = document.getElementById('menu-list');
const flyoutEl = document.getElementById('flyout');
const petNameEl = document.getElementById('pet-name');

let DATA = null;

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

/** 切换宠物：一级飞出系别列表，点系别再飞出 官方/SD，最后飞出该版本小精灵 */
function openTypeFlyout() {
  const list = openFlyout('切换宠物');
  for (const group of DATA.groups) {
    addItem(list, `${group.type}系`, () => openEditionFlyout(group), { arrow: '▶' });
  }
}

/** 版本选择：官方 / SD */
function openEditionFlyout(group) {
  const list = openFlyout(`${group.type}系`);
  addItem(list, '← 返回', openTypeFlyout);
  list.appendChild(el('div', 'separator'));
  addItem(list, '官方', () => openPetFlyout(group, 'official'), { arrow: '▶' });
  addItem(list, 'SD', () => openPetFlyout(group, 'sd'), { arrow: '▶' });
}

function openPetFlyout(group, edition) {
  const list = openFlyout(`${group.type}系 · ${edition === 'sd' ? 'SD' : '官方'}`);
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

/** 精灵球样式 */
function openBallFlyout() {
  const list = openFlyout('精灵球样式');
  addItem(list, '官方红白球', () => act({ kind: 'ballStyle', style: 'official' }), {
    check: DATA.snap.ballStyle !== 'gen4',
  });
  addItem(list, '四代风格', () => act({ kind: 'ballStyle', style: 'gen4' }), {
    check: DATA.snap.ballStyle === 'gen4',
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

  addItem(listEl, '切换宠物', openTypeFlyout, { arrow: '▶' });

  listEl.appendChild(el('div', 'separator'));
  addItem(listEl, '异色', () => act({ kind: 'shiny' }), { check: snap.shiny });
  addItem(listEl, '精灵球样式', openBallFlyout, { arrow: '▶' });

  listEl.appendChild(el('div', 'separator'));
  addItem(listEl, roaming ? '暂停漫游' : '恢复漫游', () => act({ kind: 'roam' }));
  addItem(listEl, '退出', () => act({ kind: 'quit' }));
}

// Esc 关闭
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') window.petAPI.closeMenu();
});

window.petAPI.getMenu().then(render);
