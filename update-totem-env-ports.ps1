# Script para atualizar portas nos arquivos .env do modulo totem

Write-Host "Atualizando portas nos arquivos .env do Totem..." -ForegroundColor Yellow

# Session Service
$sessionEnv = "CheckInExpress/totem-microservices/session-service/.env"
if (Test-Path $sessionEnv) {
    (Get-Content $sessionEnv) -replace 'DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/sessions_db', 'DATABASE_URL=postgresql://postgres:postgres123@localhost:5440/sessions_db' | Set-Content $sessionEnv
    Write-Host "OK - Session Service atualizado (porta 5440)" -ForegroundColor Green
}

# Validation Service
$validationEnv = "CheckInExpress/totem-microservices/validation-service/.env"
if (Test-Path $validationEnv) {
    (Get-Content $validationEnv) -replace 'DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/validations_db', 'DATABASE_URL=postgresql://postgres:postgres123@localhost:5441/validations_db' | Set-Content $validationEnv
    Write-Host "OK - Validation Service atualizado (porta 5441)" -ForegroundColor Green
}

# Facial Service
$facialEnv = "CheckInExpress/totem-microservices/facial-service/.env"
if (Test-Path $facialEnv) {
    (Get-Content $facialEnv) -replace 'MOBILE_APP_DATABASE_URL=postgresql://postgres:postgres123@localhost:5432/checkin_express', 'MOBILE_APP_DATABASE_URL=postgresql://postgres:postgres123@localhost:5442/facial_db' | Set-Content $facialEnv
    Write-Host "OK - Facial Service atualizado (porta 5442)" -ForegroundColor Green
}

# Frontend Totem
$frontendEnv = "CheckInExpress/totem-microservices/totem-frontend/.env"
if (Test-Path $frontendEnv) {
    $content = Get-Content $frontendEnv -Raw
    $content = $content -replace 'SESSION_SERVICE_URL=http://localhost:3001', 'SESSION_SERVICE_URL=http://localhost:5001'
    $content = $content -replace 'VALIDATION_SERVICE_URL=http://localhost:3002', 'VALIDATION_SERVICE_URL=http://localhost:5002'
    $content = $content -replace 'FACIAL_SERVICE_URL=http://localhost:3003', 'FACIAL_SERVICE_URL=http://localhost:5003'
    $content = $content -replace 'NOTIFICATION_SERVICE_URL=http://localhost:3004', 'NOTIFICATION_SERVICE_URL=http://localhost:5004'
    $content = $content -replace 'WEBSOCKET_SERVICE_URL=http://localhost:3005', 'WEBSOCKET_SERVICE_URL=http://localhost:5005'
    $content = $content -replace 'WS_URL=ws://localhost:3005', 'WS_URL=ws://localhost:5005'
    Set-Content $frontendEnv $content
    Write-Host "OK - Totem Frontend atualizado (portas 5001-5005)" -ForegroundColor Green
}

Write-Host ""
Write-Host "Todas as portas foram atualizadas!" -ForegroundColor Green
Write-Host ""
Write-Host "Novas portas do Totem:" -ForegroundColor Cyan
Write-Host "   - Session Service:    5001" -ForegroundColor White
Write-Host "   - Validation Service: 5002" -ForegroundColor White
Write-Host "   - Facial Service:     5003" -ForegroundColor White
Write-Host "   - Notification:       5004" -ForegroundColor White
Write-Host "   - WebSocket:          5005" -ForegroundColor White
Write-Host "   - PostgreSQL:         5440-5442" -ForegroundColor White
Write-Host ""
