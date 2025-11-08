# Script para corrigir dependências de todos os microsserviços
Write-Host "🔧 Corrigindo dependências dos microsserviços..." -ForegroundColor Green

$services = @(
    "booking-service",
    "guest-service", 
    "payment-service",
    "notification-service",
    "hotel-management-service",
    "consumption-service",
    "communication-service"
)

foreach ($service in $services) {
    Write-Host "📦 Processando $service..." -ForegroundColor Yellow
    
    # Corrigir tsconfig-paths no package.json
    $packageJsonPath = "$service/package.json"
    if (Test-Path $packageJsonPath) {
        $content = Get-Content $packageJsonPath -Raw
        $content = $content -replace '"tsconfig-paths": "\^4\.2\.1"', '"tsconfig-paths": "^4.2.0"'
        Set-Content $packageJsonPath $content
        Write-Host "✅ Corrigido package.json do $service" -ForegroundColor Green
    }
    
    # Instalar dependências
    Set-Location $service
    Write-Host "📥 Instalando dependências do $service..." -ForegroundColor Cyan
    npm install --legacy-peer-deps
    Set-Location ..
    Write-Host "✅ $service concluído!" -ForegroundColor Green
    Write-Host ""
}

Write-Host "Todos os servicos foram processados!" -ForegroundColor Green
