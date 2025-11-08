# ========================================
# CheckIn Express - Iniciar Todos os Servicos Web
# ========================================

Write-Host "Iniciando todos os servicos do Hotel Portal..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

# Lista de servicos e suas portas
$services = @(
    @{ Name = "Gateway"; Path = "gateway"; Port = 3000 },
    @{ Name = "Auth Service"; Path = "auth-service"; Port = 4001 },
    @{ Name = "Booking Service"; Path = "booking-service"; Port = 4002 },
    @{ Name = "Guest Service"; Path = "guest-service"; Port = 4003 },
    @{ Name = "Financial Service"; Path = "financial-service"; Port = 4004 },
    @{ Name = "Notification Service"; Path = "notification-service"; Port = 4005 },
    @{ Name = "Hotel Management"; Path = "hotel-management-service"; Port = 4006 },
    @{ Name = "Consumption Service"; Path = "consumption-service"; Port = 4007 },
    @{ Name = "Communication Service"; Path = "communication-service"; Port = 4008 },
    @{ Name = "Frontend Web"; Path = "frontend"; Port = 3001 }
)

Write-Host "`nServicos que serao iniciados:" -ForegroundColor Yellow
foreach ($service in $services) {
    Write-Host "   - $($service.Name) (Port $($service.Port))" -ForegroundColor White
}

Write-Host "`nCertifique-se de que:" -ForegroundColor Yellow
Write-Host "   1. PostgreSQL, Redis, RabbitMQ e Kafka estao rodando" -ForegroundColor White
Write-Host "   2. As dependencias foram instaladas (npm install)" -ForegroundColor White

Write-Host "`nVerificando bancos de dados..." -ForegroundColor Cyan

# Verificar PostgreSQL
try {
    $pgTest = Test-NetConnection -ComputerName localhost -Port 5432 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($pgTest.TcpTestSucceeded) {
        Write-Host "   OK - PostgreSQL rodando (porta 5432)" -ForegroundColor Green
    } else {
        Write-Host "   ERRO - PostgreSQL nao encontrado na porta 5432" -ForegroundColor Red
        Write-Host "   Execute: docker-compose -f ../docker-compose.integrated.yml up -d" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "   AVISO - Nao foi possivel verificar PostgreSQL" -ForegroundColor Yellow
}

# Verificar Redis
try {
    $redisTest = Test-NetConnection -ComputerName localhost -Port 6379 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($redisTest.TcpTestSucceeded) {
        Write-Host "   OK - Redis rodando (porta 6379)" -ForegroundColor Green
    } else {
        Write-Host "   AVISO - Redis nao encontrado na porta 6379" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   AVISO - Nao foi possivel verificar Redis" -ForegroundColor Yellow
}

Write-Host "`nIniciando servicos..." -ForegroundColor Green
Write-Host "Cada servico abrira em uma nova janela" -ForegroundColor White

Start-Sleep -Seconds 2

# Iniciar cada servico em uma nova janela do PowerShell
foreach ($service in $services) {
    $servicePath = Join-Path $baseDir $service.Path
    
    if (Test-Path $servicePath) {
        Write-Host "`nIniciando $($service.Name)..." -ForegroundColor Cyan
        
        $title = "CheckIn Express - $($service.Name)"
        
        # Comando a ser executado
        if ($service.Name -eq "Frontend Web") {
            $command = "cd '$servicePath'; Write-Host 'Frontend Web - Port $($service.Port)' -ForegroundColor Cyan; npm run dev"
        } else {
            $command = "cd '$servicePath'; Write-Host '$($service.Name) - Port $($service.Port)' -ForegroundColor Cyan; npm run start:dev"
        }
        
        # Abrir nova janela
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$servicePath'; `$host.UI.RawUI.WindowTitle = '$title'; $command"
        
        # Aguardar 1 segundo entre cada servico
        Start-Sleep -Seconds 1
    } else {
        Write-Host "   AVISO - Pasta nao encontrada: $servicePath" -ForegroundColor Yellow
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Todos os servicos foram iniciados!" -ForegroundColor Green
Write-Host "`nAguarde 30 segundos para todos inicializarem" -ForegroundColor Yellow
Write-Host "`nURLs disponiveis:" -ForegroundColor Cyan
Write-Host "   - Gateway API:        http://localhost:3000" -ForegroundColor White
Write-Host "   - Frontend Web:       http://localhost:3001" -ForegroundColor White
Write-Host "   - Auth Service:       http://localhost:4001/api/docs" -ForegroundColor White
Write-Host "   - Booking Service:    http://localhost:4002/api/docs" -ForegroundColor White
Write-Host "   - Guest Service:      http://localhost:4003/api/docs" -ForegroundColor White
Write-Host "   - Financial Service:  http://localhost:4004/api/docs" -ForegroundColor White
Write-Host "   - Hotel Management:   http://localhost:4006/api/docs" -ForegroundColor White
Write-Host "`nPara parar todos os servicos:" -ForegroundColor Yellow
Write-Host "   Feche todas as janelas do PowerShell" -ForegroundColor White
Write-Host "   Ou execute: Get-Process node | Stop-Process -Force" -ForegroundColor White
Write-Host "`n========================================" -ForegroundColor Cyan
