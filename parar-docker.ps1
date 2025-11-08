# ============================================
# Script para Parar Todos os Microservicos
# CheckIn Express - Docker Compose
# ============================================

Write-Host "`n╔══════════════════════════════════════════════╗" -ForegroundColor Red
Write-Host "║   CheckIn Express - Parando Servicos        ║" -ForegroundColor Red
Write-Host "╚══════════════════════════════════════════════╝`n" -ForegroundColor Red

Write-Host "Parando todos os containers..." -ForegroundColor Yellow
docker-compose down

if ($LASTEXITCODE -eq 0) {
    Write-Host "Todos os servicos foram parados com sucesso!" -ForegroundColor Green
} else {
    Write-Host "Erro ao parar os servicos!" -ForegroundColor Red
}

Write-Host ""
