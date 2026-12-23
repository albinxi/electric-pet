# fetch-gen2-batch.ps1 — 第二批新宠：官方五代动态 GIF + Showdown 战斗待机 GIF + 叫声
# 官方：assets/sprites/<name>/<name>-anim|shiny|back|back-shiny.gif
# SD：  assets/sprites/<name>-sd/<name>-sd-anim|shiny|back|back-shiny.gif
# 叫声：assets/cries/<name>.mp3
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Join-Path $PSScriptRoot '..'
$spritesRoot = Join-Path $root 'assets\sprites'
$criesRoot = Join-Path $root 'assets\cries'
New-Item -ItemType Directory -Force -Path $criesRoot | Out-Null

$bw = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated'
$sd = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/showdown'
$cry = 'https://play.pokemonshowdown.com/audio/cries'

# 小精灵名 → 全国图鉴编号
$dex = [ordered]@{
  meowth = 52; gyarados = 130; lapras = 131
  dratini = 147; dragonair = 148; dragonite = 149      # 快龙进化组
  bagon = 371; shelgon = 372; salamence = 373          # 暴飞龙进化组
  hitmonlee = 106; hitmonchan = 107                    # 沙瓦朗 / 快拳郎
}

$client = [System.Net.Http.HttpClient]::new()
$client.DefaultRequestHeaders.UserAgent.ParseAdd('ElectricPet/1.0')
$missing = @()

function Fetch($url, $dst) {
  if (Test-Path $dst) { return }
  try {
    $bytes = $client.GetByteArrayAsync($url).Result
    [IO.File]::WriteAllBytes($dst, $bytes)
    Write-Host "fetch $(Split-Path $dst -Leaf)"
  } catch { $script:missing += $dst; Write-Warning "404 $url" }
}

foreach ($name in $dex.Keys) {
  $id = $dex[$name]

  # 官方五代
  $dir = Join-Path $spritesRoot $name
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  Fetch "$bw/$id.gif"              (Join-Path $dir "$name-anim.gif")
  Fetch "$bw/shiny/$id.gif"        (Join-Path $dir "$name-shiny.gif")
  Fetch "$bw/back/$id.gif"         (Join-Path $dir "$name-back.gif")
  Fetch "$bw/back/shiny/$id.gif"   (Join-Path $dir "$name-back-shiny.gif")

  # Showdown
  $sdir = Join-Path $spritesRoot "$name-sd"
  New-Item -ItemType Directory -Force -Path $sdir | Out-Null
  Fetch "$sd/$id.gif"              (Join-Path $sdir "$name-sd-anim.gif")
  Fetch "$sd/shiny/$id.gif"        (Join-Path $sdir "$name-sd-shiny.gif")
  Fetch "$sd/back/$id.gif"         (Join-Path $sdir "$name-sd-back.gif")
  Fetch "$sd/back/shiny/$id.gif"   (Join-Path $sdir "$name-sd-back-shiny.gif")

  # 叫声
  Fetch "$cry/$name.mp3" (Join-Path $criesRoot "$name.mp3")
}

$client.Dispose()
if ($missing.Count) { Write-Host "`nMISSING:"; $missing | ForEach-Object { Write-Host "  $_" } }
else { Write-Host "`nAll sprites + cries fetched." }
