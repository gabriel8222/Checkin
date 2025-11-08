# ========================================
# CheckIn Express - Iniciar ESSENCIAIS em Um Terminal
# (Apenas os servicos necessarios para funcionar)
# ========================================

Write-Host "CheckIn Express - Iniciando Servicos Essenciais" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

# Configurar frontend web
Write-Host "`nConfigurando frontend..." -ForegroundColor Yellow
$envContent = "NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1"
$envContent | Out-File -FilePath "hotel-portal-microservices\frontend\.env.local" -Encoding ASCII
Write-Host "OK - .env.local criado" -ForegroundColor Green

Write-Host "`nIniciando servicos essenciais..." -ForegroundColor Green
Write-Host "Pressione Ctrl+C para parar TODOS" -ForegroundColor Red
Write-Host "`n========================================" -ForegroundColor Cyan

# Rodar apenas os servicos essenciais
npx concurrently --names "HOTEL-MGT,SESSION,WEB-FRONT" `
  -c "yellow.bold,blue.bold,red.bold" `
  "cd hotel-portal-microservices\hotel-management-service && npm run start:dev" `
  "cd CheckInExpress\totem-microservices\session-service && npm run start:dev" `
  "cd hotel-portal-microservices\frontend && npm run dev"


