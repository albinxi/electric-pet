# fetch-sprites.ps1 — 重组素材目录并下载异色/背面动态 GIF
# 目录结构：assets/sprites/<name>/<name>-anim.gif（原色）、<name>-shiny.gif（异色）、<name>-back.gif（背面）
# 图源：PokéAPI sprites（jsdelivr 镜像，五代黑白动态 GIF）

$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$spritesRoot = Join-Path $PSScriptRoot '..\assets\sprites'
$cdn = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated'

# 小精灵名 → 全国图鉴编号
$dex = [ordered]@{
  gengar = 94; gastly = 92; charizard = 6; charmander = 4; butterfree = 12
  pikachu = 25; snorlax = 143; mew = 151; weezing = 110; mimikyu = 778
  eevee = 133; vaporeon = 134; jolteon = 135; flareon = 136; espeon = 196
  umbreon = 197; leafeon = 470; glaceon = 471; sylveon = 700
  togepi = 175; whimsicott = 547; plusle = 311; minun = 312; chimecho = 358
  jirachi = 385; pachirisu = 417; froslass = 478; piplup = 393; chandelure = 609
  aegislash = 681; litten = 725; tapukoko = 785; tapulele = 786; tapubulu = 787
  tapufini = 788; buzzwole = 794; kartana = 798; pheromosa = 795; magearna = 801
  sinistea = 854; polteageist = 855; sirfetchd = 865; dragapult = 887
}

$client = [System.Net.Http.HttpClient]::new()
$client.DefaultRequestHeaders.UserAgent.ParseAdd('ElectricPet/1.0')

$missing = @()

foreach ($name in $dex.Keys) {
  $id = $dex[$name]
  $dir = Join-Path $spritesRoot $name
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  # 原色：优先搬移已有文件，没有再下载
  $animDst = Join-Path $dir "$name-anim.gif"
  $animOld = Join-Path $spritesRoot "$name-anim.gif"
  if (Test-Path $animOld) {
    Move-Item -Force $animOld $animDst
    Write-Host "move  $name-anim.gif"
  } elseif (-not (Test-Path $animDst)) {
    try {
      $bytes = $client.GetByteArrayAsync("$cdn/$id.gif").Result
      [IO.File]::WriteAllBytes($animDst, $bytes)
      Write-Host "fetch $name-anim.gif"
    } catch { $missing += "$name-anim"; Write-Warning "404 $name-anim ($id)" }
  }

  # 异色
  $shinyDst = Join-Path $dir "$name-shiny.gif"
  if (-not (Test-Path $shinyDst)) {
    try {
      $bytes = $client.GetByteArrayAsync("$cdn/shiny/$id.gif").Result
      [IO.File]::WriteAllBytes($shinyDst, $bytes)
      Write-Host "fetch $name-shiny.gif"
    } catch { $missing += "$name-shiny"; Write-Warning "404 $name-shiny ($id)" }
  }

  # 背面
  $backDst = Join-Path $dir "$name-back.gif"
  if (-not (Test-Path $backDst)) {
    try {
      $bytes = $client.GetByteArrayAsync("$cdn/back/$id.gif").Result
      [IO.File]::WriteAllBytes($backDst, $bytes)
      Write-Host "fetch $name-back.gif"
    } catch { $missing += "$name-back"; Write-Warning "404 $name-back ($id)" }
  }
}

$client.Dispose()
if ($missing.Count) {
  Write-Host "`nMISSING: $($missing -join ', ')"
} else {
  Write-Host "`nAll sprites fetched."
}
