# ========================================
# CheckIn Express - Iniciar TUDO (Web + Totem)
# ========================================

Write-Host "CheckIn Express - Iniciando Sistema Completo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

Write-Host "`n[1/3] Verificando infraestrutura Docker..." -ForegroundColor Yellow

# Verificar se Docker esta rodando
try {
    docker ps > $null 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK - Docker esta rodando" -ForegroundColor Green
    } else {
        Write-Host "   ERRO - Docker nao esta rodando" -ForegroundColor Red
        Write-Host "   Inicie o Docker Desktop primeiro!" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "   ERRO - Docker nao encontrado" -ForegroundColor Red
    exit 1
}

# Verificar containers essenciais
$essentialContainers = @("postgres-auth", "redis-shared", "rabbitmq", "kafka")
$allRunning = $true

foreach ($container in $essentialContainers) {
    $status = docker ps --filter "name=$container" --format "{{.Names}}"
    if ($status -eq $container) {
        Write-Host "   OK - $container esta rodando" -ForegroundColor Green
    } else {
        Write-Host "   ERRO - $container NAO esta rodando" -ForegroundColor Red
        $allRunning = $false
    }
}

if (-not $allRunning) {
    Write-Host "`nAlguns containers nao estao rodando." -ForegroundColor Yellow
    Write-Host "Deseja iniciar a infraestrutura agora? (S/N)" -ForegroundColor Yellow
    $response = Read-Host
    if ($response -eq "S" -or $response -eq "s") {
        Write-Host "`nIniciando infraestrutura Docker..." -ForegroundColor Cyan
        docker-compose -f docker-compose.integrated.yml up -d postgres-auth postgres-booking postgres-guest postgres-financial postgres-hotel-management postgres-communication postgres-consumption postgres-notification postgres-sessions postgres-validations postgres-facial redis-shared rabbitmq kafka zookeeper facial-validation-python
        Write-Host "   Aguardando 30 segundos para estabilizar..." -ForegroundColor Yellow
        Start-Sleep -Seconds 30
    } else {
        Write-Host "   Cancelado pelo usuario" -ForegroundColor Red
        exit 1
    }
}

Write-Host "`n[2/3] Iniciando servicos do Modulo Web..." -ForegroundColor Yellow

$webServices = @(
    @{ Name = "Gateway"; Path = "hotel-portal-microservices\gateway"; Port = 3000 },
    @{ Name = "Auth Service"; Path = "hotel-portal-microservices\auth-service"; Port = 4001 },
    @{ Name = "Booking Service"; Path = "hotel-portal-microservices\booking-service"; Port = 4002 },
    @{ Name = "Guest Service"; Path = "hotel-portal-microservices\guest-service"; Port = 4003 },
    @{ Name = "Financial Service"; Path = "hotel-portal-microservices\financial-service"; Port = 4004 },
    @{ Name = "Hotel Management"; Path = "hotel-portal-microservices\hotel-management-service"; Port = 4006 }
)

foreach ($service in $webServices) {
    $servicePath = Join-Path $baseDir $service.Path
    if (Test-Path $servicePath) {
        Write-Host "   Iniciando $($service.Name)..." -ForegroundColor Cyan
        $title = "Web - $($service.Name)"
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$servicePath'; `$host.UI.RawUI.WindowTitle = '$title'; npm run start:dev"
        Start-Sleep -Seconds 1
    }
}

# Frontend Web
Write-Host "   Iniciando Frontend Web..." -ForegroundColor Cyan
$frontendPath = Join-Path $baseDir "hotel-portal-microservices\frontend"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$frontendPath'; `$host.UI.RawUI.WindowTitle = 'Web - Frontend'; npm run dev"
Start-Sleep -Seconds 2

Write-Host "`n[3/3] Iniciando servicos do Totem..." -ForegroundColor Yellow

$totemServices = @(
    @{ Name = "Session Service"; Path = "CheckInExpress\totem-microservices\session-service"; Port = 5001 },
    @{ Name = "Validation Service"; Path = "CheckInExpress\totem-microservices\validation-service"; Port = 5002 },
    @{ Name = "Facial Service"; Path = "CheckInExpress\totem-microservices\facial-service"; Port = 5003 },
    @{ Name = "Notification Service"; Path = "CheckInExpress\totem-microservices\notification-service"; Port = 5004 },
    @{ Name = "WebSocket Service"; Path = "CheckInExpress\totem-microservices\websocket-service"; Port = 5005 }
)

foreach ($service in $totemServices) {
    $servicePath = Join-Path $baseDir $service.Path
    if (Test-Path $servicePath) {
        Write-Host "   Iniciando $($service.Name)..." -ForegroundColor Magenta
        $title = "Totem - $($service.Name)"
        Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$servicePath'; `$host.UI.RawUI.WindowTitle = '$title'; npm run start:dev"
        Start-Sleep -Seconds 1
    }
}

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "SISTEMA COMPLETO INICIADO!" -ForegroundColor Green
Write-Host "`nTotal de servicos iniciados:" -ForegroundColor Cyan
Write-Host "   - Modulo Web: 7 servicos" -ForegroundColor White
Write-Host "   - Modulo Totem: 5 servicos" -ForegroundColor White
Write-Host "   - Infraestrutura: Docker 11 containers" -ForegroundColor White

Write-Host "`nAguarde 60 segundos para todos inicializarem completamente" -ForegroundColor Yellow

Write-Host "`nURLs PRINCIPAIS:" -ForegroundColor Cyan
Write-Host "`nModulo Web:" -ForegroundColor Blue
Write-Host "   - Frontend:           http://localhost:3001" -ForegroundColor White
Write-Host "   - Gateway API:        http://localhost:3000" -ForegroundColor White
Write-Host "   - Hotel Management:   http://localhost:4006/api/docs" -ForegroundColor White
Write-Host "   - Guest Service:      http://localhost:4003/api/docs" -ForegroundColor White

Write-Host "`nModulo Totem:" -ForegroundColor Magenta
Write-Host "   - Session Service:    http://localhost:5001/api/docs" -ForegroundColor White
Write-Host "   - Facial Service:     http://localhost:5003/api/docs" -ForegroundColor White

Write-Host "`nPython Facial:" -ForegroundColor Yellow
Write-Host "   - Facial Validation:  http://localhost:8888/docs" -ForegroundColor White

Write-Host "`nPara iniciar o Frontend do Totem:" -ForegroundColor Green
Write-Host "   cd CheckInExpress\totem-microservices\totem-frontend" -ForegroundColor White
Write-Host "   npx expo start --lan" -ForegroundColor White

Write-Host "`nPara parar TODOS os servicos:" -ForegroundColor Red
Write-Host "   Get-Process node | Stop-Process -Force" -ForegroundColor White

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "SISTEMA PRONTO PARA USO!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
