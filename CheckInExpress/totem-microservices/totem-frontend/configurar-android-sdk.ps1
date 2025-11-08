# Script para configurar Android SDK no Windows

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CONFIGURAR ANDROID SDK" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Verificar se Android SDK já está instalado
$sdkPath = $env:ANDROID_HOME
if (-not $sdkPath) {
    $defaultPath = "$env:LOCALAPPDATA\Android\Sdk"
    if (Test-Path $defaultPath) {
        $sdkPath = $defaultPath
        Write-Host "SDK encontrado em: $sdkPath" -ForegroundColor Green
    } else {
        Write-Host "Android SDK nao encontrado!" -ForegroundColor Red
        Write-Host ""
        Write-Host "Opcoes:" -ForegroundColor Yellow
        Write-Host "  1. Instalar Android Studio (recomendado)" -ForegroundColor White
        Write-Host "     Download: https://developer.android.com/studio" -ForegroundColor Gray
        Write-Host ""
        Write-Host "  2. Instalar apenas SDK Command Line Tools" -ForegroundColor White
        Write-Host "     Download: https://developer.android.com/studio#command-tools" -ForegroundColor Gray
        Write-Host ""
        $instalar = Read-Host "Deseja continuar com configuracao manual? (s/n)"
        if ($instalar -ne "s") {
            exit
        }
        $sdkPath = Read-Host "Digite o caminho do Android SDK"
    }
}

if ($sdkPath) {
    Write-Host ""
    Write-Host "Configurando variaveis de ambiente..." -ForegroundColor Cyan
    
    # Configurar ANDROID_HOME
    [Environment]::SetEnvironmentVariable('ANDROID_HOME', $sdkPath, 'User')
    $env:ANDROID_HOME = $sdkPath
    
    # Adicionar ao PATH
    $platformTools = "$sdkPath\platform-tools"
    $tools = "$sdkPath\tools"
    $toolsBin = "$sdkPath\tools\bin"
    
    $currentPath = [Environment]::GetEnvironmentVariable('Path', 'User')
    
    if ($currentPath -notlike "*$platformTools*") {
        [Environment]::SetEnvironmentVariable('Path', "$currentPath;$platformTools", 'User')
        Write-Host "[OK] Adicionado platform-tools ao PATH" -ForegroundColor Green
    }
    
    if ($currentPath -notlike "*$tools*") {
        [Environment]::SetEnvironmentVariable('Path', "$currentPath;$tools;$toolsBin", 'User')
        Write-Host "[OK] Adicionado tools ao PATH" -ForegroundColor Green
    }
    
    Write-Host ""
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host "  CONFIGURACAO CONCLUIDA" -ForegroundColor Cyan
    Write-Host "================================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "ANDROID_HOME: $sdkPath" -ForegroundColor Green
    Write-Host ""
    Write-Host "IMPORTANTE:" -ForegroundColor Yellow
    Write-Host "  Reinicie o terminal/PowerShell para aplicar as mudancas!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Depois, teste com:" -ForegroundColor Cyan
    Write-Host "  adb version" -ForegroundColor White
    
} else {
    Write-Host "Configuracao cancelada." -ForegroundColor Yellow
}

