# Script de diagnostico para o frontend
# Execute: .\diagnose.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  DIAGNOSTICO DO FRONTEND" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Verifica Node.js
Write-Host "1. Verificando Node.js..." -ForegroundColor Yellow
$nodeVersion = node --version
if ($nodeVersion) {
    Write-Host "   [OK] Node.js: $nodeVersion" -ForegroundColor Green
} else {
    Write-Host "   [ERRO] Node.js nao encontrado" -ForegroundColor Red
    exit 1
}

# 2. Verifica npm
Write-Host ""
Write-Host "2. Verificando npm..." -ForegroundColor Yellow
$npmVersion = npm --version
if ($npmVersion) {
    Write-Host "   [OK] npm: $npmVersion" -ForegroundColor Green
} else {
    Write-Host "   [ERRO] npm nao encontrado" -ForegroundColor Red
    exit 1
}

# 3. Verifica Expo CLI
Write-Host ""
Write-Host "3. Verificando Expo CLI..." -ForegroundColor Yellow
$expoVersion = npx expo --version 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "   [OK] Expo CLI disponivel: $expoVersion" -ForegroundColor Green
} else {
    Write-Host "   [AVISO] Expo CLI pode nao estar instalado globalmente" -ForegroundColor Yellow
}

# 4. Verifica node_modules
Write-Host ""
Write-Host "4. Verificando dependencias..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Write-Host "   [OK] node_modules encontrado" -ForegroundColor Green
    
    # Verifica dependencias criticas
    $depChecks = @(
        @{ Name = "expo"; Path = "node_modules\expo" },
        @{ Name = "react"; Path = "node_modules\react" },
        @{ Name = "react-native"; Path = "node_modules\react-native" },
        @{ Name = "@react-navigation/native"; Path = "node_modules\@react-navigation\native" }
    )
    
    foreach ($dep in $depChecks) {
        if (Test-Path $dep.Path) {
            Write-Host "   [OK] $($dep.Name) instalado" -ForegroundColor Green
        } else {
            Write-Host "   [ERRO] $($dep.Name) NAO encontrado" -ForegroundColor Red
        }
    }
} else {
    Write-Host "   [ERRO] node_modules nao encontrado - execute 'npm install'" -ForegroundColor Red
    exit 1
}

# 5. Verifica versoes das dependencias
Write-Host ""
Write-Host "5. Verificando versoes das dependencias..." -ForegroundColor Yellow
Write-Host "   Versoes instaladas:" -ForegroundColor Cyan
npm list expo react react-native --depth=0 2>&1 | Select-String "expo@|react@|react-native@" | ForEach-Object {
    Write-Host "   $_" -ForegroundColor White
}

Write-Host ""
Write-Host "   Versoes esperadas (do package.json):" -ForegroundColor Cyan
Write-Host "   - expo: ~54.0.21" -ForegroundColor White
Write-Host "   - react: 19.1.0" -ForegroundColor White
Write-Host "   - react-native: 0.81.5" -ForegroundColor White

# 6. Verifica arquivos principais
Write-Host ""
Write-Host "6. Verificando arquivos principais..." -ForegroundColor Yellow
$arquivos = @("package.json", "app.json", "App.tsx", "index.ts", "tsconfig.json")
foreach ($arquivo in $arquivos) {
    if (Test-Path $arquivo) {
        Write-Host "   [OK] $arquivo" -ForegroundColor Green
    } else {
        Write-Host "   [ERRO] $arquivo NAO encontrado" -ForegroundColor Red
    }
}

# 7. Verifica porta 8081
Write-Host ""
Write-Host "7. Verificando porta 8081..." -ForegroundColor Yellow
$porta8081 = Get-NetTCPConnection -LocalPort 8081 -ErrorAction SilentlyContinue
if ($porta8081) {
    Write-Host "   [AVISO] Porta 8081 esta em uso (PID: $($porta8081.OwningProcess))" -ForegroundColor Yellow
    Write-Host "   Execute .\..\stop-all.ps1 para liberar a porta" -ForegroundColor Yellow
} else {
    Write-Host "   [OK] Porta 8081 livre" -ForegroundColor Green
}

# 8. Verifica cache do Expo
Write-Host ""
Write-Host "8. Verificando cache..." -ForegroundColor Yellow
if (Test-Path ".expo") {
    Write-Host "   [OK] Cache .expo encontrado" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Cache .expo nao existe (sera criado automaticamente)" -ForegroundColor Yellow
}

# Resumo e recomendacoes
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  RECOMENDACOES" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan

# Verifica incompatibilidades de versao
Write-Host ""
$npmListOutput = npm list expo --depth=0 2>&1
$expoMatch = $npmListOutput | Select-String "expo@(\d+\.\d+\.\d+)" 
if ($expoMatch -and $expoMatch.Matches.Count -gt 0) {
    $expoInstalled = $expoMatch.Matches[0].Groups[1].Value
    Write-Host "Versao Expo instalada: $expoInstalled" -ForegroundColor Cyan
    
    # Verifica se precisa atualizar
    if ($expoInstalled -ne "54.0.21" -and $expoInstalled -ne "54.0.9") {
        Write-Host "  [AVISO] Versao diferente do esperado (54.0.9)" -ForegroundColor Yellow
    }
} else {
    Write-Host "  [INFO] Nao foi possivel detectar versao do Expo" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Para corrigir problemas de versao:" -ForegroundColor Yellow
Write-Host "  1. npm install expo@~54.0.21" -ForegroundColor White
Write-Host "  2. npm install react-native@0.81.5" -ForegroundColor White
Write-Host "  3. npm install" -ForegroundColor White
Write-Host ""
Write-Host "Para limpar e reinstalar:" -ForegroundColor Yellow
Write-Host "  1. Remove-Item -Recurse -Force node_modules" -ForegroundColor White
Write-Host "  2. Remove-Item package-lock.json" -ForegroundColor White
Write-Host "  3. npm install" -ForegroundColor White
Write-Host ""
Write-Host "Para limpar cache do Expo:" -ForegroundColor Yellow
Write-Host "  npx expo start --clear" -ForegroundColor White

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan

