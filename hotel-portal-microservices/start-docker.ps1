# Script para iniciar todos os microserviços no Docker
# Execute como administrador se necessário

Write-Host "🐳 Iniciando Hotel Portal Microservices no Docker..." -ForegroundColor Green

# Parar containers existentes (se houver)
Write-Host "🛑 Parando containers existentes..." -ForegroundColor Yellow
docker-compose down

# Remover imagens antigas (opcional)
Write-Host "🗑️ Removendo imagens antigas..." -ForegroundColor Yellow
docker-compose build --no-cache

# Iniciar todos os serviços
Write-Host "🚀 Iniciando todos os serviços..." -ForegroundColor Green
docker-compose up -d

# Aguardar os serviços iniciarem
Write-Host "⏳ Aguardando serviços iniciarem..." -ForegroundColor Blue
Start-Sleep -Seconds 30

# Verificar status dos containers
Write-Host "📊 Status dos containers:" -ForegroundColor Cyan
docker-compose ps

# Verificar logs dos serviços principais
Write-Host "📋 Logs do Gateway:" -ForegroundColor Magenta
docker-compose logs --tail=20 gateway

Write-Host "📋 Logs do Auth Service:" -ForegroundColor Magenta
docker-compose logs --tail=20 auth-service

Write-Host "📋 Logs do Frontend:" -ForegroundColor Magenta
docker-compose logs --tail=20 frontend

Write-Host "✅ Serviços iniciados!" -ForegroundColor Green
Write-Host "🌐 Frontend: http://localhost:3001" -ForegroundColor Cyan
Write-Host "🔗 Gateway API: http://localhost:3000" -ForegroundColor Cyan
Write-Host "📚 Gateway Docs: http://localhost:3000/api/docs" -ForegroundColor Cyan
Write-Host "📊 Grafana: http://localhost:3002 (admin/admin)" -ForegroundColor Cyan
Write-Host "🔍 Prometheus: http://localhost:9090" -ForegroundColor Cyan
Write-Host "🕵️ Jaeger: http://localhost:16686" -ForegroundColor Cyan

Write-Host "`n💡 Para ver logs em tempo real: docker-compose logs -f [service-name]" -ForegroundColor Yellow
Write-Host "💡 Para parar todos os serviços: docker-compose down" -ForegroundColor Yellow



