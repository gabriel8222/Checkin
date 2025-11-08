# ========================================
# Corrigir variavel de ambiente do Frontend
# ========================================

Write-Host "Corrigindo configuracao do frontend web..." -ForegroundColor Cyan

cd hotel-portal-microservices\frontend

# Criar .env.local COMPLETO com todas as URLs
$envContent = @"
# SuperAdmin API - TODAS as chamadas usam esta URL
NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1

# Gateway (para outras chamadas)
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_GATEWAY_URL=http://localhost:3000

# Servicos individuais (backup)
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

# Deletar arquivo antigo se existir
if (Test-Path ".env.local") {
    Remove-Item ".env.local" -Force
}

# Criar novo arquivo
$envContent | Out-File -FilePath ".env.local" -Encoding ASCII -NoNewline

Write-Host "Arquivo .env.local criado!" -ForegroundColor Green
Write-Host "`nConteudo:" -ForegroundColor Cyan
Get-Content .env.local

Write-Host "`n========================================" -ForegroundColor Yellow
Write-Host "IMPORTANTE: Reinicie o frontend agora!" -ForegroundColor Red
Write-Host "========================================" -ForegroundColor Yellow
Write-Host "`n1. Va na janela do frontend" -ForegroundColor White
Write-Host "2. Pressione Ctrl+C" -ForegroundColor White
Write-Host "3. Execute: npm run dev" -ForegroundColor White
Write-Host "4. Recarregue a pagina no navegador (F5)" -ForegroundColor White
Write-Host "`nOu se preferir, execute agora:" -ForegroundColor Cyan
Write-Host "   npm run dev" -ForegroundColor White

