# Copies the latest web game (index.html, css/, js/) into the Flutter app
# so the Android APK always ships the same code as the browser version.
#
# Usage (from this folder):   powershell -ExecutionPolicy Bypass -File .\sync_app.ps1
# Then build:                  cd ninja_app; flutter build apk --release

$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$www = Join-Path $root 'ninja_app\assets\www'

if (Test-Path $www) {
    Remove-Item -Recurse -Force -Confirm:$false $www
}
New-Item -ItemType Directory -Force (Join-Path $www 'css') | Out-Null
New-Item -ItemType Directory -Force (Join-Path $www 'js') | Out-Null

Copy-Item (Join-Path $root 'index.html') $www
Copy-Item (Join-Path $root 'css\*') (Join-Path $www 'css')
Copy-Item (Join-Path $root 'js\*') (Join-Path $www 'js')

$count = (Get-ChildItem -Recurse -File $www).Count
Write-Host "Synced $count files into ninja_app/assets/www"
