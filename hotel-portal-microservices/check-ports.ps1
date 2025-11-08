# Script para verificar se todas as portas dos microserviços estão corretas
Write-Host "🔍 Verificando Portas dos Microserviços" -ForegroundColor Green
Write-Host "=======================================" -ForegroundColor Green

$services = @(
    @{Name="Gateway"; Port=3000; URL="http://localhost:3000/health"},
    @{Name="Auth Service"; Port=4001; URL="http://localhost:4001/health"},
    @{Name="Booking Service"; Port=4002; URL="http://localhost:4002/health"},
    @{Name="Guest Service"; Port=4003; URL="http://localhost:4003/health"},
    @{Name="Payment Service"; Port=4004; URL="http://localhost:4004/health"},
    @{Name="Notification Service"; Port=4005; URL="http://localhost:4005/health"},
    @{Name="Hotel Management"; Port=4006; URL="http://localhost:4006/health"},
    @{Name="Consumption Service"; Port=4007; URL="http://localhost:4007/health"},
    @{Name="Communication Service"; Port=4008; URL="http://localhost:4008/health"},
    @{Name="Frontend"; Port=3001; URL="http://localhost:3001"}
)

Write-Host "`n📊 Status das Portas:" -ForegroundColor Cyan

foreach ($service in $services) {
    try {
        $response = Invoke-WebRequest -Uri $service.URL -TimeoutSec 5 -ErrorAction Stop
        if ($response.StatusCode -eq 200) {
            Write-Host "✅ $($service.Name) (Porta $($service.Port)) - ONLINE" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $($service.Name) (Porta $($service.Port)) - Status: $($response.StatusCode)" -ForegroundColor Yellow
        }
    } catch {
        Write-Host "❌ $($service.Name) (Porta $($service.Port)) - OFFLINE" -ForegroundColor Red
    }
}

Write-Host "`n🔧 Verificando Portas em Uso:" -ForegroundColor Yellow
$ports = @(3000, 3001, 4001, 4002, 4003, 4004, 4005, 4006, 4007, 4008)

foreach ($port in $ports) {
    $process = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if ($process) {
        Write-Host "✅ Porta $port - Em uso por PID $($process.OwningProcess)" -ForegroundColor Green
    } else {
        Write-Host "❌ Porta $port - Livre" -ForegroundColor Red
    }
}

Write-Host "`n📋 Resumo das Configurações:" -ForegroundColor Cyan
Write-Host "   Gateway: http://localhost:3000" -ForegroundColor White
Write-Host "   Frontend: http://localhost:3001" -ForegroundColor White
Write-Host "   Auth: http://localhost:4001" -ForegroundColor White
Write-Host "   Booking: http://localhost:4002" -ForegroundColor White
Write-Host "   Guest: http://localhost:4003" -ForegroundColor White
Write-Host "   Payment: http://localhost:4004" -ForegroundColor White
Write-Host "   Notification: http://localhost:4005" -ForegroundColor White
Write-Host "   Hotel Management: http://localhost:4006" -ForegroundColor White
Write-Host "   Consumption: http://localhost:4007" -ForegroundColor White
Write-Host "   Communication: http://localhost:4008" -ForegroundColor White


