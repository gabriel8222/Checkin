# Script para iniciar o sistema integrado (sem migrations)
# Use este script após o setup inicial

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  CheckIn Express - Iniciar Sistema Integrado" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🚀 Iniciando todos os serviços..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml up -d

Write-Host ""
Write-Host "⏳ Aguardando serviços iniciarem (30s)..." -ForegroundColor Yellow
Start-Sleep -Seconds 30

Write-Host ""
docker-compose -f docker-compose.integrated.yml ps

Write-Host ""
Write-Host "✅ Sistema iniciado!" -ForegroundColor Green
Write-Host "   • Web Gateway:   http://localhost:3000" -ForegroundColor White
Write-Host "   • Frontend:      http://localhost:3001" -ForegroundColor White
Write-Host "   • Totem Gateway: http://localhost:8000" -ForegroundColor White
Write-Host ""


