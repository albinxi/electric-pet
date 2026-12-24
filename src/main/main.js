'use strict';

/** main.js — 主进程：透明置顶宠物窗、托盘、右键菜单、桌面漫游 */

const path = require('path');
const {
  app,
  BrowserWindow,
  Tray,
  ipcMain,
  screen,
  nativeImage,
} = require('electron');

// 打包后 productName 是 Electric.Pet，存档目录仍用 electric-pet
app.setName('electric-pet');
if (process.platform === 'win32') app.setAppUserModelId('com.albinxi.electric-pet');

const pet = require('./pet-state');
const { loadState, saveState } = require('./store');

let winSize = pet.WIN_SIZE_BASE; // 当前窗口边长（随宠物体型变化，切换宠物时 resize）
const ROAM_STEP_PX = 4;
const ROAM_FRAME_MS = 40;

let state;
let petWin = null;
let menuWin = null;

let tray = null;
let roamTimer = null;
let roaming = process.env.PET_ROAM !== '0'; // PET_ROAM=0 可关闭漫游（便于测试/调试）

// ---------- 窗口 ----------

function createPetWindow() {
  const { width, height } = screen.getPrimaryDisplay().workAreaSize;
  winSize = pet.snapshot(state).winSize; // 启动时按当前宠物定窗口尺寸
  petWin = new BrowserWindow({
    width: winSize,
    height: winSize,
    x: Math.round(width / 2 - winSize / 2),
    y: Math.round(height - winSize - 40),
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    icon: path.join(__dirname, '..', '..', 'assets', 'icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  petWin.setAlwaysOnTop(true, 'screen-saver');
  petWin.loadFile(path.join(__dirname, '..', 'renderer', 'pet', 'index.html'));
  petWin.on('closed', () => {
    petWin = null;
  });
}

// ---------- 图鉴风格菜单窗口 ----------

const MENU_PANEL_W = 224; // 主面板宽
const FLYOUT_W = 320; // 侧弹子菜单宽（显示「中文 / 英文」需加宽，须与 menu.css #flyout 一致）
const MENU_WIN_W = MENU_PANEL_W + 8 + FLYOUT_W; // 窗口总宽（透明底，两面板并排）
const MENU_WIN_H = 430;

let menuSide = 'right'; // 菜单在宠物哪一侧（决定子菜单飞出方向）

function closeMenu() {
  if (menuWin) menuWin.close();
}

function openMenu() {
  if (menuWin) {
    closeMenu(); // 再点一次 = 收起
    return;
  }
  menuWin = new BrowserWindow({
    width: MENU_WIN_W,
    height: MENU_WIN_H,
    transparent: true,
    frame: false,
    alwaysOnTop: true,
    resizable: false,
    skipTaskbar: true,
    hasShadow: false,
    webPreferences: {
      preload: path.join(__dirname, '..', 'preload', 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });
  // 优先贴在宠物右侧（子菜单继续向右飞）；放不下则整体放左侧（子菜单向左飞）
  if (petWin) {
    const b = petWin.getBounds();
    const area = screen.getDisplayMatching(b).workArea;
    let x = b.x + b.width + 6;
    menuSide = 'right';
    if (x + MENU_WIN_W > area.x + area.width) {
      x = b.x - MENU_WIN_W - 6;
      menuSide = 'left';
    }
    x = Math.max(area.x, Math.min(area.x + area.width - MENU_WIN_W, x));
    const y = Math.max(area.y, Math.min(area.y + area.height - MENU_WIN_H, b.y + b.height - MENU_WIN_H));
    menuWin.setPosition(Math.round(x), Math.round(y));
  }
  menuWin.loadFile(path.join(__dirname, '..', 'renderer', 'menu', 'index.html'));
  menuWin.on('closed', () => {
    menuWin = null;
  });
  menuWin.on('blur', () => {
    if (menuWin && !menuWin.webContents.isDevToolsOpened()) closeMenu();
  });
}

/** 菜单数据：快照 + 按系别分组的宠物列表 + 漫游开关 */
function menuData() {
  const snap = pet.snapshot(state);
  const byType = new Map();
  // 双属性：一只可进多个系别组（如波波同时进「一般」和「飞行」）
  for (const [id, ch] of Object.entries(pet.CHARACTERS)) {
    if (ch.type === '特别') continue; // 特别嘉宾不进系别分组
    for (const t of ch.types || [ch.type]) {
      if (!byType.has(t)) byType.set(t, []);
      byType.get(t).push({ id, name: ch.name });
    }
  }
  const types = [
    ...pet.TYPE_ORDER.filter((t) => byType.has(t)),
    ...[...byType.keys()].filter((t) => !pet.TYPE_ORDER.includes(t)),
  ];
  return {
    snap,
    groups: types.map((t) => ({ type: t, chars: byType.get(t) })),
    roaming,
    side: menuSide, // 子菜单飞出方向：菜单在宠物右侧则向右飞，反之向左
    ballStyles: pet.BALL_STYLES,
  };
}

function handleMenuAction(cmd) {
  switch (cmd.kind) {
    case 'switch':
      switchCharacter(cmd.id);
      break;
    case 'shiny':
      toggleShiny();
      break;
    case 'ballStyle':
      setBallStyle(cmd.style);
      break;
    case 'roam':
      roaming = !roaming;
      break;
    case 'quit':
      app.quit();
      return;
  }
  closeMenu();
}

// ---------- 托盘与菜单 ----------

// 托盘图标：水墨小狐（assets/sprites/tray.png，由 tools/make-tray.js 生成）
function trayIcon() {
  const iconPath = path.join(__dirname, '..', '..', 'assets', 'sprites', 'tray.png');
  const img = nativeImage.createFromPath(iconPath);
  return img.isEmpty() ? nativeImage.createEmpty() : img;
}

function createTray() {
  tray = new Tray(trayIcon());
  tray.setToolTip('Electric.Pet 耿鬼');
  tray.on('click', () => {
    if (petWin) petWin.show();
  });
}

// ---------- 行为引擎（Shimeji 式自主行为） ----------
// 行为：待机/坐下/散步/爬屏幕边缘/顶部悬挂/掉落/打盹
// 随机挑选 + 冷却，参考 Shimeji-ee 与 WildxHV/desktop-pet 的设计

// 以安静为主：大部分时候待着/坐着，偶尔散步，偶尔亮一下成名招式
const BEHAVIOR_WEIGHTS = [
  ['idle', 40],
  ['sit', 30],
  ['walk', 12],
  ['skill', 6], // 成名招式演出（频率压低，不吵）
  // 不再自动打盹（养成/休息功能已移除）
];

function currentSkills() {
  return pet.characterOf(state).skills;
}

const engine = {
  behavior: 'idle',
  until: 0, // 当前行为结束时间戳
  targetX: null,
  lastBehavior: null,
  dragUntil: 0, // 拖拽中及拖拽后短暂时间暂停引擎
  fallVy: 0,
};

function pickBehavior() {
  // 不与上一个行为重复；当前宠物没有技能时不触发施法
  const noSkills = currentSkills().length === 0;
  const pool = BEHAVIOR_WEIGHTS.filter(
    ([b]) => b !== engine.lastBehavior && !(noSkills && b === 'skill')
  );
  const total = pool.reduce((s, [, w]) => s + w, 0);
  let roll = Math.random() * total;
  for (const [b, w] of pool) {
    roll -= w;
    if (roll <= 0) return b;
  }
  return 'idle';
}

function rand(min, max) {
  return min + Math.random() * (max - min);
}

function setBehavior(name, durationMs = 0) {
  if (process.env.PET_DEBUG) {
    require('fs').appendFileSync(
      require('path').join(app.getPath('userData'), 'behavior.log'),
      `${new Date().toISOString()} ${engine.behavior} -> ${name}\n`
    );
  }
  engine.lastBehavior = engine.behavior;
  engine.behavior = name;
  engine.until = durationMs ? Date.now() + durationMs : 0;
  engine.targetX = null;
  engine.fallVy = 0;
  if (petWin) {
    petWin.webContents.send('pet:behavior', name);
    petWin.webContents.send('pet:walking', name === 'walk' || name === 'climb');
    if (name === 'skill') {
      const skills = currentSkills();
      if (skills.length > 0) {
        const skill = skills[Math.floor(Math.random() * skills.length)];
        petWin.webContents.send('pet:skill', skill);
      }
    }
  }
}

function floorY(area) {
  return area.y + area.height - winSize;
}

function engineStep() {
  if (!petWin) return;

  const bounds = petWin.getBounds();
  const area = screen.getDisplayMatching(bounds).workArea;
  const now = Date.now();

  // 钳制在可用工作区内（防止被任务栏/屏幕边缘裁掉）
  const clampedX = Math.max(area.x, Math.min(area.x + area.width - winSize, bounds.x));
  const clampedY = Math.max(area.y, Math.min(floorY(area), bounds.y));
  if (clampedX !== bounds.x || clampedY !== bounds.y) {
    petWin.setPosition(Math.round(clampedX), Math.round(clampedY));
    bounds.x = clampedX;
    bounds.y = clampedY;
  }

  if (!roaming) return; // 暂停漫游时不自主行动
  if (now < engine.dragUntil) return; // 拖拽中

  switch (engine.behavior) {
    case 'idle':
    case 'sit':
    case 'skill': // 原地施法，到时结束
      if (now >= engine.until) setBehavior(pickBehavior(), 0);
      break;

    case 'walk': {
      if (engine.targetX === null) {
        const dx = Math.round(rand(-300, 300)); // 短距离散步
        engine.targetX = Math.max(
          area.x,
          Math.min(area.x + area.width - winSize, bounds.x + dx)
        );
        petWin.webContents.send('pet:facing', engine.targetX >= bounds.x ? 'right' : 'left');
      }
      const diff = engine.targetX - bounds.x;
      if (Math.abs(diff) <= ROAM_STEP_PX) {
        petWin.setPosition(Math.round(engine.targetX), floorY(area));
        setBehavior(pickBehavior(), 0);
      } else {
        petWin.setPosition(
          Math.round(bounds.x + Math.sign(diff) * ROAM_STEP_PX),
          floorY(area)
        );
      }
      break;
    }

    case 'climb': {
      // 先走到最近的垂直边缘，再向上爬
      const leftDist = Math.abs(bounds.x - area.x);
      const rightDist = Math.abs(bounds.x + winSize - (area.x + area.width));
      const edgeX = leftDist <= rightDist ? area.x : area.x + area.width - winSize;
      if (Math.abs(bounds.x - edgeX) > ROAM_STEP_PX) {
        petWin.webContents.send('pet:facing', edgeX > bounds.x ? 'right' : 'left');
        petWin.setPosition(
          Math.round(bounds.x + Math.sign(edgeX - bounds.x) * ROAM_STEP_PX),
          bounds.y
        );
      } else if (bounds.y > area.y) {
        petWin.setPosition(edgeX, Math.round(bounds.y - 3)); // 向上爬
      } else {
        setBehavior('hang', rand(2000, 6000)); // 到顶，悬挂一会儿
      }
      break;
    }

    case 'hang':
      if (now >= engine.until) setBehavior('fall', 0);
      break;

    case 'fall': {
      engine.fallVy = Math.min(engine.fallVy + 1.2, 18); // 重力加速
      const nextY = bounds.y + engine.fallVy;
      if (nextY >= floorY(area)) {
        petWin.setPosition(bounds.x, floorY(area));
        petWin.webContents.send('pet:landed');
        setBehavior(pickBehavior(), 0);
      } else {
        petWin.setPosition(bounds.x, Math.round(nextY));
      }
      break;
    }

    default:
      setBehavior('idle', 1000);
  }

  // 静止类行为到时后由上面分支触发切换；这里处理刚切换后的时长设置
  if (['idle', 'sit', 'skill'].includes(engine.behavior) && engine.until === 0) {
    const durations = { idle: [3000, 8000], sit: [5000, 12000], skill: [3000, 4500] };
    const [min, max] = durations[engine.behavior];
    engine.until = now + rand(min, max);
  }
}

function startRoam() {
  setBehavior('idle', 2000);
  roamTimer = setInterval(engineStep, ROAM_FRAME_MS);
}

// ---------- 状态广播 ----------

function broadcast() {
  const snap = pet.snapshot(state);
  if (petWin) petWin.webContents.send('pet:state', snap);
  if (tray) tray.setToolTip(`Electric.Pet ${snap.characterName}`);
}

/** 切换宠物：换形态名/sprite/技能表 + 按体型调整窗口尺寸 */
function switchCharacter(id) {
  if (!pet.CHARACTERS[id] || state.character === id) return;
  state.character = id;
  saveState(state);
  resizeForCurrentCharacter();
  broadcast(); // 快照带 bases，渲染层收到后重建 sprite 映射
}

/** 窗口尺寸随宠物变化：保持底边中心不动（收回/扔球演出掩盖跳变） */
function resizeForCurrentCharacter() {
  if (!petWin) return;
  const next = pet.snapshot(state).winSize;
  if (next === winSize) return;
  const b = petWin.getBounds();
  const area = screen.getDisplayMatching(b).workArea;
  const x = Math.round(Math.max(area.x, Math.min(area.x + area.width - next, b.x + b.width / 2 - next / 2)));
  const y = Math.round(Math.max(area.y, Math.min(area.y + area.height - next, b.y + b.height - next)));
  winSize = next;
  petWin.setBounds({ x, y, width: next, height: next });
}

/** 异色开关：原色 / 异色 GIF 切换 */
function toggleShiny() {
  state.shiny = !state.shiny;
  saveState(state);
  broadcast();
}

/** 精灵球样式（pet.BALL_STYLES 之一） */
function setBallStyle(style) {
  if (!pet.isBallStyle(style) || state.ballStyle === style) return;
  state.ballStyle = style;
  saveState(state);
  broadcast();
}

// ---------- IPC ----------

function registerIpc() {
  ipcMain.handle('pet:getState', () => pet.snapshot(state));
  ipcMain.handle('pet:showMenu', openMenu);
  ipcMain.handle('pet:getMenu', menuData);
  ipcMain.handle('pet:menuAction', (_e, cmd) => handleMenuAction(cmd));
  ipcMain.handle('pet:closeMenu', closeMenu);

  ipcMain.handle('pet:dragBy', (_e, { dx, dy }) => {
    if (!petWin) return;
    engine.dragUntil = Date.now() + 800; // 拖拽时暂停自主行为
    if (engine.behavior !== 'idle') setBehavior('idle', 1500);
    const b = petWin.getBounds();
    petWin.setPosition(Math.round(b.x + dx), Math.round(b.y + dy));
  });
}

// ---------- 生命周期 ----------

const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (petWin) {
      if (petWin.isMinimized()) petWin.restore();
      petWin.show();
      petWin.focus();
    }
  });
}

app.whenReady().then(() => {
  if (!gotLock) return;
  state = loadState();
  saveState(state);

  createPetWindow();
  createTray();
  registerIpc();
  startRoam();

  // 兜底定期存档
  setInterval(() => saveState(state), 10 * 1000);

  broadcast();
});

app.on('before-quit', () => {
  if (state) saveState(state);
  if (roamTimer) clearInterval(roamTimer);
});

app.on('window-all-closed', () => {
  // 桌宠常驻托盘，不因关窗退出
});
