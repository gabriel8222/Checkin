# ============================================
# 🔄 Restart CheckIn Express - Docker
# ============================================

param(
    [string]$Service = ""
)

Write-Host "`n=== Restart CheckIn Express (Docker) ===" -ForegroundColor Cyan

if ($Service -eq "") {
    Write-Host "`n🔄 Reiniciando TODOS os serviços..." -ForegroundColor Yellow
    docker-compose -f docker-compose.integrated.yml restart
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ Todos os serviços foram reiniciados!" -ForegroundColor Green
    } else {
        Write-Host "`n❌ Erro ao reiniciar serviços!" -ForegroundColor Red
    }
} else {
    Write-Host "`n🔄 Reiniciando serviço: $Service..." -ForegroundColor Yellow
    docker-compose -f docker-compose.integrated.yml restart $Service
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ Serviço $Service foi reiniciado!" -ForegroundColor Green
    } else {
        Write-Host "`n❌ Erro ao reiniciar serviço $Service!" -ForegroundColor Red
    }
}

Write-Host "`n💡 Ver logs: .\docker-logs.ps1 $Service`n" -ForegroundColor Gray

