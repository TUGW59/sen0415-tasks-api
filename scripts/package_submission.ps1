# TUGCE TOPUZ - 2200004231
# Generate a safe submission archive, preserving the assignment5/ top-level folder.
$ErrorActionPreference = 'Stop'
$root = (Resolve-Path '.').Path
if (-not (Test-Path (Join-Path $root 'deno.json')) -or -not (Test-Path (Join-Path $root 'README.md'))) {
  throw 'Run this script from the assignment5 project root.'
}
$staging = Join-Path ([System.IO.Path]::GetTempPath()) ('assignment5-' + [guid]::NewGuid().ToString('N'))
$destination = Join-Path $staging 'assignment5'
$zip = Join-Path (Split-Path $root -Parent) 'assignment5_submission.zip'
$allowed = @('.github','.vscode','docs','drizzle','scripts','src','tests','ui')
$singleFiles = @('README.md','deno.json','deno.lock','drizzle.config.ts','.gitignore',
  '.env.example','.env.production.example','.env.test.example')
$excludedNames = @('node_modules','uploads','coverage','.git','dist')
try {
  New-Item -ItemType Directory -Path $destination -Force | Out-Null
  foreach ($file in $singleFiles) {
    $source = Join-Path $root $file
    if (Test-Path $source -PathType Leaf) { Copy-Item $source -Destination (Join-Path $destination $file) }
  }
  foreach ($folder in $allowed) {
    $from = Join-Path $root $folder
    if (-not (Test-Path $from)) { continue }
    Get-ChildItem -Path $from -Recurse -File | ForEach-Object {
      $item = $_
      $relative = $item.FullName.Substring($root.Length + 1)
      $parts = $relative.Split([IO.Path]::DirectorySeparatorChar)
      if ($parts | Where-Object { $excludedNames -contains $_ }) { return }
      if ($item.Name -match '(?i)\.db(?:-.*)?$|\.sqlite3?(?:-.*)?$|\.log$|\.zip$|\.code-workspace$') { return }
      if ($item.Name -match '^\.env(?!.*\.example$)') { return }
      $to = Join-Path $destination $relative
      New-Item -ItemType Directory -Path (Split-Path $to -Parent) -Force | Out-Null
      Copy-Item $item.FullName -Destination $to
    }
  }
  if (Test-Path $zip) { Remove-Item $zip -Force }
  Compress-Archive -Path $destination -DestinationPath $zip -CompressionLevel Optimal
  Write-Host "Submission package ready: $zip"
  Write-Host 'Inspect archive contents before uploading to CATS.'
} finally {
  if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
}
