# fetch-shiny-back.ps1 — 补下载异色背面动态 GIF：<name>-back-shiny.gif
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$spritesRoot = Join-Path $PSScriptRoot '..\assets\sprites'
$cdn = 'https://cdn.jsdelivr.net/gh/PokeAPI/sprites@master/sprites/pokemon/versions/generation-v/black-white/animated/back/shiny'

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
  $dst = Join-Path $spritesRoot "$name\$name-back-shiny.gif"
  if (Test-Path $dst) { continue }
  try {
    $bytes = $client.GetByteArrayAsync("$cdn/$($dex[$name]).gif").Result
    [IO.File]::WriteAllBytes($dst, $bytes)
    Write-Host "fetch $name-back-shiny.gif"
  } catch { $missing += $name; Write-Warning "404 $name ($($dex[$name]))" }
}

$client.Dispose()
if ($missing.Count) { Write-Host "`nMISSING: $($missing -join ', ')" } else { Write-Host "`nAll shiny back sprites fetched." }
