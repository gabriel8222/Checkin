# Script para iniciar sem Docker (usando bancos locais)
Write-Host "🏠 Hotel Portal - Modo Local (Sem Docker)" -ForegroundColor Green
Write-Host "=========================================" -ForegroundColor Green

Write-Host "`n📋 Pré-requisitos para modo local:" -ForegroundColor Yellow
Write-Host "1. PostgreSQL instalado localmente" -ForegroundColor White
Write-Host "2. Redis instalado localmente" -ForegroundColor White
Write-Host "3. Criar bancos de dados manualmente" -ForegroundColor White

Write-Host "`n🗄️ Bancos de dados necessários:" -ForegroundColor Cyan
Write-Host "   - auth_db (porta 5432)" -ForegroundColor White
Write-Host "   - booking_db (porta 5432)" -ForegroundColor White
Write-Host "   - guest_db (porta 5432)" -ForegroundColor White
Write-Host "   - payment_db (porta 5432)" -ForegroundColor White
Write-Host "   - notification_db (porta 5432)" -ForegroundColor White
Write-Host "   - hotel_management_db (porta 5432)" -ForegroundColor White
Write-Host "   - communication_db (porta 5432)" -ForegroundColor White
Write-Host "   - consumption_db (porta 5432)" -ForegroundColor White
Write-Host "   - Redis (porta 6379)" -ForegroundColor White

Write-Host "`n🔧 Comandos para criar bancos:" -ForegroundColor Yellow
Write-Host "psql -U postgres -c \"CREATE DATABASE auth_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE booking_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE guest_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE payment_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE notification_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE hotel_management_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE communication_db;\"" -ForegroundColor White
Write-Host "psql -U postgres -c \"CREATE DATABASE consumption_db;\"" -ForegroundColor White

Write-Host "`n📝 Variáveis de ambiente (.env):" -ForegroundColor Cyan
Write-Host "DATABASE_URL_AUTH=postgresql://postgres:password@localhost:5432/auth_db" -ForegroundColor White
Write-Host "DATABASE_URL_BOOKING=postgresql://postgres:password@localhost:5432/booking_db" -ForegroundColor White
Write-Host "DATABASE_URL_GUEST=postgresql://postgres:password@localhost:5432/guest_db" -ForegroundColor White
Write-Host "DATABASE_URL_PAYMENT=postgresql://postgres:password@localhost:5432/payment_db" -ForegroundColor White
Write-Host "DATABASE_URL_NOTIFICATION=postgresql://postgres:password@localhost:5432/notification_db" -ForegroundColor White
Write-Host "DATABASE_URL_HOTEL_MANAGEMENT=postgresql://postgres:password@localhost:5432/hotel_management_db" -ForegroundColor White
Write-Host "DATABASE_URL_COMMUNICATION=postgresql://postgres:password@localhost:5432/communication_db" -ForegroundColor White
Write-Host "DATABASE_URL_CONSUMPTION=postgresql://postgres:password@localhost:5432/consumption_db" -ForegroundColor White
Write-Host "REDIS_URL=redis://localhost:6379" -ForegroundColor White

Write-Host "`n🚀 Após configurar os bancos:" -ForegroundColor Green
Write-Host "npm run dev" -ForegroundColor White

Write-Host "`n💡 Alternativa: Use Docker Desktop" -ForegroundColor Yellow
Write-Host "1. Instale Docker Desktop" -ForegroundColor White
Write-Host "2. Execute: npm run start:databases" -ForegroundColor White
Write-Host "3. Execute: npm run dev" -ForegroundColor White


