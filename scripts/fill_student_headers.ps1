# TUGCE TOPUZ - 2200004231
# Apply the instructor's source attribution requirement without changing application logic.
param(
  [Parameter(Mandatory = $true)][string]$StudentName,
  [Parameter(Mandatory = $true)][string]$StudentNumber
)
$ErrorActionPreference = 'Stop'
$utf8 = [System.Text.UTF8Encoding]::new($false)
$header = "// $StudentName - $StudentNumber"
$folders = @('src','tests','scripts','ui/src')
$files = @()
foreach ($folder in $folders) {
  if (Test-Path $folder) {
    $files += Get-ChildItem -Path $folder -Recurse -File | Where-Object { $_.Extension -in @('.ts','.tsx','.ps1') }
  }
}
foreach ($extra in @('drizzle.config.ts','ui/vite.config.ts','ui/index.html')) {
  if (Test-Path $extra) { $files += Get-Item $extra }
}
foreach ($file in $files) {
  $original = [System.IO.File]::ReadAllText($file.FullName)
  $isPowershell = $file.Extension -eq '.ps1'
  $isHtml = $file.Extension -eq '.html'
  $expectedHeader = if ($isPowershell) {
    "# $StudentName - $StudentNumber"
  } elseif ($isHtml) {
    "<!-- $StudentName - $StudentNumber -->"
  } else {
    $header
  }
  if ($original.StartsWith('// STUDENT NAME, STUDENT NUMBER')) {
    $updated = $expectedHeader + $original.Substring('// STUDENT NAME, STUDENT NUMBER'.Length)
  } elseif ($original.StartsWith($expectedHeader)) {
    continue
  } else {
    $updated = $expectedHeader + "`n" + $original
  }
  [System.IO.File]::WriteAllText($file.FullName, $updated, $utf8)
}
$readme = Join-Path (Get-Location) 'README.md'
$content = [System.IO.File]::ReadAllText($readme)
$content = $content.Replace('[ENTER FULL NAME]', $StudentName).Replace('[ENTER STUDENT NUMBER]', $StudentNumber)
[System.IO.File]::WriteAllText($readme, $content, $utf8)
Write-Host "Updated attribution in $($files.Count) source files and README.md."
