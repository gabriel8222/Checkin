# Script para limpar cache do Expo
# Autor: CheckIn Express Team
# Data: 2025-11-03

Write-Host "=====================================" -ForegroundColor Cyan
Write-Host "Limpando Cache do Expo" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Entrar no diretório do totem frontend
Set-Location -Path $PSScriptRoot

Write-Host "[1/5] Parando processos do Expo..." -ForegroundColor Yellow
Get-Process -Name node -ErrorAction SilentlyContinue | Where-Object { $_.MainWindowTitle -like "*Expo*" } | Stop-Process -Force
Write-Host "Processos parados" -ForegroundColor Green

Write-Host ""
Write-Host "[2/5] Limpando cache do npm..." -ForegroundColor Yellow
npm cache clean --force
Write-Host "Cache do npm limpo" -ForegroundColor Green

Write-Host ""
Write-Host "[3/5] Removendo node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Host "node_modules removido" -ForegroundColor Green
} else {
    Write-Host "node_modules nao encontrado" -ForegroundColor Gray
}

Write-Host ""
Write-Host "[4/5] Limpando cache do Expo..." -ForegroundColor Yellow
npx expo start -c --clear
Start-Sleep -Seconds 2
# Cancelar o Expo que iniciou
Get-Process -Name node -ErrorAction SilentlyContinue | Stop-Process -Force
Write-Host "Cache do Expo limpo" -ForegroundColor Green

Write-Host ""
Write-Host "[5/5] Removendo pastas de cache..." -ForegroundColor Yellow

# Limpar .expo
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
    Write-Host ".expo removido" -ForegroundColor Green
}

# Limpar .expo-shared
if (Test-Path ".expo-shared") {
    Remove-Item -Recurse -Force ".expo-shared" -ErrorAction SilentlyContinue
    Write-Host ".expo-shared removido" -ForegroundColor Green
}

# Limpar cache global do Expo (Windows)
$expoCache = "$env:LOCALAPPDATA\Expo"
if (Test-Path $expoCache) {
    Remove-Item -Recurse -Force $expoCache -ErrorAction SilentlyContinue
    Write-Host "Cache global do Expo limpo" -ForegroundColor Green
}

# Limpar metro bundler cache
$metroCache = "$env:TEMP\metro-*"
Get-ChildItem -Path $env:TEMP -Filter "metro-*" -Directory | Remove-Item -Recurse -Force -ErrorAction SilentlyContinue
Write-Host "Cache do Metro Bundler limpo" -ForegroundColor Green

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "Cache limpo com sucesso!" -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""
Write-Host "Proximos passos:" -ForegroundColor White
Write-Host "1. npm install" -ForegroundColor Cyan
Write-Host "2. npx expo start --clear" -ForegroundColor Cyan
Write-Host ""


