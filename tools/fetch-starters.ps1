# fetch-starters.ps1 — 下载九个世代御三家的五代动态 GIF（正面/异色/背面）
# 目录结构同 fetch-sprites.ps1：assets/sprites/<name>/<name>-anim|shiny|back.gif

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$spritesRoot = Join-Path $PSScriptRoot '..\assets\sprites'
$cdn = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated'

# 御三家：小精灵名 → 全国图鉴编号（已有的 charmander/piplup/litten 会自动跳过）
$dex = [ordered]@{
  bulbasaur = 1; charmander = 4; squirtle = 7          # 一代
  chikorita = 152; cyndaquil = 155; totodile = 158     # 二代
  treecko = 252; torchic = 255; mudkip = 258           # 三代
  turtwig = 387; chimchar = 390; piplup = 393          # 四代
  snivy = 495; tepig = 498; oshawott = 501             # 五代
  chespin = 650; fennekin = 653; froakie = 656         # 六代
  rowlet = 722; litten = 725; popplio = 728            # 七代
  grookey = 810; scorbunny = 813; sobble = 816         # 八代
  sprigatito = 906; fuecoco = 909; quaxly = 912        # 九代
}

$client = [System.Net.Http.HttpClient]::new()
$client.DefaultRequestHeaders.UserAgent.ParseAdd('ElectricPet/1.0')
$missing = @()

foreach ($name in $dex.Keys) {
  $id = $dex[$name]
  $dir = Join-Path $spritesRoot $name
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $targets = @(
    @{ File = "$name-anim.gif";  Url = "$cdn/$id.gif" },
    @{ File = "$name-shiny.gif"; Url = "$cdn/shiny/$id.gif" },
    @{ File = "$name-back.gif";  Url = "$cdn/back/$id.gif" }
  )
  foreach ($t in $targets) {
    $dst = Join-Path $dir $t.File
    if (Test-Path $dst) { continue }
    try {
      $bytes = $client.GetByteArrayAsync($t.Url).Result
      [IO.File]::WriteAllBytes($dst, $bytes)
      Write-Host "fetch $($t.File)"
    } catch { $missing += "$name/$($t.File)"; Write-Warning "404 $($t.File) ($id)" }
  }
}

$client.Dispose()
if ($missing.Count) { Write-Host "`nMISSING: $($missing -join ', ')" } else { Write-Host "`nAll starter sprites fetched." }
