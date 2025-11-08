Write-Host "Corrigindo versoes do tsconfig-paths nos package.json..." -ForegroundColor Green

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

foreach ($service in $services) {
    $packageJsonPath = "$service/package.json"
    
    if (Test-Path $packageJsonPath) {
        Write-Host "Corrigindo $service..." -ForegroundColor Yellow
        
        $content = Get-Content $packageJsonPath -Raw
        $originalContent = $content
        
        # Corrigir tsconfig-paths de 4.2.1 para 4.2.0
        $content = $content -replace '"tsconfig-paths": "\^4\.2\.1"', '"tsconfig-paths": "^4.2.0"'
        $content = $content -replace '"tsconfig-paths": "4\.2\.1"', '"tsconfig-paths": "4.2.0"'
        
        if ($content -ne $originalContent) {
            Set-Content $packageJsonPath $content
            Write-Host "✅ $service corrigido!" -ForegroundColor Green
        } else {
            Write-Host "⚠️  $service nao precisava de correcao" -ForegroundColor Yellow
        }
    } else {
        Write-Host "⚠️  $service nao possui package.json" -ForegroundColor Yellow
    }
}

Write-Host "Correcao concluida!" -ForegroundColor Green



