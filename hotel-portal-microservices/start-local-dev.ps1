# Hotel Portal Microservices - Desenvolvimento Local
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Hotel Portal Microservices - Local" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""

Write-Host "[1/4] Parando containers Docker..." -ForegroundColor Yellow
docker-compose down 2>$null

Write-Host "[2/4] Verificando dependencias..." -ForegroundColor Yellow
Write-Host "Verificando Node.js..."
node --version
Write-Host "Verificando npm..."
npm --version

Write-Host "[3/4] Instalando dependencias..." -ForegroundColor Yellow
Write-Host "Instalando dependencias do Gateway (Backend)..."
Set-Location gateway
npm install
Write-Host ""

Write-Host "Instalando dependencias do Frontend..."
Set-Location ../frontend
npm install
Write-Host ""

Write-Host "[4/4] Configurando variaveis de ambiente..." -ForegroundColor Yellow
Write-Host "Criando arquivo .env para Gateway..."
Set-Location ../gateway
if (!(Test-Path .env)) {
    @"
DATABASE_URL="postgresql://postgres:password@localhost:5432/checkin_app?schema=public"
JWT_SECRET="your-super-secret-jwt-key-here-change-in-production"
JWT_REFRESH_SECRET="your-super-secret-refresh-key-here-change-in-production"
JWT_EXPIRES_IN="1h"
JWT_REFRESH_EXPIRES_IN="7d"
CORS_ORIGIN="http://localhost:3000,http://localhost:3001"
NODE_ENV="development"
PORT=3000
FRONTEND_URL="http://localhost:3001"
REDIS_URL="redis://localhost:6379"
KAFKA_BROKER="localhost:9092"
JAEGER_ENDPOINT="http://localhost:14268/api/traces"
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "Arquivo .env criado para Gateway" -ForegroundColor Green
}

Write-Host "Criando arquivo .env para Frontend..."
Set-Location ../frontend
if (!(Test-Path .env)) {
    @"
NEXT_PUBLIC_API_URL=http://localhost:3000/api/v1
NEXT_PUBLIC_WS_URL=ws://localhost:3000
NODE_ENV=development
"@ | Out-File -FilePath .env -Encoding UTF8
    Write-Host "Arquivo .env criado para Frontend" -ForegroundColor Green
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Green
Write-Host "   Servicos iniciados com sucesso!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Gateway (Backend): http://localhost:3000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "Para parar os servicos, pressione Ctrl+C" -ForegroundColor Yellow
Write-Host ""

Write-Host "Iniciando Gateway (Backend)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd gateway; npm run start:dev"

Start-Sleep -Seconds 5

Write-Host "Iniciando Frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host ""
Write-Host "Todos os servicos foram iniciados!" -ForegroundColor Green
Write-Host "Verifique as janelas do terminal que foram abertas." -ForegroundColor Yellow
Write-Host ""
Write-Host "URLs:" -ForegroundColor Cyan
Write-Host "- Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "- Frontend: http://localhost:3001" -ForegroundColor White
Write-Host ""
Read-Host "Pressione Enter para continuar"


