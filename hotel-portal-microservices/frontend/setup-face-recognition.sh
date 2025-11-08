#!/bin/bash

# ===========================================
# SETUP - Módulo de Reconhecimento Facial
# CheckIn Express
# ===========================================

echo "🚀 Configurando módulo de reconhecimento facial..."
echo ""

# Verificar se estamos na pasta correta
if [ ! -f "package.json" ]; then
    echo "❌ Execute este script na pasta frontend/"
    exit 1
fi

# 1. Instalar dependências
echo "📦 Instalando dependências..."
npm install @azure/cognitiveservices-face @azure/ms-rest-js jsqr qrcode --legacy-peer-deps
npm install --save-dev @types/qrcode --legacy-peer-deps

echo "✅ Dependências instaladas!"
echo ""

# 2. Verificar arquivo .env.local
echo "🔧 Verificando configuração..."
if [ ! -f ".env.local" ]; then
    echo "⚠️  Arquivo .env.local não encontrado!"
    echo ""
    echo "📝 Criando arquivo de configuração..."
    
    cat > .env.local << EOF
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
EOF
    
    echo "✅ Arquivo .env.local criado!"
    echo ""
    echo "⚠️  IMPORTANTE: Configure suas credenciais Azure no arquivo .env.local"
    echo "   Edite o arquivo e substitua:"
    echo "   - NEXT_PUBLIC_AZURE_FACE_ENDPOINT"
    echo "   - NEXT_PUBLIC_AZURE_FACE_KEY"
    echo ""
else
    echo "✅ Arquivo .env.local encontrado!"
fi

# 3. Testar configuração
echo "🧪 Testando configuração..."
node test-face-api.js

echo ""
echo "🎉 Setup concluído!"
echo ""
echo "📋 Próximos passos:"
echo "   1. Configure suas credenciais Azure no .env.local"
echo "   2. Execute: npm run dev"
echo "   3. Acesse: http://localhost:3001/manual-checkin"
echo "   4. Teste o módulo de reconhecimento facial"
echo ""
echo "📚 Documentação: AZURE_SETUP.md"
echo "🔧 Teste: node test-face-api.js"






