# Script para iniciar apenas os bancos de dados e Redis
Write-Host "🗄️ Iniciando Bancos de Dados e Redis..." -ForegroundColor Green

# Verificar se Docker está rodando
Write-Host "🔍 Verificando Docker..." -ForegroundColor Yellow
try {
    docker info > $null 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Docker não está rodando!" -ForegroundColor Red
        Write-Host "💡 Inicie o Docker Desktop primeiro" -ForegroundColor Yellow
        Write-Host "💡 Ou use bancos de dados locais (PostgreSQL + Redis)" -ForegroundColor Yellow
        exit 1
    }
    Write-Host "✅ Docker está rodando!" -ForegroundColor Green
} catch {
    Write-Host "❌ Docker não encontrado!" -ForegroundColor Red
    Write-Host "💡 Instale Docker Desktop: https://www.docker.com/products/docker-desktop/" -ForegroundColor Yellow
    exit 1
}

# Iniciar apenas os bancos de dados e Redis
Write-Host "🚀 Iniciando bancos de dados..." -ForegroundColor Cyan
docker-compose up -d postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption redis

Write-Host "⏳ Aguardando bancos de dados iniciarem..." -ForegroundColor Yellow
Start-Sleep -Seconds 10

Write-Host "📊 Status dos bancos de dados:" -ForegroundColor Cyan
docker-compose ps postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption redis

Write-Host "✅ Bancos de dados iniciados!" -ForegroundColor Green
Write-Host "💡 Agora você pode executar: npm run dev" -ForegroundColor Yellow
