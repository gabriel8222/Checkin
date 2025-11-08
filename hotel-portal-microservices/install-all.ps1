Write-Host "Instalando dependencias dos microservicos..." -ForegroundColor Green

$services = @(
    "auth-service",
    "booking-service", 
    "guest-service",
    "payment-service",
    "notification-service",
    "hotel-management-service",
    "consumption-service",
    "communication-service",
    "gateway",
    "frontend"
)

$successCount = 0
$errorCount = 0

foreach ($service in $services) {
    Write-Host "Processando $service..." -ForegroundColor Yellow
    
    $packageJsonPath = "$service/package.json"
    
    if (Test-Path $packageJsonPath) {
        Set-Location $service
        Write-Host "Instalando dependencias do $service..." -ForegroundColor Cyan
        
        & "C:\Program Files\nodejs\npm.cmd" install --legacy-peer-deps
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "$service concluido com sucesso!" -ForegroundColor Green
            $successCount++
        } else {
            Write-Host "Erro ao instalar $service" -ForegroundColor Red
            $errorCount++
        }
        
        Set-Location ..
    } else {
        Write-Host "$service nao possui package.json - pulando..." -ForegroundColor Yellow
    }
    
    Write-Host ""
}

Write-Host "Instalacao concluida!" -ForegroundColor Green
Write-Host "Servicos instalados com sucesso: $successCount" -ForegroundColor Green
Write-Host "Servicos com erro: $errorCount" -ForegroundColor Red



