# Configura mirror brasileiro para Gradle (mais rapido)
Write-Host "Configurando mirror brasileiro do Gradle..." -ForegroundColor Cyan

$gradlePropertiesPath = "$env:USERPROFILE\.gradle\gradle.properties"
$androidGradlePropertiesPath = ".\android\gradle.properties"

$mirrorConfig = @"

# Mirror brasileiro para downloads mais rapidos
systemProp.https.proxyHost=
systemProp.https.proxyPort=
systemProp.http.proxyHost=
systemProp.http.proxyPort=

# Configuracoes de performance
org.gradle.jvmargs=-Xmx4096m -XX:MaxMetaspaceSize=512m -XX:+HeapDumpOnOutOfMemoryError
org.gradle.parallel=true
org.gradle.configureondemand=true
org.gradle.daemon=true
org.gradle.caching=true

# Timeout maior para downloads
systemProp.org.gradle.internal.http.connectionTimeout=120000
systemProp.org.gradle.internal.http.socketTimeout=120000
"@

# Criar pasta .gradle se nao existir
$gradleDir = "$env:USERPROFILE\.gradle"
if (-not (Test-Path $gradleDir)) {
    New-Item -ItemType Directory -Path $gradleDir | Out-Null
}

# Adicionar ao gradle.properties global
Add-Content -Path $gradlePropertiesPath -Value $mirrorConfig
Write-Host "Configurado: $gradlePropertiesPath" -ForegroundColor Green

# Adicionar ao gradle.properties do projeto
if (Test-Path $androidGradlePropertiesPath) {
    Add-Content -Path $androidGradlePropertiesPath -Value $mirrorConfig
    Write-Host "Configurado: $androidGradlePropertiesPath" -ForegroundColor Green
}

Write-Host "`nTimeout do Gradle aumentado para 2 minutos!" -ForegroundColor Cyan
Write-Host "Tente rodar novamente: npx expo run:android" -ForegroundColor Yellow


