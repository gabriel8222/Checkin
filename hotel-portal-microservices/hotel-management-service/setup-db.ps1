# Script para configurar o banco de dados do Hotel Management Service
Write-Host "🏨 Setup Hotel Management Service Database" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# 1. Verificar se o PostgreSQL está rodando
Write-Host "`n[1/4] Verificando PostgreSQL..." -ForegroundColor Yellow
try {
    $pg = Test-NetConnection -ComputerName localhost -Port 5437 -WarningAction SilentlyContinue
    if ($pg.TcpTestSucceeded) {
        Write-Host "✅ PostgreSQL está rodando (porta 5437)" -ForegroundColor Green
    } else {
        Write-Host "❌ PostgreSQL não está rodando na porta 5437" -ForegroundColor Red
        Write-Host "   Execute: docker-compose -f docker-compose.integrated.yml up -d postgres-hotel-management" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "⚠️  Não foi possível verificar PostgreSQL" -ForegroundColor Yellow
}

# 2. Gerar Prisma Client
Write-Host "`n[2/4] Gerando Prisma Client..." -ForegroundColor Yellow
npm run prisma:generate

# 3. Executar migrações
Write-Host "`n[3/4] Executando migrações..." -ForegroundColor Yellow
npm run prisma:migrate

# 4. Executar seed
Write-Host "`n[4/4] Populando banco de dados (seed)..." -ForegroundColor Yellow
npm run prisma:seed

Write-Host "`n=========================================" -ForegroundColor Cyan
Write-Host "✅ Setup concluído com sucesso!" -ForegroundColor Green
Write-Host "`n📊 Banco de dados populado com:" -ForegroundColor Cyan
Write-Host "   - 3 hotéis (SP, RJ, Brasília)" -ForegroundColor White
Write-Host "   - ~90 quartos" -ForegroundColor White
Write-Host "   - 1 usuário admin" -ForegroundColor White
Write-Host "`n🚀 Agora você pode iniciar o serviço:" -ForegroundColor Yellow
Write-Host "   npm run start:dev" -ForegroundColor White


