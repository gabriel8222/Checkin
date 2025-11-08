# Script para corrigir erro de boolean no Android
# Execute: .\fix-boolean-error.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CORRIGINDO ERRO BOOLEAN NO ANDROID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Limpa cache do Expo
Write-Host "1. Limpando cache do Expo..." -ForegroundColor Yellow
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache .expo removido" -ForegroundColor Green
}

# Limpa cache do Metro
Write-Host ""
Write-Host "2. Limpando cache do Metro..." -ForegroundColor Yellow
if (Test-Path ".metro") {
    Remove-Item -Recurse -Force ".metro" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache .metro removido" -ForegroundColor Green
}

# Limpa node_modules/.cache
Write-Host ""
Write-Host "3. Limpando cache do node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force "node_modules\.cache" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache do node_modules removido" -ForegroundColor Green
}

# Verifica se app.config.js existe
Write-Host ""
Write-Host "4. Verificando app.config.js..." -ForegroundColor Yellow
if (Test-Path "app.config.js") {
    Write-Host "   [OK] app.config.js encontrado (sera usado pelo Expo)" -ForegroundColor Green
} else {
    Write-Host "   [AVISO] app.config.js nao encontrado" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CORRECOES APLICADAS" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Removido edgeToEdgeEnabled do app.json" -ForegroundColor Green
Write-Host "2. Configurado app.config.js com valores boolean corretos" -ForegroundColor Green
Write-Host "3. Cache limpo" -ForegroundColor Green
Write-Host ""
Write-Host "Agora reinicie o frontend:" -ForegroundColor Yellow
Write-Host "  npx expo start --lan --clear" -ForegroundColor White

