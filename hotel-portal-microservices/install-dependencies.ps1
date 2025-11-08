# Script para instalar dependências de todos os microsserviços
Write-Host "🔧 Instalando dependências dos microsserviços..." -ForegroundColor Green

# Lista de todos os serviços que possuem package.json
$services = @(
    "auth-service",
    "booking-service",
    "guest-service", 
    "payment-service",
    "notification-service",
    "hotel-management-service",
    "consumption-service",
    "communication-service",
    "gateway",
    "frontend"
)

$currentLocation = Get-Location
$successCount = 0
$errorCount = 0

foreach ($service in $services) {
    Write-Host "📦 Processando $service..." -ForegroundColor Yellow
    
    $servicePath = Join-Path $currentLocation $service
    $packageJsonPath = Join-Path $servicePath "package.json"
    
    if (Test-Path $packageJsonPath) {
        try {
            # Corrigir tsconfig-paths no package.json se necessário
            $content = Get-Content $packageJsonPath -Raw
            if ($content -match '"tsconfig-paths": "\^4\.2\.1"') {
                $content = $content -replace '"tsconfig-paths": "\^4\.2\.1"', '"tsconfig-paths": "^4.2.0"'
                Set-Content $packageJsonPath $content
                Write-Host "✅ Corrigido package.json do $service" -ForegroundColor Green
            }
            
            # Instalar dependências
            Set-Location $servicePath
            Write-Host "📥 Instalando dependências do $service..." -ForegroundColor Cyan
            
            # Usar npm com caminho completo para evitar problemas de PATH
            & "C:\Program Files\nodejs\npm.cmd" install --legacy-peer-deps
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "✅ $service concluído com sucesso!" -ForegroundColor Green
                $successCount++
            } else {
                Write-Host "❌ Erro ao instalar dependências do $service" -ForegroundColor Red
                $errorCount++
            }
            
        } catch {
            Write-Host "❌ Erro ao processar $service : $($_.Exception.Message)" -ForegroundColor Red
            $errorCount++
        } finally {
            Set-Location $currentLocation
        }
    } else {
        Write-Host "⚠️  $service não possui package.json - pulando..." -ForegroundColor Yellow
    }
    
    Write-Host ""
}

Write-Host "🎉 Instalação concluída!" -ForegroundColor Green
Write-Host "✅ Serviços instalados com sucesso: $successCount" -ForegroundColor Green
Write-Host "❌ Serviços com erro: $errorCount" -ForegroundColor Red

if ($errorCount -gt 0) {
    Write-Host "⚠️  Verifique os erros acima e tente instalar manualmente os serviços com problemas." -ForegroundColor Yellow
}



