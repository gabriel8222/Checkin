# ============================================
# 🛑 Parar CheckIn Express - Docker Completo
# ============================================

Write-Host "`n=== Parando CheckIn Express (Docker) ===" -ForegroundColor Cyan

# Parar todos os containers
Write-Host "`n🛑 Parando todos os containers..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml down

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ Todos os serviços foram parados com sucesso!" -ForegroundColor Green
} else {
    Write-Host "`n❌ Erro ao parar os serviços!" -ForegroundColor Red
}

Write-Host "`n💡 Dica: Para remover também os volumes (CUIDADO - remove dados):" -ForegroundColor Yellow
Write-Host "   docker-compose -f docker-compose.integrated.yml down -v`n" -ForegroundColor Gray

