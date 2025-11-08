# ============================================
# Script para Ver Logs dos Microservicos
# CheckIn Express - Docker Compose
# ============================================

param(
    [string]$Service = ""
)

Write-Host "`n╔══════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║      CheckIn Express - Logs dos Servicos    ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════╝`n" -ForegroundColor Cyan

if ($Service -eq "") {
    Write-Host "Servicos disponiveis:" -ForegroundColor Yellow
    Write-Host "`nWEB PORTAL:" -ForegroundColor Cyan
    Write-Host "  - gateway" -ForegroundColor White
    Write-Host "  - frontend" -ForegroundColor White
    Write-Host "  - auth-service" -ForegroundColor White
    Write-Host "  - booking-service" -ForegroundColor White
    Write-Host "  - guest-service" -ForegroundColor White
    Write-Host "  - financial-service" -ForegroundColor White
    Write-Host "  - notification-service" -ForegroundColor White
    Write-Host "  - hotel-management-service" -ForegroundColor White
    Write-Host "  - consumption-service" -ForegroundColor White
    Write-Host "  - communication-service" -ForegroundColor White
    
    Write-Host "`nTOTEM MODULE:" -ForegroundColor Cyan
    Write-Host "  - totem-session-service" -ForegroundColor White
    Write-Host "  - totem-validation-service" -ForegroundColor White
    Write-Host "  - totem-facial-service" -ForegroundColor White
    Write-Host "  - totem-notification-service" -ForegroundColor White
    Write-Host "  - totem-websocket-service" -ForegroundColor White
    Write-Host "  - totem-api-gateway" -ForegroundColor White
    
    Write-Host "`nPYTHON:" -ForegroundColor Cyan
    Write-Host "  - facial-validation-python" -ForegroundColor White
    
    Write-Host "`nINFRASTRUCTURE:" -ForegroundColor Cyan
    Write-Host "  - redis" -ForegroundColor White
    Write-Host "  - rabbitmq" -ForegroundColor White
    Write-Host "  - kafka" -ForegroundColor White
    Write-Host "  - zookeeper" -ForegroundColor White
    
    Write-Host "`nDATABASES:" -ForegroundColor Cyan
    Write-Host "  - postgres-auth" -ForegroundColor White
    Write-Host "  - postgres-booking" -ForegroundColor White
    Write-Host "  - postgres-guest" -ForegroundColor White
    Write-Host "  - postgres-financial" -ForegroundColor White
    Write-Host "  - postgres-notification" -ForegroundColor White
    Write-Host "  - postgres-hotel-management" -ForegroundColor White
    Write-Host "  - postgres-communication" -ForegroundColor White
    Write-Host "  - postgres-consumption" -ForegroundColor White
    Write-Host "  - postgres-sessions" -ForegroundColor White
    Write-Host "  - postgres-validations" -ForegroundColor White
    Write-Host "  - postgres-facial" -ForegroundColor White
    
    Write-Host "`nUSO:" -ForegroundColor Yellow
    Write-Host "  .\ver-logs-docker.ps1 -Service <nome-do-servico>" -ForegroundColor White
    Write-Host "`nExemplo:" -ForegroundColor Yellow
    Write-Host "  .\ver-logs-docker.ps1 -Service totem-session-service" -ForegroundColor White
    Write-Host "  .\ver-logs-docker.ps1 -Service booking-service" -ForegroundColor White
    
    Write-Host "`nPara ver logs de TODOS os servicos:" -ForegroundColor Yellow
    Write-Host "  docker-compose logs -f" -ForegroundColor White
    
} else {
    Write-Host "Mostrando logs de: $Service" -ForegroundColor Green
    Write-Host "Pressione Ctrl+C para parar`n" -ForegroundColor Yellow
    docker-compose logs -f $Service
}

Write-Host ""
