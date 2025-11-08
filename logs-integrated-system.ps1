# Script para ver logs do sistema integrado

param(
    [string]$Service = ""
)

Write-Host "==================================================" -ForegroundColor Cyan
Write-Host "  CheckIn Express - Logs do Sistema" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

if ($Service) {
    Write-Host "📋 Mostrando logs de: $Service" -ForegroundColor Yellow
    docker-compose -f docker-compose.integrated.yml logs -f $Service
} else {
    Write-Host "📋 Mostrando logs de todos os serviços" -ForegroundColor Yellow
    Write-Host "   (Use Ctrl+C para sair)" -ForegroundColor Gray
    Write-Host ""
    docker-compose -f docker-compose.integrated.yml logs -f
}


