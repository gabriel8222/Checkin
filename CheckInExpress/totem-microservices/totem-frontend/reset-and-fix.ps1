# Script para resetar completamente e aplicar todas as correcoes
# Execute: .\reset-and-fix.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  RESET COMPLETO E APLICACAO DE CORRECOES" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Para todos os processos
Write-Host "1. Parando processos..." -ForegroundColor Yellow
Get-Process -Name "node","npm","expo" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Remove tudo
Write-Host ""
Write-Host "2. Removendo arquivos temporarios e cache..." -ForegroundColor Yellow
$itemsToRemove = @("node_modules", "package-lock.json", ".expo", ".metro", "node_modules\.cache")
foreach ($item in $itemsToRemove) {
    if (Test-Path $item) {
        Remove-Item -Recurse -Force $item -ErrorAction SilentlyContinue
        Write-Host "   [OK] $item removido" -ForegroundColor Green
    }
}

# Limpa todos os caches
Write-Host ""
Write-Host "3. Limpando caches..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null
if (Get-Command watchman -ErrorAction SilentlyContinue) {
    watchman watch-del-all 2>&1 | Out-Null
}
Write-Host "   [OK] Caches limpos" -ForegroundColor Green

# Reinstala
Write-Host ""
Write-Host "4. Reinstalando dependencias..." -ForegroundColor Yellow
Write-Host "   Aguarde, isso pode demorar alguns minutos..." -ForegroundColor Cyan
npm install --legacy-peer-deps

if ($LASTEXITCODE -ne 0) {
    Write-Host "   [ERRO] Falha na instalacao" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  RESET CONCLUIDO" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Agora inicie o frontend:" -ForegroundColor Yellow
Write-Host "  npx expo start --lan --clear" -ForegroundColor White
Write-Host ""
Write-Host "OU use o script start-all.ps1" -ForegroundColor Yellow

