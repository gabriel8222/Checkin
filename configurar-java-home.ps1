# Script para configurar JAVA_HOME para React Native Android Build
# Execute como Administrador

Write-Host "`n=== Configurando JAVA_HOME para Android Build ===" -ForegroundColor Cyan

# Procurar instalação do JDK no Android Studio
$androidStudioPath = "$env:LOCALAPPDATA\Android\Sdk"
$jdkPaths = @(
    "C:\Program Files\Android\Android Studio\jbr",
    "C:\Program Files\Android\Android Studio\jre",
    "$env:LOCALAPPDATA\Android\Sdk\jbr",
    "$env:LOCALAPPDATA\Android\Sdk\jre"
)

$foundJdk = $null
foreach ($path in $jdkPaths) {
    if (Test-Path $path) {
        $foundJdk = $path
        Write-Host "[OK] JDK encontrado em: $foundJdk" -ForegroundColor Green
        break
    }
}

if (-not $foundJdk) {
    Write-Host "[ERRO] JDK nao encontrado!" -ForegroundColor Red
    Write-Host "`nO Android Studio deve ser instalado com o JDK integrado." -ForegroundColor Yellow
    Write-Host "Reinstale o Android Studio ou baixe o JDK manualmente de:" -ForegroundColor Yellow
    Write-Host "https://adoptium.net/temurin/releases/" -ForegroundColor Cyan
    exit 1
}

# Configurar JAVA_HOME para a sessão atual
$env:JAVA_HOME = $foundJdk
Write-Host "[OK] JAVA_HOME definido para sessao atual: $env:JAVA_HOME" -ForegroundColor Green

# Configurar permanentemente (requer Admin)
try {
    [System.Environment]::SetEnvironmentVariable('JAVA_HOME', $foundJdk, [System.EnvironmentVariableTarget]::Machine)
    Write-Host "[OK] JAVA_HOME configurado permanentemente no sistema" -ForegroundColor Green
    
    # Adicionar ao PATH se ainda não estiver
    $currentPath = [System.Environment]::GetEnvironmentVariable('Path', [System.EnvironmentVariableTarget]::Machine)
    $javaBinPath = "$foundJdk\bin"
    
    if ($currentPath -notlike "*$javaBinPath*") {
        $newPath = "$currentPath;$javaBinPath"
        [System.Environment]::SetEnvironmentVariable('Path', $newPath, [System.EnvironmentVariableTarget]::Machine)
        Write-Host "[OK] Java bin adicionado ao PATH do sistema" -ForegroundColor Green
    } else {
        Write-Host "[OK] Java bin ja esta no PATH" -ForegroundColor Green
    }
    
} catch {
    Write-Host "[AVISO] Nao foi possivel configurar permanentemente (execute como Administrador)" -ForegroundColor Yellow
    Write-Host "        Configuracao aplicada apenas para esta sessao" -ForegroundColor Yellow
}

# Testar configuração
Write-Host "`n=== Testando Configuracao ===" -ForegroundColor Cyan
$javaExe = "$foundJdk\bin\java.exe"

if (Test-Path $javaExe) {
    $version = & $javaExe -version 2>&1 | Select-Object -First 1
    Write-Host "[OK] Java funcionando: $version" -ForegroundColor Green
} else {
    Write-Host "[ERRO] java.exe nao encontrado em $javaExe" -ForegroundColor Red
}

Write-Host "`n=== Configuracao Concluida ===" -ForegroundColor Green
Write-Host "`nSe voce executou como Administrador, as variaveis estao configuradas." -ForegroundColor Cyan
Write-Host "Feche e reabra o PowerShell para aplicar as mudancas." -ForegroundColor Yellow
Write-Host "`nSe NAO executou como Admin, configure manualmente:" -ForegroundColor Yellow
Write-Host "1. Abra 'Editar as variaveis de ambiente do sistema'" -ForegroundColor White
Write-Host "2. Clique em 'Variaveis de Ambiente'" -ForegroundColor White
Write-Host "3. Em 'Variaveis do sistema', clique em 'Novo'" -ForegroundColor White
Write-Host "4. Nome: JAVA_HOME" -ForegroundColor White
Write-Host "5. Valor: $foundJdk" -ForegroundColor Cyan
Write-Host "6. Clique em OK" -ForegroundColor White

