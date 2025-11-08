# Script para limpar completamente o cache e resetar o frontend
# Execute: .\reset-cache.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  LIMPANDO CACHE E RESETANDO FRONTEND" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Para processos do Expo/Node que possam estar rodando
Write-Host "1. Parando processos existentes..." -ForegroundColor Yellow
$expoProcs = Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object {
    $_.Path -like "*totem-frontend*" -or $_.CommandLine -like "*expo*"
}
if ($expoProcs) {
    foreach ($proc in $expoProcs) {
        Write-Host "   Encerrando processo Node PID: $($proc.Id)" -ForegroundColor Yellow
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
}
Start-Sleep -Seconds 2

# 2. Limpa cache do npm
Write-Host ""
Write-Host "2. Limpando cache do npm..." -ForegroundColor Yellow
npm cache clean --force
if ($LASTEXITCODE -eq 0) {
    Write-Host "   [OK] Cache do npm limpo" -ForegroundColor Green
} else {
    Write-Host "   [AVISO] Falha ao limpar cache do npm" -ForegroundColor Yellow
}

# 3. Remove pasta .expo
Write-Host ""
Write-Host "3. Removendo pasta .expo..." -ForegroundColor Yellow
if (Test-Path ".expo") {
    Remove-Item -Recurse -Force ".expo" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Pasta .expo removida" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Pasta .expo nao existe" -ForegroundColor Yellow
}

# 4. Remove node_modules/.cache se existir
Write-Host ""
Write-Host "4. Removendo cache do Metro..." -ForegroundColor Yellow
if (Test-Path "node_modules\.cache") {
    Remove-Item -Recurse -Force "node_modules\.cache" -ErrorAction SilentlyContinue
    Write-Host "   [OK] Cache do Metro removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Cache do Metro nao existe" -ForegroundColor Yellow
}

# 5. Limpa watchman cache (se instalado)
Write-Host ""
Write-Host "5. Limpando cache do Watchman..." -ForegroundColor Yellow
if (Get-Command watchman -ErrorAction SilentlyContinue) {
    watchman watch-del-all 2>&1 | Out-Null
    Write-Host "   [OK] Cache do Watchman limpo" -ForegroundColor Green
} else {
    Write-Host "   [INFO] Watchman nao instalado (opcional)" -ForegroundColor Yellow
}

# 6. Verifica se precisa reinstalar node_modules
Write-Host ""
Write-Host "6. Verificando node_modules..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules\expo") -or -not (Test-Path "node_modules\react")) {
    Write-Host "   [AVISO] Dependencias podem estar corrompidas" -ForegroundColor Yellow
    Write-Host "   Recomendado: Reinstalar dependencias" -ForegroundColor Yellow
    
    $reinstall = Read-Host "   Deseja remover e reinstalar node_modules? (S/N)"
    if ($reinstall -eq "S" -or $reinstall -eq "s") {
        Write-Host ""
        Write-Host "   Removendo node_modules..." -ForegroundColor Yellow
        if (Test-Path "node_modules") {
            Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
        }
        if (Test-Path "package-lock.json") {
            Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
        }
        
        Write-Host "   Reinstalando dependencias..." -ForegroundColor Yellow
        npm install
        
        if ($LASTEXITCODE -eq 0) {
            Write-Host "   [OK] Dependencias reinstaladas" -ForegroundColor Green
        } else {
            Write-Host "   [ERRO] Falha ao reinstalar dependencias" -ForegroundColor Red
        }
    }
} else {
    Write-Host "   [OK] Dependencias principais encontradas" -ForegroundColor Green
}

Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  LIMPEZA CONCLUIDA" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Agora inicie o frontend com:" -ForegroundColor Yellow
Write-Host "  npx expo start --lan --clear" -ForegroundColor White
Write-Host ""
Write-Host "OU use o script start-all.ps1 na pasta pai" -ForegroundColor Yellow

