# Script para ativar integração Python Facial Validation

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Ativando Integração Python Facial Validation" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"

# Passo 1: Instalar dependências do guest-service
Write-Host "[1/3] Instalando dependências do guest-service..." -ForegroundColor Yellow
Push-Location "hotel-portal-microservices/guest-service"
npm install form-data 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   OK - Dependências instaladas" -ForegroundColor Green
} else {
    Write-Host "   ERRO - Falha na instalação" -ForegroundColor Red
}
Pop-Location
Write-Host ""

# Passo 2: Instalar dependências do facial-service (totem)
Write-Host "[2/3] Instalando dependências do facial-service..." -ForegroundColor Yellow
Push-Location "CheckInExpress/totem-microservices/facial-service"
npm install form-data 2>&1 | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host "   OK - Dependências instaladas" -ForegroundColor Green
} else {
    Write-Host "   ERRO - Falha na instalação" -ForegroundColor Red
}
Pop-Location
Write-Host ""

# Passo 3: Verificar Python service
Write-Host "[3/3] Verificando Python Facial Service..." -ForegroundColor Yellow
Push-Location "facial-validation-service"
$containerStatus = docker ps --filter "name=facial-validation-service" --format "{{.Status}}"
if ($containerStatus -like "*Up*") {
    Write-Host "   OK - Python service rodando" -ForegroundColor Green
} else {
    Write-Host "   Iniciando Python service..." -ForegroundColor Yellow
    docker-compose up -d 2>&1 | Out-Null
    Start-Sleep -Seconds 5
    Write-Host "   OK - Python service iniciado" -ForegroundColor Green
}
Pop-Location
Write-Host ""

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  INTEGRAÇÃO ATIVADA!" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "URLs disponíveis:" -ForegroundColor Cyan
Write-Host "  - Python Service:  http://localhost:8888" -ForegroundColor White
Write-Host "  - Python Docs:     http://localhost:8888/docs" -ForegroundColor White
Write-Host "  - Web Facial API:  http://localhost:4003/api/v1/facial/validate" -ForegroundColor White
Write-Host "  - Totem Facial:    http://localhost:5003/api/v1/facial/validate" -ForegroundColor White
Write-Host ""
Write-Host "Próximos passos:" -ForegroundColor Yellow
Write-Host "  1. Rebuild Docker: docker-compose -f docker-compose.integrated.yml up -d --build" -ForegroundColor Gray
Write-Host "  2. Testar: curl http://localhost:8888/health" -ForegroundColor Gray
Write-Host "  3. Ver docs: start http://localhost:8888/docs" -ForegroundColor Gray
Write-Host ""


