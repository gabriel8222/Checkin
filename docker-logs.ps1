# ============================================
# 📋 Ver Logs - CheckIn Express Docker
# ============================================

param(
    [string]$Service = ""
)

Write-Host "`n=== Logs CheckIn Express (Docker) ===" -ForegroundColor Cyan

if ($Service -eq "") {
    Write-Host "`nSelecione um serviço ou pressione ENTER para ver todos:`n" -ForegroundColor Yellow
    
    Write-Host "🌐 PORTAL:" -ForegroundColor Cyan
    Write-Host "  1. gateway" -ForegroundColor White
    Write-Host "  2. frontend" -ForegroundColor White
    Write-Host "  3. auth-service" -ForegroundColor White
    Write-Host "  4. booking-service" -ForegroundColor White
    Write-Host "  5. guest-service" -ForegroundColor White
    
    Write-Host "`n📱 TOTEM:" -ForegroundColor Cyan
    Write-Host "  6. totem-session-service" -ForegroundColor White
    Write-Host "  7. totem-validation-service" -ForegroundColor White
    Write-Host "  8. totem-facial-service" -ForegroundColor White
    
    Write-Host "`n🔧 INFRAESTRUTURA:" -ForegroundColor Cyan
    Write-Host "  9. redis" -ForegroundColor White
    Write-Host " 10. rabbitmq" -ForegroundColor White
    Write-Host " 11. postgres-booking" -ForegroundColor White
    
    Write-Host "`n🐍 PYTHON:" -ForegroundColor Cyan
    Write-Host " 12. facial-validation-python" -ForegroundColor White
    
    Write-Host "`n" -NoNewline
    $choice = Read-Host "Digite o número do serviço ou ENTER para todos"
    
    switch ($choice) {
        "1" { $Service = "gateway" }
        "2" { $Service = "frontend" }
        "3" { $Service = "auth-service" }
        "4" { $Service = "booking-service" }
        "5" { $Service = "guest-service" }
        "6" { $Service = "totem-session-service" }
        "7" { $Service = "totem-validation-service" }
        "8" { $Service = "totem-facial-service" }
        "9" { $Service = "redis" }
        "10" { $Service = "rabbitmq" }
        "11" { $Service = "postgres-booking" }
        "12" { $Service = "facial-validation-python" }
        default { $Service = "" }
    }
}

Write-Host "`n📋 Exibindo logs..." -ForegroundColor Cyan
Write-Host "Pressione Ctrl+C para sair`n" -ForegroundColor Gray

if ($Service -eq "") {
    docker-compose -f docker-compose.integrated.yml logs -f --tail=100
} else {
    docker-compose -f docker-compose.integrated.yml logs -f --tail=100 $Service
}

