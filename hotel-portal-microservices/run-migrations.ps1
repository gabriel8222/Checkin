Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Executando Migrations - CheckIn Express" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/8] Executando migration do auth-service..." -ForegroundColor Yellow
Set-Location auth-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do auth-service!"
    }
} catch {
    Write-Host "Erro na migration do auth-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[2/8] Executando migration do booking-service..." -ForegroundColor Yellow
Set-Location booking-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do booking-service!"
    }
} catch {
    Write-Host "Erro na migration do booking-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[3/8] Executando migration do guest-service..." -ForegroundColor Yellow
Set-Location guest-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do guest-service!"
    }
} catch {
    Write-Host "Erro na migration do guest-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[4/8] Executando migration do payment-service..." -ForegroundColor Yellow
Set-Location payment-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do payment-service!"
    }
} catch {
    Write-Host "Erro na migration do payment-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[5/8] Executando migration do notification-service..." -ForegroundColor Yellow
Set-Location notification-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do notification-service!"
    }
} catch {
    Write-Host "Erro na migration do notification-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[6/8] Executando migration do hotel-management-service..." -ForegroundColor Yellow
Set-Location hotel-management-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do hotel-management-service!"
    }
} catch {
    Write-Host "Erro na migration do hotel-management-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[7/8] Executando migration do consumption-service..." -ForegroundColor Yellow
Set-Location consumption-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do consumption-service!"
    }
} catch {
    Write-Host "Erro na migration do consumption-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "[8/8] Executando migration do communication-service..." -ForegroundColor Yellow
Set-Location communication-service
try {
    npx prisma migrate dev --name init
    if ($LASTEXITCODE -ne 0) {
        throw "Erro na migration do communication-service!"
    }
} catch {
    Write-Host "Erro na migration do communication-service: $($_.Exception.Message)" -ForegroundColor Red
    exit 1
}
Set-Location ..
Write-Host ""

Write-Host "========================================" -ForegroundColor Green
Write-Host "  Migrations Concluidas!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Todas as tabelas foram criadas nos bancos de dados:" -ForegroundColor White
Write-Host "- auth_db (auth-service)" -ForegroundColor White
Write-Host "- booking_db (booking-service)" -ForegroundColor White
Write-Host "- guest_db (guest-service)" -ForegroundColor White
Write-Host "- payment_db (payment-service)" -ForegroundColor White
Write-Host "- notification_db (notification-service)" -ForegroundColor White
Write-Host "- hotel_management_db (hotel-management-service)" -ForegroundColor White
Write-Host "- consumption_db (consumption-service)" -ForegroundColor White
Write-Host "- communication_db (communication-service)" -ForegroundColor White
Write-Host ""
Write-Host "Agora voce pode executar os servicos!" -ForegroundColor Green
Write-Host ""
Read-Host "Pressione Enter para continuar"

