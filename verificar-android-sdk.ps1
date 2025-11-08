# Script de Verificação do Android SDK

Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "  Verificação do Android SDK" -ForegroundColor Cyan
Write-Host "============================================`n" -ForegroundColor Cyan

# Verificar ANDROID_HOME
Write-Host "1. Verificando ANDROID_HOME..." -ForegroundColor Yellow
$androidHome = [System.Environment]::GetEnvironmentVariable('ANDROID_HOME', 'User')
if ($androidHome) {
    Write-Host "   ✅ ANDROID_HOME: $androidHome" -ForegroundColor Green
    
    # Verificar se o diretório existe
    if (Test-Path $androidHome) {
        Write-Host "   ✅ Diretório existe!" -ForegroundColor Green
    } else {
        Write-Host "   ❌ ERRO: Diretório não existe!" -ForegroundColor Red
        Write-Host "   Você precisa instalar o Android SDK primeiro!" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ❌ ANDROID_HOME não está configurado!" -ForegroundColor Red
    Write-Host "   Execute: [System.Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\Gabriel\AppData\Local\Android\Sdk', 'User')" -ForegroundColor Yellow
}

# Verificar PATH
Write-Host "`n2. Verificando PATH..." -ForegroundColor Yellow
$userPath = [System.Environment]::GetEnvironmentVariable('Path', 'User')
$hasAndroidPath = $userPath -like "*Android*Sdk*platform-tools*"

if ($hasAndroidPath) {
    Write-Host "   ✅ Android SDK está no PATH!" -ForegroundColor Green
} else {
    Write-Host "   ❌ Android SDK NÃO está no PATH!" -ForegroundColor Red
}

# Verificar platform-tools
Write-Host "`n3. Verificando platform-tools..." -ForegroundColor Yellow
$platformTools = "C:\Users\Gabriel\AppData\Local\Android\Sdk\platform-tools"
if (Test-Path $platformTools) {
    Write-Host "   ✅ platform-tools existe!" -ForegroundColor Green
    
    # Verificar adb.exe
    $adbPath = Join-Path $platformTools "adb.exe"
    if (Test-Path $adbPath) {
        Write-Host "   ✅ adb.exe encontrado!" -ForegroundColor Green
    } else {
        Write-Host "   ❌ adb.exe não encontrado!" -ForegroundColor Red
    }
} else {
    Write-Host "   ❌ platform-tools não existe!" -ForegroundColor Red
    Write-Host "   Você precisa instalar o Android SDK!" -ForegroundColor Yellow
}

# Testar comando adb
Write-Host "`n4. Testando comando 'adb'..." -ForegroundColor Yellow
try {
    $adbVersion = adb version 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ Comando 'adb' funciona!" -ForegroundColor Green
        Write-Host "   Versão: $($adbVersion[0])" -ForegroundColor Cyan
    } else {
        Write-Host "   ❌ Comando 'adb' falhou!" -ForegroundColor Red
    }
} catch {
    Write-Host "   ❌ Comando 'adb' não encontrado!" -ForegroundColor Red
    Write-Host "   SOLUÇÃO: Feche este PowerShell e abra um NOVO!" -ForegroundColor Yellow
}

# Verificar variável na sessão atual
Write-Host "`n5. Verificando variável na sessão ATUAL..." -ForegroundColor Yellow
if ($env:ANDROID_HOME) {
    Write-Host "   ✅ ANDROID_HOME carregado nesta sessão: $env:ANDROID_HOME" -ForegroundColor Green
} else {
    Write-Host "   ⚠️  ANDROID_HOME não está carregado nesta sessão" -ForegroundColor Yellow
    Write-Host "   Isso é normal se você acabou de configurar!" -ForegroundColor Cyan
    Write-Host "   FECHE e ABRA um NOVO PowerShell para carregar!" -ForegroundColor Yellow
}

# Resumo
Write-Host "`n============================================" -ForegroundColor Cyan
Write-Host "  RESUMO" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

if ($androidHome -and (Test-Path $platformTools) -and (Test-Path (Join-Path $platformTools "adb.exe"))) {
    Write-Host "`n✅ Android SDK instalado corretamente!" -ForegroundColor Green
    
    if ($env:ANDROID_HOME) {
        Write-Host "✅ Variáveis carregadas nesta sessão!" -ForegroundColor Green
        Write-Host "`n🚀 Você pode executar:" -ForegroundColor Cyan
        Write-Host "   cd C:\Users\Gabriel\Documentos\Checkin-integracao\CheckInExpress\totem-microservices\totem-frontend" -ForegroundColor White
        Write-Host "   npx expo run:android" -ForegroundColor White
    } else {
        Write-Host "⚠️  FECHE este PowerShell e ABRA um NOVO!" -ForegroundColor Yellow
        Write-Host "   Depois execute novamente este script para verificar." -ForegroundColor Cyan
    }
} else {
    Write-Host "`n❌ Android SDK NÃO está instalado!" -ForegroundColor Red
    Write-Host "`n📋 Siga o guia:" -ForegroundColor Yellow
    Write-Host "   CheckInExpress\totem-microservices\totem-frontend\INSTALAR-ANDROID-SDK.md" -ForegroundColor White
}

Write-Host "`n" -ForegroundColor White




