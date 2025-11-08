# Script de teste do Gateway
Write-Host "🧪 Testando Gateway do Hotel Portal..." -ForegroundColor Cyan
Write-Host ""

# Teste 1: Health Check
Write-Host "1️⃣  Testando Health Check..." -ForegroundColor Yellow
try {
    $health = Invoke-WebRequest -Uri "http://localhost:3001/health" -Method GET -ErrorAction Stop
    Write-Host "   ✅ Health Check: OK" -ForegroundColor Green
    Write-Host "   Status Code: $($health.StatusCode)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Health Check: FALHOU" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host ""

# Teste 2: Swagger/Docs
Write-Host "2️⃣  Testando Swagger Documentation..." -ForegroundColor Yellow
try {
    $docs = Invoke-WebRequest -Uri "http://localhost:3001/api/docs" -Method GET -ErrorAction Stop
    Write-Host "   ✅ Swagger Docs: OK" -ForegroundColor Green
    Write-Host "   Status Code: $($docs.StatusCode)" -ForegroundColor Gray
} catch {
    Write-Host "   ❌ Swagger Docs: FALHOU" -ForegroundColor Red
    Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
}

Write-Host ""

# Teste 3: Auth Service (Login Endpoint - deve retornar erro de validação, não 404)
Write-Host "3️⃣  Testando Auth Service Proxy..." -ForegroundColor Yellow
try {
    $body = @{
        email = "test@test.com"
        password = "test123"
    } | ConvertTo-Json

    $authTest = Invoke-WebRequest -Uri "http://localhost:3001/api/v1/auth/login" `
                                   -Method POST `
                                   -ContentType "application/json" `
                                   -Body $body `
                                   -ErrorAction Stop
    
    Write-Host "   ✅ Auth Endpoint: ACESSÍVEL" -ForegroundColor Green
    Write-Host "   Status Code: $($authTest.StatusCode)" -ForegroundColor Gray
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401) {
        Write-Host "   ✅ Auth Endpoint: ACESSÍVEL (401 = credenciais inválidas, mas endpoint funciona)" -ForegroundColor Green
        Write-Host "   Status Code: 401" -ForegroundColor Gray
    } elseif ($statusCode -eq 404) {
        Write-Host "   ❌ Auth Endpoint: NÃO ENCONTRADO (404)" -ForegroundColor Red
        Write-Host "   O endpoint /api/v1/auth/login não existe!" -ForegroundColor Red
    } else {
        Write-Host "   ⚠️  Auth Endpoint: Status Code $statusCode" -ForegroundColor Yellow
        Write-Host "   Erro: $($_.Exception.Message)" -ForegroundColor Gray
    }
}

Write-Host ""
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan

# Resumo
Write-Host ""
Write-Host "📊 RESUMO DOS TESTES" -ForegroundColor Cyan
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━" -ForegroundColor Cyan
Write-Host "Gateway: http://localhost:3001" -ForegroundColor White
Write-Host "Health:  http://localhost:3001/health" -ForegroundColor White
Write-Host "Docs:    http://localhost:3001/api/docs" -ForegroundColor White
Write-Host "Auth:    http://localhost:3001/api/v1/auth/login" -ForegroundColor White
Write-Host ""


