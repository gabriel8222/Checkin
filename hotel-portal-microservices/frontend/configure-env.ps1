# Script para configurar variaveis de ambiente do frontend web
Write-Host "Configurando variaveis de ambiente do Frontend Web..." -ForegroundColor Cyan

$envContent = @"
# API URLs - Modulo Web
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_GATEWAY_URL=http://localhost:3000

# SuperAdmin API (Hotel Management Service)
NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1

# Servicos Individuais
NEXT_PUBLIC_AUTH_SERVICE_URL=http://localhost:4001/api/v1
NEXT_PUBLIC_BOOKING_SERVICE_URL=http://localhost:4002/api/v1
NEXT_PUBLIC_GUEST_SERVICE_URL=http://localhost:4003/api/v1
NEXT_PUBLIC_FINANCIAL_SERVICE_URL=http://localhost:4004/api/v1
NEXT_PUBLIC_HOTEL_MANAGEMENT_URL=http://localhost:4006/api/v1

# WebSocket
NEXT_PUBLIC_WS_URL=ws://localhost:3000

# Python Facial Service
NEXT_PUBLIC_FACIAL_SERVICE_URL=http://localhost:8888

# Ambiente
NODE_ENV=development
"@

$envContent | Out-File -FilePath ".env.local" -Encoding UTF8

Write-Host "Arquivo .env.local criado com sucesso!" -ForegroundColor Green
Write-Host "`nConfiguracoes aplicadas:" -ForegroundColor Cyan
Write-Host "   - SuperAdmin API: http://localhost:4006/api/v1" -ForegroundColor White
Write-Host "   - Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "`nReinicie o frontend para aplicar as mudancas:" -ForegroundColor Yellow
Write-Host "   Ctrl+C na janela do frontend" -ForegroundColor White
Write-Host "   npm run dev" -ForegroundColor White
