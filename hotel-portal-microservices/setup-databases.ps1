Write-Host "Configurando bancos de dados com Prisma migrations..." -ForegroundColor Green

$services = @(
    "auth-service",
    "booking-service", 
    "guest-service",
    "payment-service",
    "notification-service",
    "hotel-management-service",
    "consumption-service",
    "communication-service"
)

$successCount = 0
$errorCount = 0

foreach ($service in $services) {
    Write-Host "Configurando $service..." -ForegroundColor Yellow
    
    if (Test-Path "$service/prisma") {
        Set-Location $service
        
        Write-Host "Gerando cliente Prisma..." -ForegroundColor Cyan
        npx prisma generate
        
        Write-Host "Executando migrations..." -ForegroundColor Cyan
        npx prisma migrate deploy
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "$service configurado com sucesso!" -ForegroundColor Green
            $successCount++
        } else {
            Write-Host "Erro ao configurar $service" -ForegroundColor Red
            $errorCount++
        }
        
        Set-Location ..
    } else {
        Write-Host "$service nao possui pasta prisma - pulando..." -ForegroundColor Yellow
    }
    
    Write-Host ""
}

Write-Host "Configuracao concluida!" -ForegroundColor Green
Write-Host "Servicos configurados com sucesso: $successCount" -ForegroundColor Green
Write-Host "Servicos com erro: $errorCount" -ForegroundColor Red



