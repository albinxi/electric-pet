# measure-sprites.ps1 — 测量全部小精灵首帧非透明内容占比，列出归一化缩放比例
Add-Type -AssemblyName System.Drawing
$root = Join-Path $PSScriptRoot '..\assets\sprites'
$ref = 0.87 # 基准：风妖精内容占比

$results = foreach ($dir in Get-ChildItem $root -Directory) {
  $n = $dir.Name
  $f = Join-Path $dir.FullName "$n-anim.gif"
  if (-not (Test-Path $f)) { continue }
  $img = [System.Drawing.Bitmap]::FromFile($f)
  $w = $img.Width; $h = $img.Height
  $minX = $w; $minY = $h; $maxX = -1; $maxY = -1
  for ($y = 0; $y -lt $h; $y++) {
    for ($x = 0; $x -lt $w; $x++) {
      if ($img.GetPixel($x, $y).A -gt 8) {
        if ($x -lt $minX) { $minX = $x }
        if ($x -gt $maxX) { $maxX = $x }
        if ($y -lt $minY) { $minY = $y }
        if ($y -gt $maxY) { $maxY = $y }
      }
    }
  }
  $r = [Math]::Max(($maxX - $minX + 1) / $w, ($maxY - $minY + 1) / $h)
  $img.Dispose()
  $scale = [Math]::Min(2.5, [Math]::Max(0.5, $ref / $r))
  [PSCustomObject]@{ Name = $n; Ratio = $r; Scale = $scale }
}

$results | Sort-Object Scale -Descending | ForEach-Object {
  $mark = if ([Math]::Abs($_.Scale - 1) -lt 0.03) { ' ' } else { '*' }
  Write-Host ("{0} {1,-14} 内容 {2,3:P0}  缩放 {3,4:P0}" -f $mark, $_.Name, $_.Ratio, $_.Scale)
}
Write-Host "`n* = 会被缩放（共 $(($results | Where-Object { [Math]::Abs($_.Scale - 1) -ge 0.03 }).Count) 只），其余维持约 100%"
