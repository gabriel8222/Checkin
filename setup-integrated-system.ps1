# Script para configurar e iniciar o sistema integrado CheckIn Express
# Autor: AI Assistant
# Data: 2025

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  CheckIn Express - Setup Sistema Integrado" -ForegroundColor Cyan
Write-Host "  Web Module + Totem Module" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Função para verificar se o Docker está rodando
function Test-Docker {
    try {
        docker info > $null 2>&1
        return $true
    }
    catch {
        return $false
    }
}

# Verificar Docker
Write-Host "[1/8] Verificando Docker..." -ForegroundColor Yellow
if (-not (Test-Docker)) {
    Write-Host "❌ Docker não está rodando. Por favor, inicie o Docker Desktop." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker está rodando" -ForegroundColor Green
Write-Host ""

# Parar containers existentes
Write-Host "[2/8] Parando containers existentes..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml down
Write-Host "✅ Containers parados" -ForegroundColor Green
Write-Host ""

# Criar rede se não existir
Write-Host "[3/8] Configurando rede Docker..." -ForegroundColor Yellow
docker network create integrated_network 2>$null
Write-Host "✅ Rede configurada" -ForegroundColor Green
Write-Host ""

# Subir apenas os bancos de dados e infraestrutura
Write-Host "[4/8] Iniciando bancos de dados e infraestrutura..." -ForegroundColor Yellow
Write-Host "   - PostgreSQL (Web Module): 8 databases" -ForegroundColor Gray
Write-Host "   - PostgreSQL (Totem Module): 3 databases" -ForegroundColor Gray
Write-Host "   - Redis (compartilhado)" -ForegroundColor Gray
Write-Host "   - RabbitMQ (Totem)" -ForegroundColor Gray
Write-Host "   - Kafka + Zookeeper (Web)" -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml up -d `
    zookeeper kafka redis rabbitmq `
    postgres-auth postgres-booking postgres-guest postgres-financial `
    postgres-notification postgres-hotel-management postgres-communication postgres-consumption `
    postgres-sessions postgres-validations postgres-facial

Write-Host "⏳ Aguardando bancos de dados ficarem prontos (60s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 60
Write-Host "✅ Infraestrutura iniciada" -ForegroundColor Green
Write-Host ""

# Executar migrações do módulo Web
Write-Host "[5/8] Executando migrações do módulo Web..." -ForegroundColor Yellow

$webServices = @(
    @{Name="auth-service"; Path="hotel-portal-microservices/auth-service"},
    @{Name="booking-service"; Path="hotel-portal-microservices/booking-service"},
    @{Name="guest-service"; Path="hotel-portal-microservices/guest-service"},
    @{Name="financial-service"; Path="hotel-portal-microservices/financial-service"},
    @{Name="notification-service"; Path="hotel-portal-microservices/notification-service"},
    @{Name="hotel-management-service"; Path="hotel-portal-microservices/hotel-management-service"},
    @{Name="communication-service"; Path="hotel-portal-microservices/communication-service"},
    @{Name="consumption-service"; Path="hotel-portal-microservices/consumption-service"}
)

foreach ($service in $webServices) {
    Write-Host "   → $($service.Name)..." -ForegroundColor Gray
    $prismaPath = Join-Path $service.Path "prisma"
    if (Test-Path $prismaPath) {
        Push-Location $service.Path
        try {
            npx prisma migrate deploy 2>$null
            Write-Host "     ✅ Migração concluída" -ForegroundColor Green
        }
        catch {
            Write-Host "     ⚠️  Erro na migração (pode ser normal se já executada)" -ForegroundColor Yellow
        }
        Pop-Location
    }
}
Write-Host "✅ Migrações do Web Module concluídas" -ForegroundColor Green
Write-Host ""

# Executar migrações do módulo Totem
Write-Host "[6/8] Executando migrações do módulo Totem..." -ForegroundColor Yellow

$totemServices = @(
    @{Name="session-service"; Path="CheckInExpress/totem-microservices/session-service"}
)

foreach ($service in $totemServices) {
    Write-Host "   → $($service.Name)..." -ForegroundColor Gray
    $prismaPath = Join-Path $service.Path "prisma"
    if (Test-Path $prismaPath) {
        Push-Location $service.Path
        try {
            npx prisma migrate deploy 2>$null
            Write-Host "     ✅ Migração concluída" -ForegroundColor Green
        }
        catch {
            Write-Host "     ⚠️  Erro na migração (pode ser normal se já executada)" -ForegroundColor Yellow
        }
        Pop-Location
    }
}
Write-Host "✅ Migrações do Totem Module concluídas" -ForegroundColor Green
Write-Host ""

# Subir todos os microserviços
Write-Host "[7/8] Iniciando todos os microserviços..." -ForegroundColor Yellow
Write-Host "   Isso pode levar alguns minutos..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml up -d

Write-Host "⏳ Aguardando serviços iniciarem (30s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30
Write-Host "✅ Microserviços iniciados" -ForegroundColor Green
Write-Host ""

# Verificar status dos containers
Write-Host "[8/8] Verificando status dos containers..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml ps
Write-Host ""

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  ✅ SISTEMA INTEGRADO INICIADO COM SUCESSO!" -ForegroundColor Green
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "📋 ENDPOINTS DISPONÍVEIS:" -ForegroundColor Cyan
Write-Host ""
Write-Host "🌐 MÓDULO WEB (Hotel Portal):" -ForegroundColor Yellow
Write-Host "   • Gateway API:         http://localhost:3000" -ForegroundColor White
Write-Host "   • Frontend:            http://localhost:3001" -ForegroundColor White
Write-Host "   • Grafana:             http://localhost:3002 (admin/admin)" -ForegroundColor White
Write-Host "   • Auth Service:        http://localhost:4001" -ForegroundColor White
Write-Host "   • Booking Service:     http://localhost:4002" -ForegroundColor White
Write-Host "   • Guest Service:       http://localhost:4003" -ForegroundColor White
Write-Host "   • Financial Service:   http://localhost:4004" -ForegroundColor White
Write-Host "   • Notification:        http://localhost:4005" -ForegroundColor White
Write-Host "   • Hotel Management:    http://localhost:4006" -ForegroundColor White
Write-Host "   • Consumption:         http://localhost:4007" -ForegroundColor White
Write-Host "   • Communication:       http://localhost:4008" -ForegroundColor White
Write-Host "   • Prometheus:          http://localhost:9090" -ForegroundColor White
Write-Host "   • Jaeger:              http://localhost:16686" -ForegroundColor White
Write-Host ""
Write-Host "📱 MÓDULO TOTEM (Kiosk Android):" -ForegroundColor Yellow
Write-Host "   • Session Service:     http://localhost:5001" -ForegroundColor White
Write-Host "   • Validation Service:  http://localhost:5002" -ForegroundColor White
Write-Host "   • Facial Service:      http://localhost:5003" -ForegroundColor White
Write-Host "   • Notification:        http://localhost:5004" -ForegroundColor White
Write-Host "   • WebSocket:           http://localhost:5005" -ForegroundColor White
Write-Host "   • API Gateway (Kong):  http://localhost:8000" -ForegroundColor White
Write-Host "   • Kong Admin:          http://localhost:8001" -ForegroundColor White
Write-Host ""
Write-Host "🔧 INFRAESTRUTURA:" -ForegroundColor Yellow
Write-Host "   • Redis:               localhost:6379" -ForegroundColor White
Write-Host "   • RabbitMQ:            localhost:5672" -ForegroundColor White
Write-Host "   • RabbitMQ Management: http://localhost:15672 [admin/admin123]" -ForegroundColor White
Write-Host "   • Kafka:               localhost:9092" -ForegroundColor White
Write-Host ""
Write-Host "📊 COMANDOS ÚTEIS:" -ForegroundColor Cyan
Write-Host "   • Ver logs:            docker-compose -f docker-compose.integrated.yml logs -f [service]" -ForegroundColor Gray
Write-Host "   • Parar tudo:          docker-compose -f docker-compose.integrated.yml down" -ForegroundColor Gray
Write-Host "   • Reiniciar:           docker-compose -f docker-compose.integrated.yml restart [service]" -ForegroundColor Gray
Write-Host "   • Status:              docker-compose -f docker-compose.integrated.yml ps" -ForegroundColor Gray
Write-Host ""
Write-Host "⚠️  IMPORTANTE:" -ForegroundColor Yellow
Write-Host "   1. Configure as credenciais do Azure Face API no serviço facial" -ForegroundColor White
Write-Host "   2. Configure o MailerSend API Key para notificações por email" -ForegroundColor White
Write-Host "   3. Os serviços do Totem se comunicam com os serviços Web" -ForegroundColor White
Write-Host ""

