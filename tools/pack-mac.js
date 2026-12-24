'use strict';

/**
 * pack-mac.js — 在 Windows 上组装 Mac 可安装的 Electric.Pet.app。
 * electron-builder 禁止在非 macOS 上打 Mac 包，所以这里自己下载 Darwin Electron、
 * 写入 asar，并打成带 Unix 权限和符号链接的 tar.gz。
 *
 * Env:
 *   DEV_TOOLS  默认 <repo>/../dev-tools
 */

const { spawnSync } = require('child_process');
const fs = require('fs');
const fsp = require('fs/promises');
const path = require('path');
const { pipeline } = require('stream/promises');
const { Jimp, ResizeStrategy } = require('jimp');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const DEV_TOOLS = path.resolve(process.env.DEV_TOOLS || path.join(PROJECT_ROOT, '..', 'dev-tools'));
const PACKAGER_MODULES = path.join(DEV_TOOLS, 'packager', 'node_modules');
const OUT_DIR = path.join(DEV_TOOLS, 'electric-pet-dist');
const CACHE_DIR = path.join(OUT_DIR, 'mac-cache');
const ELECTRON_VERSION = '33.4.11';
const ARCHES = ['arm64', 'x64'];
const MIRROR = process.env.ELECTRON_MIRROR || 'https://cdn.npmmirror.com/binaries/electron/';

function fail(message) {
  console.error(message);
  process.exit(1);
}

function loadPackagerModule(name) {
  const resolved = path.join(PACKAGER_MODULES, name);
  if (!fs.existsSync(resolved)) fail(`找不到打包依赖 ${name}：${resolved}`);
  return require(resolved);
}

async function download(url, dest) {
  if (fs.existsSync(dest) && fs.statSync(dest).size > 0) {
    console.log(`cache hit ${path.basename(dest)}`);
    return;
  }
  console.log(`download ${url}`);
  const tmp = `${dest}.part`;
  const result = spawnSync('curl.exe', ['-L', '--fail', '--retry', '3', '-o', tmp, url], { stdio: 'inherit' });
  if (result.status) fail(`下载失败：${url}`);
  await fsp.rename(tmp, dest);
}

async function extractElectronZip(zipPath, destDir) {
  const unzipper = loadPackagerModule('unzipper');
  await fsp.rm(destDir, { recursive: true, force: true });
  await fsp.mkdir(destDir, { recursive: true });
  const zip = await unzipper.Open.file(zipPath);
  const modes = new Map();
  for (const entry of zip.files) {
    const mode = (entry.externalFileAttributes >>> 16) & 0xffff;
    if (mode) modes.set(entry.path.replace(/\\/g, '/'), mode);
  }

  const readStream = fs.createReadStream(zipPath);
  try {
    const entries = readStream.pipe(unzipper.Parse({ forceStream: true }));
    for await (const entry of entries) {
      const rel = entry.path.replace(/\\/g, '/');
      const destPath = path.resolve(destDir, rel);
      if (!destPath.startsWith(path.resolve(destDir) + path.sep) && destPath !== path.resolve(destDir)) {
        throw new Error(`非法压缩路径：${rel}`);
      }
      const mode = modes.get(rel) || 0;
      const isSymlink = (mode & 0o170000) === 0o120000;
      if (isSymlink) {
        const target = (await entry.buffer()).toString();
        await fsp.mkdir(path.dirname(destPath), { recursive: true });
        await fsp.symlink(target.replace(/\\/g, '/'), destPath);
      } else if (entry.type === 'Directory' || rel.endsWith('/')) {
        await fsp.mkdir(destPath, { recursive: true });
        entry.autodrain();
      } else {
        await fsp.mkdir(path.dirname(destPath), { recursive: true });
        await pipeline(entry, fs.createWriteStream(destPath));
      }
    }
  } finally {
    readStream.destroy();
  }
  return modes;
}

function remapModes(modes, fromPrefix, toPrefix) {
  const next = new Map();
  for (const [key, mode] of modes) {
    if (key === fromPrefix || key.startsWith(`${fromPrefix}/`)) {
      next.set(toPrefix + key.slice(fromPrefix.length), mode);
    } else {
      next.set(key, mode);
    }
  }
  return next;
}

async function copyDir(src, dest) {
  await fsp.mkdir(dest, { recursive: true });
  await fsp.cp(src, dest, { recursive: true, dereference: false });
}

