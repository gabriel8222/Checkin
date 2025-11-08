# ============================================
# 📊 Status CheckIn Express - Docker
# ============================================

Write-Host "`n=== Status CheckIn Express (Docker) ===" -ForegroundColor Cyan

# Verificar se Docker está rodando
$dockerRunning = docker info 2>$null
if (!$dockerRunning) {
    Write-Host "`n❌ Docker não está rodando!" -ForegroundColor Red
    exit 1
}

# Status dos containers
Write-Host "`n📊 Status dos Containers:" -ForegroundColor Yellow
docker-compose -f docker-compose.integrated.yml ps

# Health checks
Write-Host "`n`n💚 Health Checks:" -ForegroundColor Yellow

function Test-ServiceHealth {
    param([string]$Name, [string]$Url)
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -TimeoutSec 3 -UseBasicParsing 2>$null
        if ($response.StatusCode -eq 200) {
            Write-Host "  ✅ $Name" -ForegroundColor Green
        } else {
            Write-Host "  ⚠️  $Name (Status: $($response.StatusCode))" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "  ❌ $Name (Não responde)" -ForegroundColor Red
    }
}

Write-Host "`n🌐 Portal:" -ForegroundColor Cyan
Test-ServiceHealth "Gateway" "http://localhost:3000/health"
Test-ServiceHealth "Auth Service" "http://localhost:4001/health"
Test-ServiceHealth "Booking Service" "http://localhost:4002/health"
Test-ServiceHealth "Guest Service" "http://localhost:4003/health"

Write-Host "`n📱 Totem:" -ForegroundColor Cyan
Test-ServiceHealth "Session Service" "http://localhost:5001/health"
Test-ServiceHealth "Validation Service" "http://localhost:5002/health"
Test-ServiceHealth "Facial Service" "http://localhost:5003/health"

Write-Host "`n🐍 Python:" -ForegroundColor Cyan
Test-ServiceHealth "Facial Validation" "http://localhost:8888/health"

# Uso de recursos
Write-Host "`n`n💾 Uso de Recursos:" -ForegroundColor Yellow
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}" | Select-Object -First 20

Write-Host "`n═══════════════════════════════════════════════════════`n" -ForegroundColor Green

