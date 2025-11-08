Write-Host "Configurando bancos de dados para servicos funcionais..." -ForegroundColor Green

# Serviços que funcionaram (sem erros de schema)
$workingServices = @(
    "auth-service",
    "notification-service", 
    "communication-service"
)

$successCount = 0
$errorCount = 0

foreach ($service in $workingServices) {
    Write-Host "Configurando $service..." -ForegroundColor Yellow
    
    if (Test-Path "$service/prisma") {
        Set-Location $service
        
        Write-Host "Criando migration inicial..." -ForegroundColor Cyan
        npx prisma migrate dev --name init
        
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



