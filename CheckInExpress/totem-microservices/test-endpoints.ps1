# Script para testar endpoints do Kong no PowerShell
Write-Host "=== Testando Endpoints do Kong ===" -ForegroundColor Green

# Função para testar endpoint
function Test-Endpoint {
    param(
        [string]$Url,
        [string]$Name
    )
    
    Write-Host "`nTestando $Name..." -ForegroundColor Yellow
    Write-Host "URL: $Url" -ForegroundColor Cyan
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method GET -TimeoutSec 10
        Write-Host "✅ Status: $($response.StatusCode)" -ForegroundColor Green
        Write-Host "Headers: $($response.Headers.Keys -join ', ')" -ForegroundColor Gray
    }
    catch {
        Write-Host "❌ Erro: $($_.Exception.Message)" -ForegroundColor Red
    }
}

# Testando endpoints
Test-Endpoint "http://localhost:8000/health" "Health Check"
Test-Endpoint "http://localhost:8001/services" "Kong Admin API - Services"
Test-Endpoint "http://localhost:8001/routes" "Kong Admin API - Routes"

Write-Host "`n=== Teste Concluído ===" -ForegroundColor Green
