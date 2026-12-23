# fetch-showdown.ps1 — 全量下载 Showdown（Smogon）战斗待机 GIF + 叫声
# 图：assets/sprites/<name>-sd/<name>-sd-anim|shiny|back|back-shiny.gif
# 叫声：assets/cries/<name>.mp3（抚摸时播放）
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$root = Join-Path $PSScriptRoot '..'
$spritesRoot = Join-Path $root 'assets\sprites'
$criesRoot = Join-Path $root 'assets\cries'
New-Item -ItemType Directory -Force -Path $criesRoot | Out-Null

$sd = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/other/showdown'
$cry = 'https://play.pokemonshowdown.com/audio/cries'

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
  bulbasaur = 1; squirtle = 7; chikorita = 152; cyndaquil = 155; totodile = 158
  treecko = 252; torchic = 255; mudkip = 258; turtwig = 387; chimchar = 390
  snivy = 495; tepig = 498; oshawott = 501; chespin = 650; fennekin = 653
  froakie = 656; rowlet = 722; popplio = 728; grookey = 810; scorbunny = 813
  sobble = 816; sprigatito = 906; fuecoco = 909; quaxly = 912
}

$client = [System.Net.Http.HttpClient]::new()
$client.DefaultRequestHeaders.UserAgent.ParseAdd('ElectricPet/1.0')
$missing = @()

foreach ($name in $dex.Keys) {
  $id = $dex[$name]
  $dir = Join-Path $spritesRoot "$name-sd"
  New-Item -ItemType Directory -Force -Path $dir | Out-Null

  $targets = @(
    @{ File = "$name-sd-anim.gif";       Url = "$sd/$id.gif" },
    @{ File = "$name-sd-shiny.gif";      Url = "$sd/shiny/$id.gif" },
    @{ File = "$name-sd-back.gif";       Url = "$sd/back/$id.gif" },
    @{ File = "$name-sd-back-shiny.gif"; Url = "$sd/back/shiny/$id.gif" }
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

  # 叫声（按英文名，SD 与原色共用）
  $cryDst = Join-Path $criesRoot "$name.mp3"
  if (-not (Test-Path $cryDst)) {
    try {
      $bytes = $client.GetByteArrayAsync("$cry/$name.mp3").Result
      [IO.File]::WriteAllBytes($cryDst, $bytes)
      Write-Host "fetch cry $name.mp3"
    } catch { $missing += "cry/$name"; Write-Warning "404 cry $name" }
  }
}

$client.Dispose()
if ($missing.Count) { Write-Host "`nMISSING: $($missing -join ', ')" } else { Write-Host "`nAll showdown sprites + cries fetched." }
