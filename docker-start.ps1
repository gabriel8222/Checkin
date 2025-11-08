# ============================================
# 🚀 Iniciar CheckIn Express - Docker Completo
# ============================================

Write-Host "`n=== CheckIn Express - Inicialização Docker Completa ===" -ForegroundColor Cyan
Write-Host "Iniciando todos os microserviços (Totem + Portal)" -ForegroundColor Green

# 1. Verificar se Docker está rodando
Write-Host "`n📊 Verificando Docker..." -ForegroundColor Yellow
$dockerRunning = docker info 2>$null
if (!$dockerRunning) {
    Write-Host "❌ Docker não está rodando! Inicie o Docker Desktop primeiro." -ForegroundColor Red
    exit 1
}
Write-Host "✅ Docker está rodando!" -ForegroundColor Green

# 2. Parar containers antigos (se houver)
Write-Host "`n🛑 Parando containers antigos..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml down 2>$null

# 3. Limpar volumes órfãos (opcional - pergunte ao usuário)
$cleanVolumes = Read-Host "`n⚠️  Deseja limpar volumes órfãos? (Isso NÃO remove os dados do banco) (s/N)"
if ($cleanVolumes -eq "s" -or $cleanVolumes -eq "S") {
    Write-Host "🧹 Limpando volumes órfãos..." -ForegroundColor Yellow
    docker volume prune -f
}

# 4. Build das imagens
Write-Host "`n🔨 Buildando imagens Docker..." -ForegroundColor Cyan
Write-Host "Isso pode demorar na primeira vez (5-10 minutos)..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml build --parallel

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Erro no build das imagens!" -ForegroundColor Red
    exit 1
}

Write-Host "`n✅ Build concluído!" -ForegroundColor Green

# 5. Iniciar containers
Write-Host "`n🚀 Iniciando containers..." -ForegroundColor Cyan
docker-compose -f docker-compose.integrated.yml up -d

if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ Erro ao iniciar containers!" -ForegroundColor Red
    exit 1
}

# 6. Aguardar serviços ficarem prontos
Write-Host "`n⏳ Aguardando serviços iniciarem (60 segundos)..." -ForegroundColor Yellow
Start-Sleep -Seconds 60

# 7. Executar migrations
Write-Host "`n📊 Executando migrations..." -ForegroundColor Cyan

Write-Host "  → Session Service (Totem)..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml exec -T totem-session-service npx prisma migrate deploy 2>$null

Write-Host "  → Booking Service (Portal)..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml exec -T booking-service npx prisma migrate deploy 2>$null

Write-Host "  → Auth Service (Portal)..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml exec -T auth-service npx prisma migrate deploy 2>$null

Write-Host "  → Guest Service (Portal)..." -ForegroundColor Gray
docker-compose -f docker-compose.integrated.yml exec -T guest-service npx prisma migrate deploy 2>$null

Write-Host "`n✅ Migrations concluídas!" -ForegroundColor Green

# 8. Seed dos dados (opcional)
$runSeed = Read-Host "`n🌱 Deseja popular o banco com dados de teste? (s/N)"
if ($runSeed -eq "s" -or $runSeed -eq "S") {
    Write-Host "`n🌱 Populando banco de dados..." -ForegroundColor Cyan
    
    Write-Host "  → Booking Service..." -ForegroundColor Gray
    docker-compose -f docker-compose.integrated.yml exec -T booking-service npx prisma db seed 2>$null
    
    Write-Host "`n✅ Seed concluído!" -ForegroundColor Green
}

# 9. Verificar status dos serviços
Write-Host "`n📊 Status dos serviços:" -ForegroundColor Cyan
docker-compose -f docker-compose.integrated.yml ps

# 10. Exibir informações de acesso
Write-Host "`n`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║     ✅ CheckIn Express Iniciado com Sucesso! ✅       ║" -ForegroundColor Green
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "🌐 PORTAL DOS HOTÉIS:" -ForegroundColor Cyan
Write-Host "  • Frontend:       http://localhost:3001" -ForegroundColor White
Write-Host "  • API Gateway:    http://localhost:3000" -ForegroundColor White
Write-Host "  • API Docs:       http://localhost:3000/api/docs`n" -ForegroundColor White

Write-Host "📱 TOTEM (KIOSK):" -ForegroundColor Cyan
Write-Host "  • Session API:    http://localhost:5001" -ForegroundColor White
Write-Host "  • Validation API: http://localhost:5002" -ForegroundColor White
Write-Host "  • Facial API:     http://localhost:5003" -ForegroundColor White
Write-Host "  • Kong Gateway:   http://localhost:8000`n" -ForegroundColor White

Write-Host "🔧 INFRAESTRUTURA:" -ForegroundColor Cyan
Write-Host "  • Grafana:        http://localhost:3002 (admin/admin)" -ForegroundColor White
Write-Host "  • Prometheus:     http://localhost:9090" -ForegroundColor White
Write-Host "  • Jaeger:         http://localhost:16686" -ForegroundColor White
Write-Host "  • RabbitMQ:       http://localhost:15672 (admin/admin123)`n" -ForegroundColor White

Write-Host "🐍 PYTHON FACIAL:" -ForegroundColor Cyan
Write-Host "  • Facial Service: http://localhost:8888`n" -ForegroundColor White

Write-Host "📊 COMANDOS ÚTEIS:" -ForegroundColor Yellow
Write-Host "  • Ver logs:       .\docker-logs.ps1" -ForegroundColor Gray
Write-Host "  • Parar tudo:     .\docker-stop.ps1" -ForegroundColor Gray
Write-Host "  • Restart:        .\docker-restart.ps1`n" -ForegroundColor Gray

Write-Host "═══════════════════════════════════════════════════════`n" -ForegroundColor Green

