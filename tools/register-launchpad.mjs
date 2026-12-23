/**
 * Register Electric.Pet on the local Launchpad (APP.PANEL).
 *
 * Clicking the tile starts Electron in this repo, same as `npm start`.
 *
 * Env:
 *   LAUNCHPAD_ROOT   default <repo>/../APP.PANEL
 */
import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const PROJECT_ROOT = path.resolve(__dirname, '..')
const LAUNCHPAD_ROOT = path.resolve(process.env.LAUNCHPAD_ROOT ?? path.join(PROJECT_ROOT, '..', 'APP.PANEL'))
const APPS_FILE = path.join(LAUNCHPAD_ROOT, 'public', 'apps', 'apps.json')
const ICON_SRC = path.join(PROJECT_ROOT, 'assets', 'icon.png')
const ICON_DEST = path.join(LAUNCHPAD_ROOT, 'public', 'icons', 'electric-pet.png')
const SYNC = path.join(LAUNCHPAD_ROOT, 'scripts', 'deploy-iis.mjs')
const GIF = path.join(PROJECT_ROOT, 'assets', 'sprites', 'gengar-anim.gif')

const APP_ID = 'electric-pet'

function run(cmd, args, opts = {}) {
  return spawnSync(cmd, args, { encoding: 'utf8', windowsHide: true, ...opts })
}

async function ensureIcon() {
  const ps = `
Add-Type -AssemblyName System.Drawing
$img = [System.Drawing.Image]::FromFile(${JSON.stringify(GIF)})
$bmp = New-Object System.Drawing.Bitmap 256, 256
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.Clear([System.Drawing.Color]::Transparent)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::NearestNeighbor
$g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::Half
$scale = [Math]::Min(256.0 / $img.Width, 256.0 / $img.Height)
$dw = [int]($img.Width * $scale)
$dh = [int]($img.Height * $scale)
$g.DrawImage($img, [int]((256 - $dw) / 2), [int]((256 - $dh) / 2), $dw, $dh)
$bmp.Save(${JSON.stringify(ICON_SRC)}, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose(); $img.Dispose()
`
  const result = run('powershell.exe', ['-NoProfile', '-Command', ps])
  if ((result.status ?? 1) !== 0 || !existsSync(ICON_SRC)) {
    throw new Error(`icon failed: ${(result.stderr || result.stdout || '').trim()}`)
  }
}

export async function registerLaunchpad() {
  if (!existsSync(APPS_FILE)) {
    throw new Error(`missing ${APPS_FILE}`)
  }

  await ensureIcon()

  const raw = await fs.readFile(APPS_FILE, 'utf8')
  const manifest = JSON.parse(raw)
  if (!manifest || !Array.isArray(manifest.apps)) {
    throw new Error(`invalid Launchpad manifest: ${APPS_FILE}`)
  }

  const now = new Date().toISOString()
  const existing = manifest.apps.find((app) => app.id === APP_ID)
  const entry = {
    id: APP_ID,
    label: 'Electric.Pet',
    url: 'desktop:electric-pet',
    icon: '/icons/electric-pet.png',
    color: '#705898',
    iconBg: '#ffffff',
    iconPad: 8,
    service: 'electricpet',
    createdAt: existing?.createdAt ?? now,
    updatedAt: now,
  }

  if (existing) {
    manifest.apps = manifest.apps.map((app) => (app.id === APP_ID ? { ...existing, ...entry } : app))
  } else {
    const after = manifest.apps.findIndex((app) => app.id === 'pokemon')
    if (after >= 0) manifest.apps.splice(after + 1, 0, entry)
    else manifest.apps.push(entry)
  }

  manifest.updatedAt = now
  await fs.writeFile(APPS_FILE, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8')
  console.log(`[launchpad] tile ${APP_ID} -> desktop start`)

  await fs.mkdir(path.dirname(ICON_DEST), { recursive: true })
  await fs.copyFile(ICON_SRC, ICON_DEST)
  console.log(`[launchpad] icon -> ${ICON_DEST}`)

  if (!existsSync(SYNC)) {
    console.warn(`[launchpad] apps.json written; IIS sync skipped (missing ${SYNC})`)
    return
  }

  const synced = run(process.execPath, [SYNC, '--apps'], { cwd: LAUNCHPAD_ROOT, stdio: 'inherit' })
  if ((synced.status ?? 1) !== 0) {
    throw new Error('Launchpad IIS sync failed')
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  registerLaunchpad().catch((err) => {
    console.error(`[launchpad] ${err.message}`)
    process.exit(1)
  })
}
