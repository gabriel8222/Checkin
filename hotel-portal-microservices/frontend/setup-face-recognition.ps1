# ===========================================
# SETUP - Módulo de Reconhecimento Facial
# CheckIn Express
# ===========================================

Write-Host "🚀 Configurando módulo de reconhecimento facial..." -ForegroundColor Green
Write-Host ""

# Verificar se estamos na pasta correta
if (-not (Test-Path "package.json")) {
    Write-Host "❌ Execute este script na pasta frontend/" -ForegroundColor Red
    exit 1
}

# 1. Instalar dependências
Write-Host "📦 Instalando dependências..." -ForegroundColor Yellow
npm install @azure/cognitiveservices-face @azure/ms-rest-js jsqr qrcode --legacy-peer-deps
npm install --save-dev @types/qrcode --legacy-peer-deps

Write-Host "✅ Dependências instaladas!" -ForegroundColor Green
Write-Host ""

# 2. Verificar arquivo .env.local
Write-Host "🔧 Verificando configuração..." -ForegroundColor Yellow
if (-not (Test-Path ".env.local")) {
    Write-Host "⚠️  Arquivo .env.local não encontrado!" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "📝 Criando arquivo de configuração..." -ForegroundColor Yellow
    
    $envContent = @"
# ===========================================
# CHECKIN EXPRESS - CONFIGURAÇÃO LOCAL
# ===========================================

# API Configuration
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1

# ===========================================
# AZURE FACE API CONFIGURATION
# ===========================================
# IMPORTANTE: Substitua pelos seus valores reais do Azure
# Para obter as credenciais:
# 1. Acesse: https://portal.azure.com
# 2. Crie um recurso "Face API"
# 3. Copie o Endpoint e a Chave de API

# Endpoint da Azure Face API (SUBSTITUA PELA SUA URL)
NEXT_PUBLIC_AZURE_FACE_ENDPOINT=https://your-face-api.cognitiveservices.azure.com/

# Chave da Azure Face API (SUBSTITUA PELA SUA CHAVE)
NEXT_PUBLIC_AZURE_FACE_KEY=your-azure-face-api-key-here

# ===========================================
# CARD PRINTER CONFIGURATION
# ===========================================
NEXT_PUBLIC_CARD_PRINTER_ENDPOINT=http://localhost:8080

# ===========================================
# WEBSOCKET CONFIGURATION
# ===========================================
NEXT_PUBLIC_WEBSOCKET_URL=ws://localhost:3000

# ===========================================
# APP CONFIGURATION
# ===========================================
NEXT_PUBLIC_APP_NAME=CheckIn Express
NEXT_PUBLIC_APP_VERSION=1.0.0

# ===========================================
# DEVELOPMENT SETTINGS
# ===========================================
NODE_ENV=development
"@
    
    $envContent | Out-File -FilePath ".env.local" -Encoding UTF8
    
    Write-Host "✅ Arquivo .env.local criado!" -ForegroundColor Green
    Write-Host ""
    Write-Host "⚠️  IMPORTANTE: Configure suas credenciais Azure no arquivo .env.local" -ForegroundColor Yellow
    Write-Host "   Edite o arquivo e substitua:" -ForegroundColor Yellow
    Write-Host "   - NEXT_PUBLIC_AZURE_FACE_ENDPOINT" -ForegroundColor Yellow
    Write-Host "   - NEXT_PUBLIC_AZURE_FACE_KEY" -ForegroundColor Yellow
    Write-Host ""
} else {
    Write-Host "✅ Arquivo .env.local encontrado!" -ForegroundColor Green
}

# 3. Testar configuração
Write-Host "🧪 Testando configuração..." -ForegroundColor Yellow
node test-face-api.js

Write-Host ""
Write-Host "🎉 Setup concluído!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Cyan
Write-Host "   1. Configure suas credenciais Azure no .env.local" -ForegroundColor White
Write-Host "   2. Execute: npm run dev" -ForegroundColor White
Write-Host "   3. Acesse: http://localhost:3001/manual-checkin" -ForegroundColor White
Write-Host "   4. Teste o módulo de reconhecimento facial" -ForegroundColor White
Write-Host ""
Write-Host "📚 Documentação: AZURE_SETUP.md" -ForegroundColor Cyan
Write-Host "🔧 Teste: node test-face-api.js" -ForegroundColor Cyan






