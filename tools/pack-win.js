'use strict';

/**
 * pack-win.js — 用 D:\git\dev-tools 里的 electron-builder 打 Windows 安装包。
 * Electric.Pet 自己不安装 electron-builder。
 *
 * Env:
 *   DEV_TOOLS  默认 <repo>/../dev-tools
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const DEV_TOOLS = path.resolve(process.env.DEV_TOOLS || path.join(PROJECT_ROOT, '..', 'dev-tools'));
const BUILDER_CLI = path.join(DEV_TOOLS, 'packager', 'node_modules', 'electron-builder', 'cli.js');
const ICON = path.join(PROJECT_ROOT, 'assets', 'icon.ico');

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!fs.existsSync(BUILDER_CLI)) {
  fail(`找不到 electron-builder：${BUILDER_CLI}\n请先在 D:\\git\\dev-tools\\packager 执行 npm install`);
}
if (!fs.existsSync(ICON)) {
  fail(`找不到 ${ICON}，请先运行 node tools/make-icon.js`);
}

const env = {
  ...process.env,
  CSC_IDENTITY_AUTO_DISCOVERY: 'false',
  ELECTRON_BUILDER_BINARIES_MIRROR:
    process.env.ELECTRON_BUILDER_BINARIES_MIRROR ||
    'https://registry.npmmirror.com/-/binary/electron-builder-binaries/',
};

const result = spawnSync(
  process.execPath,
  [BUILDER_CLI, '--win', 'nsis', '--x64', '--projectDir', PROJECT_ROOT, '--config.electronDist=node_modules/electron/dist'],
  { cwd: PROJECT_ROOT, env, stdio: 'inherit' },
);

if (result.status) process.exit(result.status);

const OUT_DIR = path.resolve(PROJECT_ROOT, '..', 'dev-tools', 'electric-pet-dist');
const distDir = path.join(PROJECT_ROOT, 'dist');
const setups = fs.existsSync(OUT_DIR)
  ? fs.readdirSync(OUT_DIR).filter((name) => /^Electric\.Pet-Setup-.*\.exe$/i.test(name))
  : [];
if (setups.length) {
  fs.mkdirSync(distDir, { recursive: true });
  for (const name of setups) {
    fs.copyFileSync(path.join(OUT_DIR, name), path.join(distDir, name));
    console.log(`installer copied to ${path.join(distDir, name)}`);
  }
}

process.exit(0);
