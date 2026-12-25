# 把下载好的 shimeji 帧按行为映射复制到 assets/sprites
# 映射（沿用鬼斯包的帧位约定）：1=站立 2=走路 13=睡觉 16=进食 11=玩耍
$map = @(
  @{ id='ampharosS';  pack='pokemon-ampharos-by-krokus-00' },
  @{ id='archenS';    pack='pokemon-archen-by-mandar-the-mousey' },
  @{ id='armaldoS';   pack='pokemon-armaldo-by-dead-end-king' },
  @{ id='chandelureS';pack='pokemon-chandelure-by-rozen-maiden-girl' },
  @{ id='clefableS';  pack='pokemon-clefable-by-sparkus' },
  @{ id='crobatS';    pack='pokemon-crobat-by-sparkus-thunderbolt' },
  @{ id='dewottS';    pack='pokemon-dewott-by-wupar' },
  @{ id='drifloonS';  pack='pokemon-drifloon-by-tomatebleuet' },
  @{ id='eeveeS';     pack='pokemon-eevee-by-stormgale' },
  @{ id='feraligatrS';pack='pokemon-feraligatr-by-sparkus' },
  @{ id='flygonS';    pack='pokemon-flygon-by-niicchan' },
  @{ id='gardevoirS'; pack='pokemon-gardevoir-by-dead-end-king' },
  @{ id='jolteonS';   pack='pokemon-jolteon-by-green-feline-777' },
  @{ id='kyuremS';    pack='pokemon-kyurem-by-mazeyelle' },
  @{ id='misdreavusS';pack='pokemon-misdreavus-by-dead-end-king' },
  @{ id='mudkipS';    pack='pokemon-mudkip-by-niicchan' },
  @{ id='slowpokeS';  pack='pokemon-only-slowpoke-by-mizyin' },
  @{ id='oshawottS';  pack='pokemon-oshawott-by-mewgal' },
  @{ id='pikachuS';   pack='pokemon-pikachu-by-stormgale' },
  @{ id='pikachuS2';  pack='pokemon-pikachu-by-headbutt-of-love' },
  @{ id='raichuS';    pack='pokemon-raichu-by-niicchan' },
  @{ id='raichuS2';   pack='pokemon-raichu-by-sparkus' },
  @{ id='reshiramS';  pack='pokemon-reshriram-by-mazeyelle' },
  @{ id='sewaddleS';  pack='pokemon-sewaddle-by-kina-maaka' },
  @{ id='shedinjaS';  pack='pokemon-shedinja-by-icantjoinfacebook' },
  @{ id='snivyS';     pack='pokemon-snivy-by-tsutaja' },
  @{ id='sparkerS';   pack='pokemon-sparker-by-dead-end-king' },
  @{ id='suicuneS';   pack='pokemon-suicune-by-niicchan' },
  @{ id='surfachuS';  pack='pokemon-surfachu-by-akizakura-16' },
  @{ id='tepigS';     pack='pokemon-tepig-by-spyroflame-0487' },
  @{ id='togekissS';  pack='pokemon-togekiss-by-sparkus' },
  @{ id='tyranitarS'; pack='pokemon-tyranitar-by-sparkus' },
  @{ id='umbreonS';   pack='pokemon-umbreon-by-sparkus' },
  @{ id='zangooseS';  pack='pokemon-zangoose-by-icantjoinfacebook' },
  @{ id='zoruaS';     pack='pokemon-zorua-by-stabicon' },
  @{ id='zweilousS';  pack='pokemon-zweilous-by-dead-end-king' }
)
$kind = @{ idle=1; walk=2; sleep=13; eat=16; play=11 }
$dst = 'D:\git\Electric.Pet\assets\sprites'
foreach ($m in $map) {
  $src = "D:\git\Electric.Pet\templates\shimeji\$($m.pack)"
  if (-not (Test-Path "$src\shime1.png")) { Write-Output "跳过 $($m.id)：缺帧"; continue }
  Copy-Item "$src\shime1.png"  "$dst\$($m.id).png" -Force
  foreach ($k in 'walk','sleep','eat','play') {
    Copy-Item "$src\shime$($kind[$k]).png" "$dst\$($m.id)-$k.png" -Force
  }
  Write-Output "$($m.id) 完成"
}
