# Script para limpar TUDO e reinstalar do zero
# Execute: .\clean-reinstall.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  LIMPEZA COMPLETA E REINSTALACAO" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Para processos
Write-Host "1. Parando processos..." -ForegroundColor Yellow
Get-Process -Name "node","npm" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2
Write-Host "   [OK] Processos parados" -ForegroundColor Green

# Remove tudo
Write-Host ""
Write-Host "2. Removendo arquivos temporarios..." -ForegroundColor Yellow
$itemsToRemove = @("node_modules", "package-lock.json", ".expo", "node_modules\.cache")
foreach ($item in $itemsToRemove) {
    if (Test-Path $item) {
        Remove-Item -Recurse -Force $item -ErrorAction SilentlyContinue
        Write-Host "   [OK] $item removido" -ForegroundColor Green
    }
}

# Limpa cache npm
Write-Host ""
Write-Host "3. Limpando cache npm..." -ForegroundColor Yellow
npm cache clean --force 2>&1 | Out-Null
Write-Host "   [OK] Cache npm limpo" -ForegroundColor Green

# Instala dependencias
Write-Host ""
Write-Host "4. Instalando dependencias (pode demorar alguns minutos)..." -ForegroundColor Yellow
Write-Host "   Aguarde..." -ForegroundColor Cyan
npm install --legacy-peer-deps

if ($LASTEXITCODE -eq 0) {
    Write-Host "   [OK] Dependencias instaladas" -ForegroundColor Green
} else {
    Write-Host "   [ERRO] Falha na instalacao" -ForegroundColor Red
    exit 1
}

# Verifica versoes
Write-Host ""
Write-Host "5. Verificando versoes instaladas..." -ForegroundColor Yellow
npm list expo react react-native --depth=0 2>&1 | Select-String "expo@|react@|react-native@"

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  REINSTALACAO CONCLUIDA" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Agora inicie o frontend:" -ForegroundColor Yellow
Write-Host "  npx expo start --lan --clear" -ForegroundColor White

