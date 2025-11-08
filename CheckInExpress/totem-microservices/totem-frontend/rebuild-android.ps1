# Script para fazer rebuild completo do Android
# Execute: .\rebuild-android.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  REBUILD COMPLETO DO ANDROID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Limpar cache do Expo
Write-Host "1. Limpando cache do Expo..." -ForegroundColor Yellow
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache .expo removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Cache .expo nao existe" -ForegroundColor Yellow
}

# 2. Limpar build do Android
Write-Host ""
Write-Host "2. Limpando build do Android..." -ForegroundColor Yellow
if (Test-Path "android\app\build") {
    Remove-Item -Recurse -Force "android\app\build" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Build Android removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Build Android nao existe" -ForegroundColor Yellow
}

# 3. Limpar cache do Gradle
Write-Host ""
Write-Host "3. Limpando cache do Gradle..." -ForegroundColor Yellow
if (Test-Path "android\.gradle") {
    Remove-Item -Recurse -Force "android\.gradle" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache Gradle removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Cache Gradle nao existe" -ForegroundColor Yellow
}

# 4. Limpar cache do Metro
Write-Host ""
Write-Host "4. Limpando cache do Metro..." -ForegroundColor Yellow
if (Test-Path ".metro") {
    Remove-Item -Recurse -Force ".metro" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache Metro removido" -ForegroundColor Green
}

# 5. Rebuild
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  EXECUTANDO PREBUILD" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Aguarde, isso pode demorar alguns minutos..." -ForegroundColor Yellow
Write-Host ""

npx expo prebuild --clean

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  REBUILD CONCLUIDO COM SUCESSO" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Agora inicie o Expo:" -ForegroundColor Yellow
    Write-Host "  npx expo start --lan --clear" -ForegroundColor White
} else {
    Write-Host ""
    Write-Host "[ERRO] Falha no prebuild" -ForegroundColor Red
    Write-Host "Verifique os erros acima" -ForegroundColor Red
    exit 1
}

