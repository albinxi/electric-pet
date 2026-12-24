'use strict';

/** pet.js — 宠物舞台渲染：行为 sprite 切换 + 动作动画 + 拖拽/点击/右键交互 */

const petEl = document.getElementById('pet');
const spriteEl = document.getElementById('sprite');
const ballOfficialEl = document.getElementById('ball-official');
const ballGen4El = document.getElementById('ball-gen4');

// sprite 前缀由主进程快照下发（支持切换宠物）
// 初始为空：首个快照到达时必定重建（否则默认角色会错用这里的占位值）
let stageBases = [];
let currentCharacter = null;
let animIdle = true; // 待机是否用动态 GIF（<base>-anim.gif）
let currentShiny = false; // 异色开关：true 时用 <base>-shiny.gif
// 行为/动作 → sprite 后缀
const SPRITE_KIND = {
  walk: 'walk',
  doze: 'sleep',
  sleep: 'sleep', // 入定
  eat: 'eat',
  play: 'play',
  skill: 'play', // 施法借用玩耍姿势
};

/** 组装行为 → 文件名 的映射（素材在 assets/sprites/<base>/ 下） */
function buildSprites() {
  const base = stageBases[0];
  // 动态 GIF 宠物：所有行为统一用动画图，不再切换立绘；异色用 shiny 版
  if (animIdle) {
    const gif = `${base}/${base}-${currentShiny ? 'shiny' : 'anim'}.gif`;
    const map = { idle: gif, sit: gif };
    for (const behavior of Object.keys(SPRITE_KIND)) map[behavior] = gif;
    return map;
  }
  const map = { idle: `${base}/${base}.png`, sit: `${base}/${base}.png` };
  for (const [behavior, kind] of Object.entries(SPRITE_KIND)) {
    map[behavior] = `${base}/${base}-${kind}.png`;
  }
  return map;
}

let SPRITES = buildSprites();

let currentBehavior = 'idle';
let switching = false; // 切换宠物演出中：冻结 sprite 切换
let turning = false; // 转身演出中（背面 GIF 短暂展示）
let turnTimer = null;
let ballStyle = 'official'; // 精灵球样式：official / gen4 / assets/balls 里的道具球 id
let initialized = false; // 首个快照到达前不做切换演出
let walkCycleTimer = null; // 行走转身循环（正面/背面交替）

/** 背面图文件名（异色时用异色背面） */
function backSpriteFile(base) {
  return `${base}/${base}-back${currentShiny ? '-shiny' : ''}.gif`;
}

/** 行走时正面/背面交替，看起来像一边移动一边小步转身 */
function startWalkCycle() {
  stopWalkCycle();
  let showBack = false;
  walkCycleTimer = setInterval(() => {
    if (switching) return;
    const base = stageBases[0];
    showBack = !showBack;
    turning = showBack;
    if (showBack) {
      setSpriteSrc(backSpriteFile(base));
    } else {
      applySprite();
    }
  }, 550);
}

function stopWalkCycle() {
  clearInterval(walkCycleTimer);
  walkCycleTimer = null;
  if (turning) {
    turning = false;
    applySprite();
  }
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function spriteDir(name) {
  return `../../../assets/sprites/${name}`;
}

// ---------- 尺寸归一化 ----------
// 各 GIF 画布与内容占比差异大：用非透明内容占比缩放，以风妖精为基准，
// 让所有小精灵显示大小一致。
//
// 包围盒来自 sprite-boxes.js（tools/build-sprite-boxes.js 预扫描全部帧的并集）。
// 不能用首帧现测：同一宠物的原色/异色 GIF 是同一段动画但循环起点可能不同
// （如帕奇利兹 SD 原色首帧尾巴张开、异色首帧尾巴收拢），只测首帧会让两版
// 算出不同缩放，切异色时大小跳变。
const SPRITE_BOXES = window.SPRITE_BOXES || {};
let refRatio = null; // 基准内容占比（风妖精）

/** 取预计算的包围盒；缺项时退回首帧现测 */
function boxOf(file) {
  const hit = SPRITE_BOXES[file];
  if (hit) return Promise.resolve({ ratio: hit[0], cx: hit[1], by: hit[2] });
  return measureFirstFrame(spriteDir(file));
}

/** 兜底：清单缺项时用首帧测量（结果可能因循环起点不同而不一致） */
function measureFirstFrame(src) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let box = { ratio: 1, cx: 0.5, by: 1 };
      try {
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const ctx = c.getContext('2d');
        ctx.drawImage(img, 0, 0);
        const data = ctx.getImageData(0, 0, c.width, c.height).data;
        let minX = c.width, minY = c.height, maxX = -1, maxY = -1;
        for (let y = 0; y < c.height; y++) {
          for (let x = 0; x < c.width; x++) {
            if (data[(y * c.width + x) * 4 + 3] > 8) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX >= 0) {
          box = {
            ratio: Math.max((maxX - minX + 1) / c.width, (maxY - minY + 1) / c.height),
            cx: (minX + maxX + 1) / 2 / c.width,
            by: (maxY + 1) / c.height,
          };
        }
      } catch { /* 测量失败按原尺寸 */ }
      resolve(box);
    };
    img.onerror = () => resolve({ ratio: 1, cx: 0.5, by: 1 });
    img.src = src;
  });
}

