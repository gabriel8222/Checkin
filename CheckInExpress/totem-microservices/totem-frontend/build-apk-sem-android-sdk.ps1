# Script para gerar APK sem Android SDK instalado localmente
# Usa Expo Build Service (EAS Build) ou instruções alternativas

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  GERAR APK PARA TOTEM ANDROID" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "OPCOES DISPONIVEIS:" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. EXPO EAS BUILD (Recomendado - na nuvem)" -ForegroundColor Green
Write-Host "   - Nao precisa Android SDK local" -ForegroundColor Gray
Write-Host "   - Precisa conta Expo (gratuita)" -ForegroundColor Gray
Write-Host "   - Comando: npx eas-cli build --platform android" -ForegroundColor White
Write-Host ""
Write-Host "2. GERAR APK LOCAL (Requer Android Studio)" -ForegroundColor Yellow
Write-Host "   - Instalar Android Studio" -ForegroundColor Gray
Write-Host "   - Configurar ANDROID_HOME" -ForegroundColor Gray
Write-Host "   - Comando: npx expo run:android --variant release" -ForegroundColor White
Write-Host ""
Write-Host "3. BUILD MANUAL NO ANDROID STUDIO" -ForegroundColor Yellow
Write-Host "   - Abrir projeto android/ no Android Studio" -ForegroundColor Gray
Write-Host "   - Build > Generate Signed Bundle / APK" -ForegroundColor Gray
Write-Host ""

$opcao = Read-Host "Escolha uma opcao (1-3)"

if ($opcao -eq "1") {
    Write-Host ""
    Write-Host "Configurando EAS Build..." -ForegroundColor Cyan
    Write-Host ""
    
    # Verificar se eas-cli está instalado
    $easInstalled = npm list -g eas-cli 2>$null
    if (-not $easInstalled) {
        Write-Host "Instalando eas-cli..." -ForegroundColor Yellow
        npm install -g eas-cli
    }
    
    Write-Host ""
    Write-Host "Execute os seguintes comandos:" -ForegroundColor Cyan
    Write-Host "  1. npx eas-cli login" -ForegroundColor White
    Write-Host "  2. npx eas-cli build:configure" -ForegroundColor White
    Write-Host "  3. npx eas-cli build --platform android" -ForegroundColor White
    Write-Host ""
    Write-Host "O APK sera gerado na nuvem e voce pode fazer download!" -ForegroundColor Green
    
} elseif ($opcao -eq "2") {
    Write-Host ""
    Write-Host "Para instalar Android Studio:" -ForegroundColor Cyan
    Write-Host "  1. Baixe: https://developer.android.com/studio" -ForegroundColor White
    Write-Host "  2. Instale Android SDK via Android Studio" -ForegroundColor White
    Write-Host "  3. Configure ANDROID_HOME:" -ForegroundColor White
    Write-Host "     [Environment]::SetEnvironmentVariable('ANDROID_HOME', 'C:\Users\$env:USERNAME\AppData\Local\Android\Sdk', 'User')" -ForegroundColor White
    Write-Host "     [Environment]::SetEnvironmentVariable('Path', [Environment]::GetEnvironmentVariable('Path', 'User') + ';$ANDROID_HOME\platform-tools', 'User')" -ForegroundColor White
    Write-Host "  4. Reinicie o terminal" -ForegroundColor White
    Write-Host "  5. Execute: npx expo run:android --variant release" -ForegroundColor White
    
} elseif ($opcao -eq "3") {
    Write-Host ""
    Write-Host "Para build manual:" -ForegroundColor Cyan
    Write-Host "  1. Abra Android Studio" -ForegroundColor White
    Write-Host "  2. File > Open > Selecione pasta 'android' dentro de totem-frontend" -ForegroundColor White
    Write-Host "  3. Aguarde sincronizar Gradle" -ForegroundColor White
    Write-Host "  4. Build > Generate Signed Bundle / APK" -ForegroundColor White
    Write-Host "  5. Siga o wizard para gerar APK" -ForegroundColor White
    Write-Host ""
    Write-Host "NOTA: Voce pode usar keystore de debug para teste:" -ForegroundColor Yellow
    Write-Host "  Caminho: android\app\debug.keystore" -ForegroundColor White
    Write-Host "  Senha: android" -ForegroundColor White
    
} else {
    Write-Host "Opcao invalida!" -ForegroundColor Red
}

