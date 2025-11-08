# Script inteligente que detecta se deve usar Docker ou modo local
Write-Host "🧠 Hotel Portal - Início Inteligente" -ForegroundColor Green
Write-Host "====================================" -ForegroundColor Green

# Verificar se Docker está disponível
$dockerAvailable = $false
try {
    docker info > $null 2>&1
    if ($LASTEXITCODE -eq 0) {
        $dockerAvailable = $true
        Write-Host "✅ Docker detectado e rodando!" -ForegroundColor Green
    }
} catch {
    Write-Host "❌ Docker não disponível" -ForegroundColor Yellow
}

if ($dockerAvailable) {
    Write-Host "`n🐳 Usando Docker..." -ForegroundColor Cyan
    Write-Host "Iniciando bancos de dados via Docker..." -ForegroundColor Yellow
    
    # Iniciar bancos via Docker
    docker-compose up -d postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption redis
    
    Write-Host "⏳ Aguardando bancos iniciarem..." -ForegroundColor Yellow
    Start-Sleep -Seconds 15
    
    Write-Host "✅ Bancos iniciados via Docker!" -ForegroundColor Green
    Write-Host "🚀 Agora execute: npm run dev" -ForegroundColor Cyan
    
} else {
    Write-Host "`n🏠 Usando modo local..." -ForegroundColor Cyan
    Write-Host "⚠️  Docker não disponível. Usando configuração local." -ForegroundColor Yellow
    
    Write-Host "`n📋 Verificando pré-requisitos locais:" -ForegroundColor Yellow
    
    # Verificar PostgreSQL
    try {
        psql --version > $null 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ PostgreSQL detectado" -ForegroundColor Green
        } else {
            Write-Host "❌ PostgreSQL não encontrado" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ PostgreSQL não encontrado" -ForegroundColor Red
    }
    
    # Verificar Redis
    try {
        redis-cli --version > $null 2>&1
        if ($LASTEXITCODE -eq 0) {
            Write-Host "✅ Redis detectado" -ForegroundColor Green
        } else {
            Write-Host "❌ Redis não encontrado" -ForegroundColor Red
        }
    } catch {
        Write-Host "❌ Redis não encontrado" -ForegroundColor Red
    }
    
    Write-Host "`n💡 Para usar modo local:" -ForegroundColor Yellow
    Write-Host "1. Instale PostgreSQL e Redis" -ForegroundColor White
    Write-Host "2. Crie os bancos de dados necessários" -ForegroundColor White
    Write-Host "3. Configure as variáveis de ambiente" -ForegroundColor White
    Write-Host "4. Execute: npm run dev" -ForegroundColor White
    
    Write-Host "`n🔧 Script de ajuda:" -ForegroundColor Cyan
    Write-Host ".\start-local.ps1" -ForegroundColor White
}

Write-Host "`n🌐 URLs do sistema:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "   Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "   Docs: http://localhost:3000/api/docs" -ForegroundColor White


