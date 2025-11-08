Write-Host "Limpando e reinstalando dependencias..." -ForegroundColor Green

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
        
        # Limpar node_modules e package-lock.json
        if (Test-Path "node_modules") {
            Write-Host "Limpando node_modules do $service..." -ForegroundColor Cyan
            Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
        }
        
        if (Test-Path "package-lock.json") {
            Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
        }
        
        # Instalar dependencias
        Write-Host "Instalando dependencias do $service..." -ForegroundColor Cyan
        npm install --legacy-peer-deps
        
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



