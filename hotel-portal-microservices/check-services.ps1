# Script para verificar status dos serviços
# CheckIn Express - Diagnóstico de Serviços

Write-Host "🔍 Verificando serviços do CheckIn Express..." -ForegroundColor Cyan
Write-Host ""

# Função para verificar porta
function Test-Port {
    param (
        [string]$ServiceName,
        [int]$Port
    )
    
    try {
        $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue
        if ($connection.TcpTestSucceeded) {
            Write-Host "✅ $ServiceName (Porta $Port): " -NoNewline -ForegroundColor Green
            Write-Host "RODANDO" -ForegroundColor Green
            return $true
        } else {
            Write-Host "❌ $ServiceName (Porta $Port): " -NoNewline -ForegroundColor Red
            Write-Host "NÃO ESTÁ RODANDO" -ForegroundColor Red
            return $false
        }
    } catch {
        Write-Host "❌ $ServiceName (Porta $Port): " -NoNewline -ForegroundColor Red
        Write-Host "NÃO ESTÁ RODANDO" -ForegroundColor Red
        return $false
    }
}

# Função para testar health check
function Test-HealthCheck {
    param (
        [string]$ServiceName,
        [string]$Url
    )
    
    try {
        $response = Invoke-WebRequest -Uri $Url -Method Get -TimeoutSec 5 -UseBasicParsing
        if ($response.StatusCode -eq 200) {
            Write-Host "   ✅ Health Check: OK" -ForegroundColor Green
            return $true
        } else {
            Write-Host "   ⚠️  Health Check: Status $($response.StatusCode)" -ForegroundColor Yellow
            return $false
        }
    } catch {
        Write-Host "   ❌ Health Check: FALHOU - $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

Write-Host "📊 Verificando Serviços do Backend..." -ForegroundColor Yellow
Write-Host ""

# Gateway
$gateway = Test-Port "Gateway" 3000
if ($gateway) {
    Test-HealthCheck "Gateway" "http://localhost:3000/health"
}
Write-Host ""

# Auth Service
$auth = Test-Port "Auth Service" 4001
if ($auth) {
    Test-HealthCheck "Auth Service" "http://localhost:4001/health"
}
Write-Host ""

# Booking Service
$booking = Test-Port "Booking Service" 4002
if ($booking) {
    Test-HealthCheck "Booking Service" "http://localhost:4002/health"
}
Write-Host ""

# Guest Service
$guest = Test-Port "Guest Service" 4003
if ($guest) {
    Test-HealthCheck "Guest Service" "http://localhost:4003/health"
}
Write-Host ""

# Payment Service
$payment = Test-Port "Payment Service" 4004
if ($payment) {
    Test-HealthCheck "Payment Service" "http://localhost:4004/health"
}
Write-Host ""

# Notification Service
$notification = Test-Port "Notification Service" 4005
if ($notification) {
    Test-HealthCheck "Notification Service" "http://localhost:4005/health"
}
Write-Host ""

# Hotel Management Service (IMPORTANTE PARA O DASHBOARD!)
$hotelManagement = Test-Port "Hotel Management Service" 4006
if ($hotelManagement) {
    Test-HealthCheck "Hotel Management" "http://localhost:4006/health"
    
    # Testar endpoint do dashboard
    Write-Host "   🎯 Testando endpoint do dashboard..." -ForegroundColor Cyan
    try {
        $dashResponse = Invoke-WebRequest -Uri "http://localhost:4006/dashboard" -Method Get -TimeoutSec 5 -UseBasicParsing
        if ($dashResponse.StatusCode -eq 200 -or $dashResponse.StatusCode -eq 401) {
            Write-Host "   ✅ Endpoint /dashboard: DISPONÍVEL" -ForegroundColor Green
        }
    } catch {
        if ($_.Exception.Response.StatusCode -eq 401) {
            Write-Host "   ✅ Endpoint /dashboard: DISPONÍVEL (requer autenticação)" -ForegroundColor Green
        } else {
            Write-Host "   ❌ Endpoint /dashboard: NÃO DISPONÍVEL - $($_.Exception.Message)" -ForegroundColor Red
        }
    }
}
Write-Host ""

# Consumption Service
$consumption = Test-Port "Consumption Service" 4007
if ($consumption) {
    Test-HealthCheck "Consumption Service" "http://localhost:4007/health"
}
Write-Host ""

# Communication Service
$communication = Test-Port "Communication Service" 4008
if ($communication) {
    Test-HealthCheck "Communication Service" "http://localhost:4008/health"
}
Write-Host ""

# Financial Service
$financial = Test-Port "Financial Service" 4009
if ($financial) {
    Test-HealthCheck "Financial Service" "http://localhost:4009/health"
}
Write-Host ""

Write-Host "🌐 Verificando Frontend..." -ForegroundColor Yellow
Write-Host ""

# Frontend
$frontend = Test-Port "Frontend (Next.js)" 3001
Write-Host ""

Write-Host "💾 Verificando Banco de Dados..." -ForegroundColor Yellow
Write-Host ""

# PostgreSQL
Test-Port "PostgreSQL" 5432
Write-Host ""

# Redis
Test-Port "Redis" 6379
Write-Host ""

Write-Host "📋 Resumo:" -ForegroundColor Cyan
Write-Host ""

$total = 12
$running = 0

if ($gateway) { $running++ }
if ($auth) { $running++ }
if ($booking) { $running++ }
if ($guest) { $running++ }
if ($payment) { $running++ }
if ($notification) { $running++ }
if ($hotelManagement) { $running++ }
if ($consumption) { $running++ }
if ($communication) { $running++ }
if ($financial) { $running++ }
if ($frontend) { $running++ }
if (Test-NetConnection -ComputerName localhost -Port 5432 -WarningAction SilentlyContinue | Select-Object -ExpandProperty TcpTestSucceeded) { $running++ }

Write-Host "   Serviços rodando: $running de $total" -ForegroundColor $(if ($running -eq $total) { "Green" } else { "Yellow" })
Write-Host ""

if (-not $hotelManagement) {
    Write-Host "⚠️  ATENÇÃO: Hotel Management Service não está rodando!" -ForegroundColor Red
    Write-Host "   Isso causará erro 502 no Dashboard." -ForegroundColor Red
    Write-Host ""
    Write-Host "   Para iniciar:" -ForegroundColor Yellow
    Write-Host "   cd hotel-management-service" -ForegroundColor White
    Write-Host "   npm run start:dev" -ForegroundColor White
    Write-Host ""
}

if (-not $gateway) {
    Write-Host "⚠️  ATENÇÃO: Gateway não está rodando!" -ForegroundColor Red
    Write-Host "   Isso causará erro de conexão no frontend." -ForegroundColor Red
    Write-Host ""
    Write-Host "   Para iniciar:" -ForegroundColor Yellow
    Write-Host "   cd gateway" -ForegroundColor White
    Write-Host "   npm run start:dev" -ForegroundColor White
    Write-Host ""
}

if (-not $frontend) {
    Write-Host "⚠️  ATENÇÃO: Frontend não está rodando!" -ForegroundColor Red
    Write-Host ""
    Write-Host "   Para iniciar:" -ForegroundColor Yellow
    Write-Host "   cd frontend" -ForegroundColor White
    Write-Host "   npm run dev" -ForegroundColor White
    Write-Host ""
}

Write-Host "✅ Verificação concluída!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Para mais informações, consulte: DASHBOARD_COMPLETE.md" -ForegroundColor Cyan






