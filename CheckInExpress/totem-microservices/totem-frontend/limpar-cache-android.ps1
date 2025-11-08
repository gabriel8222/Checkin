# Limpa TUDO e prepara para build limpo
Write-Host "`n=== Limpeza Completa Android ===" -ForegroundColor Red
Write-Host "Isso vai remover todos os caches e builds anteriores" -ForegroundColor Yellow
Write-Host ""

# Parar processos do Gradle
Write-Host "Parando processos Gradle..." -ForegroundColor Yellow
Stop-Process -Name "java" -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Limpar cache do Expo
Write-Host "Limpando cache do Expo..." -ForegroundColor Yellow
npx expo start --clear

# Limpar node_modules (opcional)
$cleanNodeModules = Read-Host "Limpar node_modules tambem? (s/N)"
if ($cleanNodeModules -eq "s" -or $cleanNodeModules -eq "S") {
    Write-Host "Removendo node_modules..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force ".\node_modules" -ErrorAction SilentlyContinue
    npm install
}

# Limpar Gradle
Write-Host "Limpando cache Gradle..." -ForegroundColor Yellow
cd android

if (Test-Path ".\.gradle") {
    Remove-Item -Recurse -Force ".\.gradle"
}

if (Test-Path ".\app\build") {
    Remove-Item -Recurse -Force ".\app\build"
}

if (Test-Path ".\build") {
    Remove-Item -Recurse -Force ".\build"
}

# Limpar cache global do Gradle
$gradleCacheGlobal = "$env:USERPROFILE\.gradle\caches"
if (Test-Path $gradleCacheGlobal) {
    Write-Host "Limpando cache global do Gradle..." -ForegroundColor Yellow
    Remove-Item -Recurse -Force "$gradleCacheGlobal\*" -ErrorAction SilentlyContinue
}

cd ..

Write-Host "`n=== Limpeza Completa! ===" -ForegroundColor Green
Write-Host "Agora execute: .\build-rapido.ps1" -ForegroundColor Cyan


