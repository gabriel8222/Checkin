# ========================================
# CheckIn Express - Iniciar TUDO em Um Terminal
# ========================================

Write-Host "CheckIn Express - Iniciando Sistema Completo" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan

$baseDir = $PSScriptRoot

# 1. Verificar infraestrutura
Write-Host "`n[1/4] Verificando Docker..." -ForegroundColor Yellow
docker ps > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "   ERRO - Docker nao esta rodando" -ForegroundColor Red
    exit 1
}
Write-Host "   OK - Docker rodando" -ForegroundColor Green

# 2. Configurar frontend web
Write-Host "`n[2/4] Configurando frontend web..." -ForegroundColor Yellow
$envContent = "NEXT_PUBLIC_SUPERADMIN_API_URL=http://localhost:4006/api/v1"
$envContent | Out-File -FilePath "hotel-portal-microservices\frontend\.env.local" -Encoding ASCII
Write-Host "   OK - .env.local criado" -ForegroundColor Green

# 3. Instalar concurrently globalmente (se nao tiver)
Write-Host "`n[3/4] Verificando concurrently..." -ForegroundColor Yellow
$hasConcurrently = npm list -g concurrently 2>&1 | Select-String "concurrently@"
if (-not $hasConcurrently) {
    Write-Host "   Instalando concurrently..." -ForegroundColor Cyan
    npm install -g concurrently
}
Write-Host "   OK - concurrently disponivel" -ForegroundColor Green

# 4. Iniciar todos os servicos
Write-Host "`n[4/4] Iniciando servicos..." -ForegroundColor Yellow
Write-Host "   Pressione Ctrl+C para parar TODOS" -ForegroundColor Red
Write-Host "`n========================================" -ForegroundColor Cyan

# Rodar concurrently com todos os servicos
npx concurrently --names "GATEWAY,AUTH,BOOKING,GUEST,FINANCIAL,HOTEL-MGT,SESSION,FACIAL,WEB-FRONT" `
  -c "blue,green,yellow,magenta,cyan,white,blue.bold,green.bold,red.bold" `
  "cd hotel-portal-microservices\gateway && npm run start:dev" `
  "cd hotel-portal-microservices\auth-service && npm run start:dev" `
  "cd hotel-portal-microservices\booking-service && npm run start:dev" `
  "cd hotel-portal-microservices\guest-service && npm run start:dev" `
  "cd hotel-portal-microservices\financial-service && npm run start:dev" `
  "cd hotel-portal-microservices\hotel-management-service && npm run start:dev" `
  "cd CheckInExpress\totem-microservices\session-service && npm run start:dev" `
  "cd CheckInExpress\totem-microservices\facial-service && npm run start:dev" `
  "cd hotel-portal-microservices\frontend && npm run dev"


