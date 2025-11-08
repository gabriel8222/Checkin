# ========================================
# CheckIn Express - Iniciar Todos os Servicos Totem
# ========================================

Write-Host "Iniciando todos os servicos do Totem..." -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

# Lista de servicos do totem
$services = @(
    @{ Name = "Session Service"; Path = "session-service"; Port = 5001 },
    @{ Name = "Validation Service"; Path = "validation-service"; Port = 5002 },
    @{ Name = "Facial Service"; Path = "facial-service"; Port = 5003 },
    @{ Name = "Notification Service"; Path = "notification-service"; Port = 5004 },
    @{ Name = "WebSocket Service"; Path = "websocket-service"; Port = 5005 }
)

Write-Host "`nServicos que serao iniciados:" -ForegroundColor Yellow
foreach ($service in $services) {
    Write-Host "   - $($service.Name) (Port $($service.Port))" -ForegroundColor White
}

Write-Host "`nCertifique-se de que:" -ForegroundColor Yellow
Write-Host "   1. PostgreSQL, Redis e RabbitMQ estao rodando" -ForegroundColor White
Write-Host "   2. As dependencias foram instaladas (npm install)" -ForegroundColor White
Write-Host "   3. Python Facial Service esta rodando (porta 8888)" -ForegroundColor White

Write-Host "`nVerificando infraestrutura..." -ForegroundColor Cyan

# Verificar PostgreSQL Totem (porta 5440)
try {
    $pgTest = Test-NetConnection -ComputerName localhost -Port 5440 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($pgTest.TcpTestSucceeded) {
        Write-Host "   OK - PostgreSQL Totem rodando (porta 5440)" -ForegroundColor Green
    } else {
        Write-Host "   ERRO - PostgreSQL Totem nao encontrado na porta 5440" -ForegroundColor Red
        Write-Host "   Execute: docker-compose -f ../../docker-compose.integrated.yml up -d postgres-sessions" -ForegroundColor Yellow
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
        Write-Host "   AVISO - Redis nao encontrado" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   AVISO - Nao foi possivel verificar Redis" -ForegroundColor Yellow
}

# Verificar RabbitMQ
try {
    $rabbitTest = Test-NetConnection -ComputerName localhost -Port 5672 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($rabbitTest.TcpTestSucceeded) {
        Write-Host "   OK - RabbitMQ rodando (porta 5672)" -ForegroundColor Green
    } else {
        Write-Host "   AVISO - RabbitMQ nao encontrado" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   AVISO - Nao foi possivel verificar RabbitMQ" -ForegroundColor Yellow
}

# Verificar Python Facial Service
try {
    $facialTest = Test-NetConnection -ComputerName localhost -Port 8888 -WarningAction SilentlyContinue -ErrorAction Stop
    if ($facialTest.TcpTestSucceeded) {
        Write-Host "   OK - Python Facial Service rodando (porta 8888)" -ForegroundColor Green
    } else {
        Write-Host "   AVISO - Python Facial Service nao encontrado" -ForegroundColor Yellow
        Write-Host "   Execute: docker-compose -f ../../docker-compose.integrated.yml up -d facial-validation-python" -ForegroundColor Yellow
    }
} catch {
    Write-Host "   AVISO - Nao foi possivel verificar Python Facial Service" -ForegroundColor Yellow
}

Write-Host "`nIniciando servicos..." -ForegroundColor Green
Write-Host "Cada servico abrira em uma nova janela" -ForegroundColor White

Start-Sleep -Seconds 2

# Iniciar cada servico em uma nova janela do PowerShell
foreach ($service in $services) {
    $servicePath = Join-Path $baseDir $service.Path
    
    if (Test-Path $servicePath) {
        Write-Host "`nIniciando $($service.Name)..." -ForegroundColor Cyan
        
        $title = "CheckIn Express Totem - $($service.Name)"
        
        # Comando a ser executado
        $command = "cd '$servicePath'; `$host.UI.RawUI.WindowTitle = '$title'; Write-Host '$($service.Name) - Port $($service.Port)' -ForegroundColor Cyan; npm run start:dev"
        
        # Abrir nova janela
        Start-Process powershell -ArgumentList "-NoExit", "-Command", $command
        
        # Aguardar 1 segundo entre cada servico
        Start-Sleep -Seconds 1
    } else {
        Write-Host "   AVISO - Pasta nao encontrada: $servicePath" -ForegroundColor Yellow
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "Todos os servicos do Totem foram iniciados!" -ForegroundColor Green
Write-Host "`nAguarde 30 segundos para todos inicializarem" -ForegroundColor Yellow
Write-Host "`nURLs disponiveis:" -ForegroundColor Cyan
Write-Host "   - Session Service:     http://localhost:5001/api/docs" -ForegroundColor White
Write-Host "   - Validation Service:  http://localhost:5002/api/docs" -ForegroundColor White
Write-Host "   - Facial Service:      http://localhost:5003/api/docs" -ForegroundColor White
Write-Host "   - Notification:        http://localhost:5004/api/docs" -ForegroundColor White
Write-Host "   - WebSocket:           http://localhost:5005" -ForegroundColor White
Write-Host "`nPara iniciar o Frontend do Totem:" -ForegroundColor Yellow
Write-Host "   cd totem-frontend" -ForegroundColor White
Write-Host "   npx expo start --lan" -ForegroundColor White
Write-Host "`nPara parar todos os servicos:" -ForegroundColor Yellow
Write-Host "   Feche todas as janelas do PowerShell" -ForegroundColor White
Write-Host "   Ou execute: Get-Process node | Stop-Process -Force" -ForegroundColor White
Write-Host "`n========================================" -ForegroundColor Cyan
