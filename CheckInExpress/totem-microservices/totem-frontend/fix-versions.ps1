# Script para corrigir versoes das dependencias do frontend
# Execute: .\fix-versions.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CORRIGINDO VERSOES DO FRONTEND" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "1. Atualizando Expo para 54.0.21..." -ForegroundColor Yellow
npm install expo@~54.0.21
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERRO] Falha ao atualizar Expo" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "2. Atualizando React Native para 0.81.5..." -ForegroundColor Yellow
npm install react-native@0.81.5
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERRO] Falha ao atualizar React Native" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "3. Reinstalando todas as dependencias..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERRO] Falha ao reinstalar dependencias" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  VERIFICANDO VERSOES FINAIS" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

npm list expo react react-native --depth=0 2>&1 | Select-String "expo@|react@|react-native@"

Write-Host ""
Write-Host "[OK] Versoes atualizadas com sucesso!" -ForegroundColor Green
Write-Host ""
Write-Host "Agora voce pode iniciar o frontend com:" -ForegroundColor Yellow
Write-Host "  npx expo start --lan --clear" -ForegroundColor White

