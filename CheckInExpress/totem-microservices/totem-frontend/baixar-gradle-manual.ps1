# Script para baixar Gradle manualmente
Write-Host "Baixando Gradle 8.14.3 manualmente..." -ForegroundColor Cyan

$gradleVersion = "8.14.3"
$gradleUrl = "https://services.gradle.org/distributions/gradle-$gradleVersion-bin.zip"
$gradleHome = "$env:USERPROFILE\.gradle\wrapper\dists\gradle-$gradleVersion-bin"
$gradleZip = "$env:TEMP\gradle-$gradleVersion-bin.zip"

# Criar pasta
New-Item -ItemType Directory -Force -Path $gradleHome | Out-Null

Write-Host "Baixando de: $gradleUrl" -ForegroundColor Yellow
Write-Host "Salvando em: $gradleZip" -ForegroundColor Yellow

try {
    # Baixar com timeout maior
    $client = New-Object System.Net.WebClient
    $client.DownloadFile($gradleUrl, $gradleZip)
    
    Write-Host "Download concluido! Extraindo..." -ForegroundColor Green
    
    # Extrair
    Expand-Archive -Path $gradleZip -DestinationPath $gradleHome -Force
    
    Write-Host "Gradle instalado com sucesso!" -ForegroundColor Green
    Write-Host "Local: $gradleHome" -ForegroundColor Cyan
    
    # Limpar
    Remove-Item $gradleZip -Force
    
} catch {
    Write-Host "Erro ao baixar: $_" -ForegroundColor Red
    Write-Host "`nTente baixar manualmente de:" -ForegroundColor Yellow
    Write-Host $gradleUrl -ForegroundColor White
}


