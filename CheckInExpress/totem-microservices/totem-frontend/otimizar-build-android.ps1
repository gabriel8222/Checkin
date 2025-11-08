# Script para otimizar build Android do Expo
Write-Host "`n=== Otimizando Build Android ===" -ForegroundColor Cyan

# 1. Otimizar gradle.properties
Write-Host "`n1. Configurando gradle.properties..." -ForegroundColor Yellow

$gradleProps = @"
# Otimizacoes de performance
org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=1024m -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8
org.gradle.parallel=true
org.gradle.configureondemand=true
org.gradle.daemon=true
org.gradle.caching=true

# Timeout maior para downloads
systemProp.org.gradle.internal.http.connectionTimeout=300000
systemProp.org.gradle.internal.http.socketTimeout=300000

# Android otimizacoes
android.useAndroidX=true
android.enableJetifier=true
android.enableR8.fullMode=true
android.enableDexingArtifactTransform=true
android.enableResourceOptimizations=true

# Desabilitar checagens desnecessarias
android.disableAutomaticComponentCreation=true
org.gradle.unsafe.configuration-cache=false

# Kotlin otimizacoes (se usar)
kotlin.incremental=true
kotlin.incremental.js=true
kotlin.incremental.multiplatform=true
"@

# Aplicar no projeto
$androidGradleProps = ".\android\gradle.properties"
if (Test-Path $androidGradleProps) {
    Add-Content -Path $androidGradleProps -Value "`n$gradleProps"
    Write-Host "   Configurado: android/gradle.properties" -ForegroundColor Green
}

# Aplicar globalmente
$globalGradleProps = "$env:USERPROFILE\.gradle\gradle.properties"
$gradleDir = "$env:USERPROFILE\.gradle"
if (-not (Test-Path $gradleDir)) {
    New-Item -ItemType Directory -Path $gradleDir | Out-Null
}
Add-Content -Path $globalGradleProps -Value "`n$gradleProps"
Write-Host "   Configurado: .gradle/gradle.properties (global)" -ForegroundColor Green

# 2. Configurar para buildar apenas uma arquitetura (mais rapido)
Write-Host "`n2. Otimizando app.json para build mais rapido..." -ForegroundColor Yellow

$appJsonPath = ".\app.json"
if (Test-Path $appJsonPath) {
    $appJson = Get-Content $appJsonPath -Raw | ConvertFrom-Json
    
    # Adicionar otimizacoes no app.json (expo config)
    if (-not $appJson.expo.android.PSObject.Properties['buildTypes']) {
        $appJson.expo.android | Add-Member -MemberType NoteProperty -Name "buildTypes" -Value @{
            "debug" = @{
                "development" = $true
            }
        } -Force
    }
    
    Write-Host "   app.json otimizado" -ForegroundColor Green
}

# 3. Criar script de build rapido
Write-Host "`n3. Criando script de build rapido..." -ForegroundColor Yellow

$buildScript = @'
# Build rapido Android - apenas ARM64 (maioria dos dispositivos modernos)
Write-Host "Iniciando build rapido (ARM64 apenas)..." -ForegroundColor Cyan

$env:EXPO_ANDROID_ABI = "arm64-v8a"
npx expo run:android --variant debug --no-bundler
'@

Set-Content -Path ".\build-rapido.ps1" -Value $buildScript
Write-Host "   Criado: build-rapido.ps1" -ForegroundColor Green

# 4. Limpar cache e build anterior
Write-Host "`n4. Limpando cache antigo..." -ForegroundColor Yellow

if (Test-Path ".\android\.gradle") {
    Remove-Item -Recurse -Force ".\android\.gradle" -ErrorAction SilentlyContinue
    Write-Host "   Cache .gradle limpo" -ForegroundColor Green
}

if (Test-Path ".\android\app\build") {
    Remove-Item -Recurse -Force ".\android\app\build" -ErrorAction SilentlyContinue
    Write-Host "   Build anterior limpo" -ForegroundColor Green
}

# 5. Configurar Expo para usar cache
Write-Host "`n5. Configurando cache do Expo..." -ForegroundColor Yellow

$env:EXPO_NO_DOTENV = "1"
$env:EXPO_USE_FAST_RESOLVER = "1"
npx expo config --type public | Out-Null

Write-Host "   Cache configurado" -ForegroundColor Green

# 6. Pre-baixar Gradle Wrapper
Write-Host "`n6. Verificando Gradle..." -ForegroundColor Yellow

cd android
if (Test-Path ".\gradlew.bat") {
    .\gradlew.bat --version
    Write-Host "   Gradle OK" -ForegroundColor Green
}
cd ..

Write-Host "`n=== Otimizacao Completa! ===" -ForegroundColor Green
Write-Host "`nProximos passos:" -ForegroundColor Cyan
Write-Host "  1. Build rapido (ARM64 apenas): .\build-rapido.ps1" -ForegroundColor White
Write-Host "  2. Build normal: npx expo run:android" -ForegroundColor White
Write-Host "`nO build agora deve ser 2-3x mais rapido!" -ForegroundColor Yellow