/** 按基准占比缩放 sprite，并把内容水平居中、底边对齐容器底（统一站位） */
function normalizeSize(file) {
  boxOf(file).then((box) => {
    if (refRatio === null) return;
    if (!spriteEl.src.endsWith(file)) return; // 期间又换了图
    const scale = Math.min(2.5, Math.max(0.5, refRatio / box.ratio));
    spriteEl.style.width = `${scale * 100}%`;
    spriteEl.style.height = `${scale * 100}%`;
    // 内容中心 x 对齐容器中心；内容底边对齐容器底
    spriteEl.style.left = `${50 - box.cx * scale * 100}%`;
    spriteEl.style.top = `${100 - box.by * scale * 100}%`;
  });
}

// 启动时取基准（风妖精，用户认可的尺寸）
boxOf('whimsicott/whimsicott-anim.gif').then((box) => {
  refRatio = box.ratio;
  applySprite(); // 基准就绪后重排当前 sprite
});

/** 设置 sprite 图并归一尺寸 */
function setSpriteSrc(file) {
  if (!spriteEl.src.endsWith(file)) {
    spriteEl.src = spriteDir(file);
    normalizeSize(file);
  }
}

function pickSprite() {
  return SPRITES[currentBehavior] || SPRITES.idle;
}

function applySprite() {
  if (switching || turning) return; // 演出期间不抢 sprite
  setSpriteSrc(pickSprite());
}

/** 当前精灵球元素：gen4 有序列图 div，其余样式共用 <img>（按样式换 src） */
function ballEl() {
  if (ballStyle === 'gen4') return ballGen4El;
  ballOfficialEl.src = ballStyle === 'official'
    ? '../../../assets/sprites/pokeball.png'
    : `../../../assets/balls/${ballStyle}.png`;
  return ballOfficialEl;
}

/** 切换宠物演出：旧宠物压缩进球 → 精灵球合上 → 扔出新球 → 白光放出新宠物（无红光） */
async function playSwitchSequence(snap) {
  switching = true;
  const ball = ballEl();

  // 1. 收回：旧宠物压缩进球
  petEl.classList.add('recalling');
  await wait(450);
  petEl.classList.remove('recalling');
  spriteEl.classList.add('hidden');

  // 2. 精灵球在原地合拢停留
  ball.classList.remove('hidden');
  ball.classList.add('idle');
  await wait(400);
  ball.classList.add('hidden');
  ball.classList.remove('idle');

  // 切数据（此刻宠物不可见）
  currentCharacter = snap.character;
  stageBases = snap.bases;
  animIdle = !!snap.anim;
  currentShiny = !!snap.shiny;
  SPRITES = buildSprites();

  // 3. 扔出新球
  ball.classList.remove('hidden');
  ball.classList.add('thrown');
  await wait(600);

  // 4. 球开，放出新宠物（白光展开，不打红光）
  ball.classList.add('hidden');
  ball.classList.remove('thrown');
  spriteEl.classList.remove('hidden');
  petEl.classList.add('releasing');
  applySpriteForce();
  await wait(420);
  petEl.classList.remove('releasing');
  switching = false;
}

/** 绕过演出锁直接刷新 sprite（演出内部用） */
function applySpriteForce() {
  setSpriteSrc(pickSprite());
}

// ---------- 叫声（Showdown cries，摸头时播放） ----------
const cryCache = new Map();
function cryFileOf(character) {
  const id = (character || '').replace(/-sd$/, '');
  if (/^unown-/.test(id)) return 'unown';
  if (/^pikachu-/.test(id)) return 'pikachu';
  if (/^meowth-/.test(id)) return 'meowth';
  if (id === 'greninja-ash') return 'greninja';
  if (id === 'mimikyu-busted') return 'mimikyu';
  if (id === 'magearna-original') return 'magearna';
  return id;
}

