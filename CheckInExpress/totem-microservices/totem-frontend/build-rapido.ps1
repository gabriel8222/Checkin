# Build rapido Android - apenas ARM64 (maioria dos dispositivos modernos)
Write-Host "Iniciando build rapido (ARM64 apenas)..." -ForegroundColor Cyan

$env:EXPO_ANDROID_ABI = "arm64-v8a"
npx expo run:android --variant debug --no-bundler
