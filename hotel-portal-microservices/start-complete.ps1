# Script completo para iniciar o Hotel Portal
Write-Host "🏨 Hotel Portal - Iniciando Sistema Completo" -ForegroundColor Green
Write-Host "=============================================" -ForegroundColor Green

# Passo 1: Iniciar bancos de dados
Write-Host "`n🗄️ Passo 1: Iniciando bancos de dados..." -ForegroundColor Cyan
docker-compose up -d postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption redis

Write-Host "⏳ Aguardando bancos de dados..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Verificar se os bancos estão rodando
Write-Host "`n📊 Verificando bancos de dados..." -ForegroundColor Cyan
docker-compose ps postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption redis

# Passo 2: Iniciar microserviços
Write-Host "`n🚀 Passo 2: Iniciando microserviços..." -ForegroundColor Cyan
Write-Host "💡 Execute em outro terminal: npm run dev" -ForegroundColor Yellow

Write-Host "`n✅ Sistema pronto!" -ForegroundColor Green
Write-Host "🌐 URLs:" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "   Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "   Docs: http://localhost:3000/api/docs" -ForegroundColor White

Write-Host "`n📋 Próximos passos:" -ForegroundColor Yellow
Write-Host "1. Execute: npm run dev" -ForegroundColor White
Write-Host "2. Aguarde todos os serviços iniciarem" -ForegroundColor White
Write-Host "3. Acesse: http://localhost:3001" -ForegroundColor White