function productionPackageDirs() {
  const rootModules = path.join(PROJECT_ROOT, 'node_modules');
  const found = new Set();

  function resolvePkg(name, fromDir) {
    let dir = fromDir;
    while (true) {
      const candidate = path.join(dir, 'node_modules', name);
      if (fs.existsSync(path.join(candidate, 'package.json'))) return candidate;
      const parent = path.dirname(dir);
      if (parent === dir) break;
      dir = parent;
    }
    const fallback = path.join(rootModules, name);
    if (fs.existsSync(path.join(fallback, 'package.json'))) return fallback;
    throw new Error(`缺少生产依赖 ${name}`);
  }

  function walk(name, fromDir) {
    const dir = resolvePkg(name, fromDir);
    if (found.has(dir)) return;
    found.add(dir);
    const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'));
    for (const dep of Object.keys(pkg.dependencies || {})) walk(dep, dir);
  }

  const rootPkg = JSON.parse(fs.readFileSync(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  for (const dep of Object.keys(rootPkg.dependencies || {})) walk(dep, PROJECT_ROOT);
  return [...found];
}

async function buildAsar(resourcesDir) {
  const asar = loadPackagerModule('@electron/asar');
  const stage = path.join(OUT_DIR, 'mac-stage');
  await fsp.rm(stage, { recursive: true, force: true });
  await fsp.mkdir(stage, { recursive: true });
  await copyDir(path.join(PROJECT_ROOT, 'src'), path.join(stage, 'src'));

  const pkg = JSON.parse(await fsp.readFile(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  await fsp.writeFile(
    path.join(stage, 'package.json'),
    JSON.stringify(
      {
        name: pkg.name,
        version: pkg.version,
        description: pkg.description,
        author: pkg.author,
        main: pkg.main,
        license: pkg.license,
        dependencies: pkg.dependencies,
      },
      null,
      2,
    ),
  );

  for (const abs of productionPackageDirs()) {
    const rel = path.relative(path.join(PROJECT_ROOT, 'node_modules'), abs);
    if (!rel || rel.startsWith('..')) continue;
    await copyDir(abs, path.join(stage, 'node_modules', rel));
  }

  const asarPath = path.join(resourcesDir, 'app.asar');
  await asar.createPackage(stage, asarPath);
  if (!fs.existsSync(asarPath) || fs.statSync(asarPath).size === 0) {
    throw new Error(`asar 生成失败：${asarPath}`);
  }

  const unpackedAssets = path.join(resourcesDir, 'app.asar.unpacked', 'assets');
  await fsp.rm(path.join(resourcesDir, 'app.asar.unpacked'), { recursive: true, force: true });
  await copyDir(path.join(PROJECT_ROOT, 'assets'), unpackedAssets);
  await fsp.rm(path.join(unpackedAssets, 'art'), { recursive: true, force: true });
  await fsp.rm(path.join(resourcesDir, 'default_app.asar'), { force: true });
}

async function renderIconPng(size) {
  const src = path.join(PROJECT_ROOT, 'assets', 'sprites', 'whimsicott', 'whimsicott-shiny.gif');
  const frame = await Jimp.read(src);
  let minX = frame.width;
  let minY = frame.height;
  let maxX = -1;
  let maxY = -1;
  frame.scan(0, 0, frame.width, frame.height, function scan(x, y, idx) {
    if (this.bitmap.data[idx + 3] > 16) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  });
  const sprite = frame.clone().crop({ x: minX, y: minY, w: maxX - minX + 1, h: maxY - minY + 1 });
  const canvas = new Jimp({ width: size, height: size, color: 0x00000000 });
  const pad = size <= 32 ? 0.04 : 0.1;
  const inner = Math.max(1, Math.round(size * (1 - pad * 2)));
  const scale = Math.min(inner / sprite.width, inner / sprite.height);
  const w = Math.max(1, Math.round(sprite.width * scale));
  const h = Math.max(1, Math.round(sprite.height * scale));
  const fitted = sprite.clone().resize({ w, h, mode: ResizeStrategy.NEAREST_NEIGHBOR });
  canvas.blit({ src: fitted, x: Math.round((size - w) / 2), y: Math.round((size - h) / 2) });
  return canvas.getBuffer('image/png');
}

function icnsEntry(type, png) {
  const buf = Buffer.alloc(8 + png.length);
  buf.write(type, 0, 4, 'ascii');
  buf.writeUInt32BE(buf.length, 4);
  png.copy(buf, 8);
  return buf;
}

async function writeIcns(dest) {
  const parts = [
    icnsEntry('icp4', await renderIconPng(16)),
    icnsEntry('icp5', await renderIconPng(32)),
    icnsEntry('ic07', await renderIconPng(128)),
    icnsEntry('ic08', await renderIconPng(256)),
    icnsEntry('ic09', await renderIconPng(512)),
    icnsEntry('ic10', await renderIconPng(1024)),
  ];
  const body = Buffer.concat(parts);
  const header = Buffer.alloc(8);
  header.write('icns', 0, 4, 'ascii');
  header.writeUInt32BE(8 + body.length, 4);
  await fsp.writeFile(dest, Buffer.concat([header, body]));
}

async function patchApp(appDir, version) {
  const plist = loadPackagerModule('plist');
  const contents = path.join(appDir, 'Contents');
  const macosDir = path.join(contents, 'MacOS');
  await fsp.rename(path.join(macosDir, 'Electron'), path.join(macosDir, 'Electric.Pet'));

  const infoPath = path.join(contents, 'Info.plist');
  const info = plist.parse(await fsp.readFile(infoPath, 'utf8'));
  info.CFBundleExecutable = 'Electric.Pet';
  info.CFBundleIdentifier = 'com.albinxi.electric-pet';
  info.CFBundleName = 'Electric.Pet';
  info.CFBundleDisplayName = 'Electric.Pet';
  info.CFBundleIconFile = 'icon.icns';
  info.CFBundleShortVersionString = version;
  info.CFBundleVersion = version;
  delete info.ElectronAsarIntegrity;
  await fsp.writeFile(infoPath, plist.build(info));

  await writeIcns(path.join(contents, 'Resources', 'icon.icns'));
  await fsp.rm(path.join(contents, 'Resources', 'electron.icns'), { force: true });
  await buildAsar(path.join(contents, 'Resources'));
}

async function writeTarGz(appDir, outFile, modes) {
  const tar = loadPackagerModule('tar');
  const cwd = path.dirname(appDir);
  const appName = path.basename(appDir);
  await fsp.rm(outFile, { force: true });
  await tar.create(
    {
      gzip: true,
      file: outFile,
      cwd,
      portable: false,
      follow: false,
      onWriteEntry(entry) {
        const rel = String(entry.path || '').replace(/\\/g, '/');
        const recorded = modes.get(rel) || 0;
        if (entry.linkpath) entry.linkpath = String(entry.linkpath).replace(/\\/g, '/');
        if (entry.type === 'SymbolicLink' || entry.type === 'Directory') {
          entry.stat.mode = 0o755;
        } else if ((recorded & 0o111) || rel.includes('/MacOS/') || /\.(dylib|so|node)$/i.test(rel)) {
          entry.stat.mode = 0o755;
        } else {
          entry.stat.mode = 0o644;
        }
      },
    },
    [appName],
  );
}

async function packArch(arch, version) {
  const zipName = `electron-v${ELECTRON_VERSION}-darwin-${arch}.zip`;
  const zipPath = path.join(CACHE_DIR, zipName);
  const base = MIRROR.endsWith('/') ? MIRROR : `${MIRROR}/`;
  await download(`${base}${ELECTRON_VERSION}/${zipName}`, zipPath);

  const workDir = path.join(OUT_DIR, `mac-${arch}`);
  await fsp.rm(workDir, { recursive: true, force: true });
  await fsp.mkdir(workDir, { recursive: true });
  let modes = await extractElectronZip(zipPath, workDir);

  const electronApp = path.join(workDir, 'Electron.app');
  const petApp = path.join(workDir, 'Electric.Pet.app');
  await fsp.rename(electronApp, petApp);
  modes = remapModes(modes, 'Electron.app', 'Electric.Pet.app');
  if (modes.has('Electric.Pet.app/Contents/MacOS/Electron')) {
    modes.set('Electric.Pet.app/Contents/MacOS/Electric.Pet', modes.get('Electric.Pet.app/Contents/MacOS/Electron'));
  }

  await patchApp(petApp, version);

  const artifact = path.join(OUT_DIR, `Electric.Pet-${version}-${arch}-mac.tar.gz`);
  await writeTarGz(petApp, artifact, modes);
  console.log(`mac package ${artifact}`);
  return artifact;
}

async function main() {
  if (!fs.existsSync(PACKAGER_MODULES)) {
    fail(`找不到 ${PACKAGER_MODULES}\n请先在 D:\\git\\dev-tools\\packager 执行 npm install`);
  }
  const pkg = JSON.parse(await fsp.readFile(path.join(PROJECT_ROOT, 'package.json'), 'utf8'));
  await fsp.mkdir(CACHE_DIR, { recursive: true });
  await fsp.mkdir(OUT_DIR, { recursive: true });

  const artifacts = [];
  for (const arch of ARCHES) {
    artifacts.push(await packArch(arch, pkg.version));
  }

  const distDir = path.join(PROJECT_ROOT, 'dist');
  await fsp.mkdir(distDir, { recursive: true });
  for (const artifact of artifacts) {
    const dest = path.join(distDir, path.basename(artifact));
    await fsp.copyFile(artifact, dest);
    console.log(`mac package copied to ${dest}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
