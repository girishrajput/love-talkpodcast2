# PowerShell Packaging Script for aaPanel / Ubuntu VPS
# Usage: powershell -ExecutionPolicy Bypass -File scripts\package-vps.ps1

$ErrorActionPreference = "Stop"
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$rootDir = (Resolve-Path "$scriptDir\..").Path
$deployDir = Join-Path $rootDir "deploy"
$zipPath = Join-Path $deployDir "lovetalkpodcast-vps.zip"
$staging = Join-Path $deployDir "staging-vps"

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "  Packaging Love Talk Podcast for VPS    " -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

if (-not (Test-Path $deployDir)) {
    New-Item -ItemType Directory -Path $deployDir | Out-Null
}

if (Test-Path $staging) {
    Remove-Item $staging -Recurse -Force
}
New-Item -ItemType Directory -Path $staging | Out-Null

# 1. Folders to copy
$includeFolders = @(
    'app',
    'config',
    'database',
    'public',
    'resources',
    'routes',
    'scripts',
    'src'
)

foreach ($folder in $includeFolders) {
    $src = Join-Path $rootDir $folder
    if (Test-Path $src) {
        Write-Host "-> Copying $folder..." -ForegroundColor Gray
        Copy-Item -Path $src -Destination (Join-Path $staging $folder) -Recurse -Force
    }
}

# 2. Bootstrap setup (exclude compiled cache files)
New-Item -ItemType Directory -Path (Join-Path $staging "bootstrap\cache") -Force | Out-Null
Copy-Item -Path (Join-Path $rootDir "bootstrap\app.php") -Destination (Join-Path $staging "bootstrap\app.php") -Force
if (Test-Path (Join-Path $rootDir "bootstrap\providers.php")) {
    Copy-Item -Path (Join-Path $rootDir "bootstrap\providers.php") -Destination (Join-Path $staging "bootstrap\providers.php") -Force
}
New-Item -ItemType File -Path (Join-Path $staging "bootstrap\cache\.gitignore") -Force | Out-Null
Set-Content -Path (Join-Path $staging "bootstrap\cache\.gitignore") -Value "*`n!.gitignore"

# 3. Clean storage directory hierarchy
$storageDirs = @(
    "storage\app\public",
    "storage\framework\cache\data",
    "storage\framework\sessions",
    "storage\framework\views",
    "storage\logs"
)
foreach ($dir in $storageDirs) {
    New-Item -ItemType Directory -Path (Join-Path $staging $dir) -Force | Out-Null
    New-Item -ItemType File -Path (Join-Path $staging "$dir\.gitkeep") -Force | Out-Null
}

# 4. Root configuration & manifest files
$includeFiles = @(
    'artisan',
    'composer.json',
    'composer.lock',
    'package.json',
    'package-lock.json',
    'ecosystem.config.js',
    'next.config.js',
    'next-env.d.ts',
    'tsconfig.json',
    'tailwind.config.js',
    'postcss.config.js',
    'vite.config.ts',
    '.env.example',
    '.env.production.example',
    '.gitignore'
)

foreach ($file in $includeFiles) {
    $src = Join-Path $rootDir $file
    if (Test-Path $src) {
        Write-Host "-> Copying $file..." -ForegroundColor Gray
        Copy-Item -Path $src -Destination (Join-Path $staging $file) -Force
    }
}

# 5. Compress using Python to guarantee standard Unix forward slashes (/)
if (Test-Path $zipPath) {
    Remove-Item $zipPath -Force
}

Write-Host "-> Creating ZIP package (excluding vendor and node_modules)..." -ForegroundColor Yellow
python -c "
import zipfile, os

staging = r'$staging'
zip_dest = r'$zipPath'

with zipfile.ZipFile(zip_dest, 'w', compression=zipfile.ZIP_DEFLATED, compresslevel=6) as zout:
    for root, dirs, files in os.walk(staging):
        for f in files:
            full_path = os.path.join(root, f)
            rel_path = os.path.relpath(full_path, staging).replace('\\\\', '/')
            zinfo = zipfile.ZipInfo(rel_path)
            zinfo.external_attr = 0o644 << 16
            with open(full_path, 'rb') as fp:
                zout.writestr(zinfo, fp.read())

print('Compression completed successfully.')
"

Remove-Item $staging -Recurse -Force
$zipSize = (Get-Item $zipPath).Length
$zipSizeMB = [math]::Round($zipSize / 1MB, 2)

Write-Host "=========================================" -ForegroundColor Green
Write-Host " Bundle created: $zipPath" -ForegroundColor Green
Write-Host " Size: $zipSizeMB MB" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green