function playCry() {
  // 未知图腾 28 形态共用 unown.mp3；特殊时装共用本体叫声
  const name = cryFileOf(currentCharacter);
  if (!name) return;
  let audio = cryCache.get(name);
  if (!audio) {
    audio = new Audio(`../../../assets/cries/${name}.mp3`);
    audio.volume = 0.5;
    cryCache.set(name, audio);
  }
  audio.currentTime = 0;
  audio.play().catch(() => {}); // 文件缺失/自动播放限制时静默
}

function render(snap) {
  ballStyle = snap.ballStyle || 'official';

  // 切换宠物或异色开关变化时重建 sprite 映射
  if (snap.character !== currentCharacter) {
    if (initialized && !switching) {
      // 精灵球收回 → 扔出演出（内部完成数据切换）
      playSwitchSequence(snap);
    } else if (!switching) {
      currentCharacter = snap.character;
      stageBases = snap.bases;
      animIdle = !!snap.anim;
      currentShiny = !!snap.shiny;
      SPRITES = buildSprites();
    }
  } else if (!!snap.shiny !== currentShiny) {
    currentShiny = !!snap.shiny;
    SPRITES = buildSprites();
  }

  // 宠物 class（保留行为类，只刷新 char-）
  petEl.className = petEl.className
    .split(' ')
    .filter((c) => !c.startsWith('char-'))
    .join(' ');
  petEl.classList.add(`char-${snap.character}`);

  applySprite();
  initialized = true;
}

// ---------- 交互：拖拽移动 / 点击摸头 / 右键菜单 ----------

let dragStart = null;
let moved = false;

petEl.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  dragStart = { x: e.screenX, y: e.screenY };
  moved = false;
});

window.addEventListener('mousemove', (e) => {
  if (!dragStart) return;
  const dx = e.screenX - dragStart.x;
  const dy = e.screenY - dragStart.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) moved = true;
  if (moved) {
    window.petAPI.dragBy(dx, dy);
    dragStart = { x: e.screenX, y: e.screenY };
  }
});

window.addEventListener('mouseup', () => {
  if (dragStart && !moved) {
    // 点击（未拖动）= 摸头：叫声 + 开心跳一下
    playCry();
    petEl.classList.add('petted');
    setTimeout(() => petEl.classList.remove('petted'), 600);
  }
  dragStart = null;
});

window.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  window.petAPI.showMenu();
});

// ---------- 主进程事件 ----------

window.petAPI.onState(render);

window.petAPI.onBehavior((name) => {
  currentBehavior = name;
  // 行走时开启正面/背面交替的转身循环，其他行为停止
  if (name === 'walk' && animIdle) {
    startWalkCycle();
  } else {
    stopWalkCycle();
  }
  petEl.classList.toggle('walking', name === 'walk' || name === 'climb');
  petEl.classList.toggle('climbing', name === 'climb');
  petEl.classList.toggle('hanging', name === 'hang');
  petEl.classList.toggle('casting', name === 'skill'); // 施法时蓄力摇晃
  applySprite();
});

window.petAPI.onWalking((walking) => {
  petEl.classList.toggle('walking', walking);
});

window.petAPI.onFacing((dir) => {
  const wasLeft = petEl.classList.contains('facing-left');
  const toLeft = dir === 'left';
  petEl.classList.toggle('facing-left', toLeft);
  // 转身动画：方向真的改变时，短暂展示背面 GIF 再转回正面
  if (wasLeft !== toLeft && animIdle && !switching) {
    const base = stageBases[0];
    turning = true;
    setSpriteSrc(backSpriteFile(base));
    clearTimeout(turnTimer);
    turnTimer = setTimeout(() => {
      turning = false;
      applySprite();
    }, 350);
  }
});

window.petAPI.onLanded(() => {
  // 落地压扁回弹
  petEl.classList.add('land');
  setTimeout(() => petEl.classList.remove('land'), 350);
});

// 施法演出：只显示技能特效本身（无背景、无头顶文字）
const skillFxEl = document.getElementById('skill-fx');
let skillFxTimer = null;
window.petAPI.onSkill((skill) => {
  skillFxEl.className = skill.id; // class 即特效名（属性名，如 ghost/fire）
  clearTimeout(skillFxTimer);
  skillFxTimer = setTimeout(() => skillFxEl.classList.add('hidden'), 2800);
  skillFxEl.classList.remove('hidden');
});

// 初始状态
window.petAPI.getState().then(render);
