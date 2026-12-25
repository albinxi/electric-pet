# 从 shimejis.xyz 抓取全部宝可梦 Shimeji 帧（每包 shime1..shime46，404 跳过）
$packs = @(
  'pokemon-ampharos-by-krokus-00','pokemon-archen-by-mandar-the-mousey','pokemon-armaldo-by-dead-end-king',
  'pokemon-chandelure-by-rozen-maiden-girl','pokemon-clefable-by-sparkus','pokemon-crobat-by-sparkus-thunderbolt',
  'pokemon-dewott-by-wupar','pokemon-drifloon-by-tomatebleuet','pokemon-eevee-by-stormgale',
  'pokemon-feraligatr-by-sparkus','pokemon-flygon-by-niicchan','pokemon-gardevoir-by-dead-end-king',
  'pokemon-jolteon-by-green-feline-777','pokemon-kyurem-by-mazeyelle','pokemon-misdreavus-by-dead-end-king',
  'pokemon-mudkip-by-niicchan','pokemon-only-slowpoke-by-mizyin','pokemon-oshawott-by-mewgal',
  'pokemon-pikachu-by-stormgale','pokemon-pikachu-by-headbutt-of-love','pokemon-raichu-by-niicchan',
  'pokemon-raichu-by-sparkus','pokemon-reshriram-by-mazeyelle','pokemon-sewaddle-by-kina-maaka',
  'pokemon-shedinja-by-icantjoinfacebook','pokemon-snivy-by-tsutaja','pokemon-sparker-by-dead-end-king',
  'pokemon-suicune-by-niicchan','pokemon-surfachu-by-akizakura-16','pokemon-tepig-by-spyroflame-0487',
  'pokemon-togekiss-by-sparkus','pokemon-tyranitar-by-sparkus','pokemon-umbreon-by-sparkus',
  'pokemon-zangoose-by-icantjoinfacebook','pokemon-zorua-by-stabicon','pokemon-zweilous-by-dead-end-king'
)
$root = 'D:\git\Electric.Pet\templates\shimeji'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
Add-Type -AssemblyName System.Net.Http
$client = New-Object System.Net.Http.HttpClient
$client.DefaultRequestHeaders.Add('User-Agent', 'Mozilla/5.0')
$results = @{}
foreach ($pack in $packs) {
  $dir = Join-Path $root $pack
  New-Item -ItemType Directory -Force -Path $dir | Out-Null
  $tasks = @()
  foreach ($n in 1..46) {
    $url = "https://sprites.shimejis.xyz/directory/$pack/img/shime$n.png"
    $out = Join-Path $dir "shime$n.png"
    $tasks += [pscustomobject]@{ Task = $client.GetAsync($url); Out = $out }
  }
  $ok = 0
  foreach ($t in $tasks) {
    try {
      $resp = $t.Task.Result
      if ($resp.IsSuccessStatusCode) {
        $bytes = $resp.Content.ReadAsByteArrayAsync().Result
        [System.IO.File]::WriteAllBytes($t.Out, $bytes)
        $ok++
      }
      $resp.Dispose()
    } catch {}
  }
  $results[$pack] = $ok
  Write-Output "$pack : $ok 帧"
}
Write-Output '=== 全部完成 ==='
$results.GetEnumerator() | Sort-Object Value | ForEach-Object { Write-Output "$($_.Key) = $($_.Value)" }
