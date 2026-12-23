# 分块提交 + 逐块推送（应对大推送被断连）
$ErrorActionPreference = 'Stop'
Set-Location D:\git\Electric.Pet

git checkout --orphan chunked
git reset

# 第 1 块：代码与文档
git add .gitignore AGENTS.md package.json package-lock.json README.md src tools docs test
git commit -m "Add app code, tools and docs" --quiet
Write-Host "chunk 1 (code) committed"

# 第 2 块：叫声
git add assets/cries
git commit -m "Add cries" --quiet
Write-Host "chunk 2 (cries) committed"

# 后续块：sprites 按目录分批，每批约 120 个目录
$dirs = Get-ChildItem assets\sprites -Directory | Sort-Object Name
$batchSize = 120
$i = 0; $n = 0
foreach ($d in $dirs) {
  git add $d.FullName
  $i++
  if ($i % $batchSize -eq 0) {
    $n++
    git commit -m "Add sprites batch $n" --quiet
    Write-Host "chunk sprites batch $n committed ($i dirs)"
  }
}
if ($i % $batchSize -ne 0) {
  $n++
  git commit -m "Add sprites batch $n" --quiet
  Write-Host "chunk sprites batch $n committed ($i dirs, final)"
}
Write-Host "ALL COMMITS DONE"
git log --oneline
