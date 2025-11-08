# Script para instalar dependencias do modulo Web (Hotel Portal)

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  CheckIn Express - Instalacao de Dependencias Web" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""

$ErrorActionPreference = "Continue"
$SuccessCount = 0
$ErrorCount = 0

# Lista de servicos
$services = @(
    "hotel-portal-microservices",
    "hotel-portal-microservices/gateway",
    "hotel-portal-microservices/auth-service",
    "hotel-portal-microservices/booking-service",
    "hotel-portal-microservices/guest-service",
    "hotel-portal-microservices/financial-service",
    "hotel-portal-microservices/notification-service",
    "hotel-portal-microservices/hotel-management-service",
    "hotel-portal-microservices/communication-service",
    "hotel-portal-microservices/consumption-service"
)

$total = $services.Count + 1  # +1 para o frontend
$current = 0

foreach ($servicePath in $services) {
    $current++
    $serviceName = Split-Path $servicePath -Leaf
    
    Write-Host "[$current/$total] Instalando: $serviceName" -ForegroundColor Cyan
    
    if (-not (Test-Path $servicePath)) {
        Write-Host "   Pulado - Diretorio nao encontrado" -ForegroundColor Yellow
        continue
    }
    
    $packageJson = Join-Path $servicePath "package.json"
    if (-not (Test-Path $packageJson)) {
        Write-Host "   Pulado - package.json nao encontrado" -ForegroundColor Yellow
        continue
    }
    
    Push-Location $servicePath
    
    Write-Host "   Instalando..." -ForegroundColor Gray
    npm install 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK - Instalado com sucesso!" -ForegroundColor Green
        $SuccessCount++
    } else {
        Write-Host "   ERRO - Falha na instalacao" -ForegroundColor Red
        $ErrorCount++
    }
    
    Pop-Location
    Write-Host ""
}

# Frontend com flag especial devido a conflito de dependencias
$current++
Write-Host "[$current/$total] Instalando: frontend" -ForegroundColor Cyan
$frontendPath = "hotel-portal-microservices/frontend"

if (Test-Path $frontendPath) {
    Push-Location $frontendPath
    
    Write-Host "   Instalando (com --legacy-peer-deps)..." -ForegroundColor Gray
    npm install --legacy-peer-deps 2>&1 | Out-Null
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   OK - Instalado com sucesso!" -ForegroundColor Green
        $SuccessCount++
    } else {
        Write-Host "   ERRO - Falha na instalacao" -ForegroundColor Red
        $ErrorCount++
    }
    
    Pop-Location
} else {
    Write-Host "   Pulado - Diretorio nao encontrado" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  RESUMO" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Instalados com sucesso: $SuccessCount" -ForegroundColor Green
Write-Host "Com erros:              $ErrorCount" -ForegroundColor Red
Write-Host ""

if ($ErrorCount -eq 0) {
    Write-Host "SUCESSO! Todas as dependencias foram instaladas!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Proximos passos:" -ForegroundColor Cyan
    Write-Host "   1. Execute: .\setup-integrated-system.ps1" -ForegroundColor White
    Write-Host "   2. Acesse: http://localhost:3001" -ForegroundColor White
} else {
    Write-Host "ATENCAO: Alguns servicos tiveram erros." -ForegroundColor Yellow
    Write-Host "Tente instalar manualmente o servico com erro." -ForegroundColor White
}

Write-Host ""
