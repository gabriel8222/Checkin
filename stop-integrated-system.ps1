# Script para parar o sistema integrado

Write-Host "⏹️  Parando sistema integrado..." -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml down

Write-Host ""
Write-Host "✅ Sistema parado!" -ForegroundColor Green
Write-Host ""
Write-Host "💡 Para parar e remover volumes (⚠️ APAGA DADOS):" -ForegroundColor Yellow
Write-Host "   docker-compose -f docker-compose.integrated.yml down -v" -ForegroundColor Gray
Write-Host ""








