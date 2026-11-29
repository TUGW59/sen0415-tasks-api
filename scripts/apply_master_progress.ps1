# TUGCE TOPUZ - 2200004231
# Append the new progress report to the *existing* master MD without overwriting its history.
$ErrorActionPreference = 'Stop'
$master = 'docs/ASSIGNMENT5_MASTER_PLAN.md'
$update = 'docs/ASSIGNMENT5_PROGRESS_2026-11-29.md'
$marker = '<!-- ASSIGNMENT5_PROGRESS_2026_11_29 -->'
if (-not (Test-Path $master) -or -not (Test-Path $update)) {
  throw 'Run this command from the assignment5 project root.'
}
$old = [System.IO.File]::ReadAllText((Resolve-Path $master))
if ($old.Contains($marker)) {
  Write-Host 'Master plan already contains this update; no duplicate appended.'
  exit 0
}
$addendum = [System.IO.File]::ReadAllText((Resolve-Path $update))
$utf8 = [System.Text.UTF8Encoding]::new($false)
[System.IO.File]::WriteAllText((Resolve-Path $master), $old.TrimEnd() + "`n`n---`n`n" + $addendum, $utf8)
Write-Host 'Appended v1.8 progress to the existing master plan (history preserved).'
