# Script para instalar todas as dependencias dos microservicos
# Execute: .\install-all.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Instalando dependencias de todos os servicos" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# Lista de servicos com package.json
$services = @(
    "facial-service",
    "session-service",
    "notification-service",
    "notification-service-totem",
    "validation-service",
    "websocket-service",
    "totem-frontend"
)

$totalServices = $services.Count
$successCount = 0
$failCount = 0
$failedServices = @()

foreach ($service in $services) {
    $servicePath = Join-Path $PSScriptRoot $service
    
    if (Test-Path $servicePath) {
        $packageJsonPath = Join-Path $servicePath "package.json"
        
        if (Test-Path $packageJsonPath) {
            $currentIndex = $successCount + $failCount + 1
            Write-Host "[$currentIndex/$totalServices] Instalando: $service" -ForegroundColor Yellow
            
            Push-Location $servicePath
            try {
                npm install
                if ($LASTEXITCODE -eq 0) {
                    Write-Host "[OK] $service instalado com sucesso!" -ForegroundColor Green
                    $successCount++
                } else {
                    Write-Host "[ERRO] Erro ao instalar $service" -ForegroundColor Red
                    $failCount++
                    $failedServices += $service
                }
            } catch {
                Write-Host "[ERRO] Erro ao instalar $service : $_" -ForegroundColor Red
                $failCount++
                $failedServices += $service
            } finally {
                Pop-Location
            }
            
            Write-Host ""
        } else {
            Write-Host "[AVISO] package.json nao encontrado em $service" -ForegroundColor Yellow
        }
    } else {
        Write-Host "[AVISO] Diretorio $service nao encontrado" -ForegroundColor Yellow
    }
}

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  Resumo da Instalacao" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "Total de servicos: $totalServices" -ForegroundColor White
Write-Host "Sucesso: $successCount" -ForegroundColor Green

if ($failCount -gt 0) {
    Write-Host "Falhas: $failCount" -ForegroundColor Red
} else {
    Write-Host "Falhas: $failCount" -ForegroundColor Green
}

if ($failedServices.Count -gt 0) {
    Write-Host ""
    Write-Host "Servicos que falharam:" -ForegroundColor Red
    foreach ($failed in $failedServices) {
        Write-Host "  - $failed" -ForegroundColor Red
    }
}

Write-Host ""
if ($failCount -eq 0) {
    Write-Host "[OK] Todas as dependencias foram instaladas com sucesso!" -ForegroundColor Green
} else {
    Write-Host "[AVISO] Algumas dependencias falharam. Verifique os erros acima." -ForegroundColor Yellow
}
