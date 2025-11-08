# Script para corrigir versao do React (downgrade de 19 para 18)
# Execute: .\fix-react-version.ps1

Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  CORRIGINDO VERSAO DO REACT" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "React 19 pode causar incompatibilidades com React Native 0.81.5" -ForegroundColor Yellow
Write-Host "Fazendo downgrade para React 18.3.1 (versao estavel)" -ForegroundColor Yellow
Write-Host ""

# 1. Remove node_modules
Write-Host "1. Removendo node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") {
    Remove-Item -Recurse -Force "node_modules" -ErrorAction SilentlyContinue
    Write-Host "   [OK] node_modules removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] node_modules nao existe" -ForegroundColor Yellow
}

# 2. Remove package-lock.json
Write-Host ""
Write-Host "2. Removendo package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") {
    Remove-Item -Force "package-lock.json" -ErrorAction SilentlyContinue
    Write-Host "   [OK] package-lock.json removido" -ForegroundColor Green
} else {
    Write-Host "   [INFO] package-lock.json nao existe" -ForegroundColor Yellow
}

# 3. Limpa cache do npm
Write-Host ""
Write-Host "3. Limpando cache do npm..." -ForegroundColor Yellow
npm cache clean --force
Write-Host "   [OK] Cache limpo" -ForegroundColor Green

# 4. Instala React 18.3.1
Write-Host ""
Write-Host "4. Instalando React 18.3.1..." -ForegroundColor Yellow
npm install react@18.3.1
if ($LASTEXITCODE -ne 0) {
    Write-Host "   [ERRO] Falha ao instalar React 18.3.1" -ForegroundColor Red
    exit 1
}
Write-Host "   [OK] React 18.3.1 instalado" -ForegroundColor Green

# 5. Instala @types/react 18
Write-Host ""
Write-Host "5. Instalando @types/react 18..." -ForegroundColor Yellow
npm install --save-dev @types/react@~18.3.12
if ($LASTEXITCODE -ne 0) {
    Write-Host "   [ERRO] Falha ao instalar @types/react" -ForegroundColor Red
    exit 1
}
Write-Host "   [OK] @types/react instalado" -ForegroundColor Green

# 6. Reinstala todas as dependencias
Write-Host ""
Write-Host "6. Reinstalando todas as dependencias..." -ForegroundColor Yellow
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "   [ERRO] Falha ao reinstalar dependencias" -ForegroundColor Red
    exit 1
}
Write-Host "   [OK] Dependencias reinstaladas" -ForegroundColor Green

# 7. Verifica versoes finais
Write-Host ""
Write-Host "================================================" -ForegroundColor Cyan
Write-Host "  VERIFICANDO VERSOES FINAIS" -ForegroundColor Cyan
Write-Host "================================================" -ForegroundColor Cyan
Write-Host ""
npm list react @types/react --depth=0 2>&1 | Select-String "react@|@types/react@"

Write-Host ""
Write-Host "[OK] React corrigido para versao 18.3.1!" -ForegroundColor Green
Write-Host ""
Write-Host "Agora limpe o cache do Expo e reinicie:" -ForegroundColor Yellow
Write-Host "  Remove-Item -Recurse -Force .expo -ErrorAction SilentlyContinue" -ForegroundColor White
Write-Host "  npx expo start --lan --clear" -ForegroundColor White

