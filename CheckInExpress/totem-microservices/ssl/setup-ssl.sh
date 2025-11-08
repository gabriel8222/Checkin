#!/bin/bash

# 🔒 Script de configuração SSL/TLS para o Totem
# Configura SSL para desenvolvimento e produção

echo "🔒 Configurando SSL/TLS para o Totem..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para log
log() {
    echo -e "${GREEN}[$(date +'%Y-%m-%d %H:%M:%S')] $1${NC}"
}

error() {
    echo -e "${RED}[ERROR] $1${NC}"
    exit 1
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Verificar se estamos no diretório correto
if [ ! -f "docker-compose.yml" ]; then
    error "Execute este script no diretório totem-microservices"
fi

# Criar diretórios SSL se não existirem
log "Criando estrutura de diretórios SSL..."
mkdir -p ssl/certs ssl/private ssl/conf

# Verificar se OpenSSL está disponível
if ! command -v openssl &> /dev/null; then
    warning "OpenSSL não encontrado. Instalando..."
    
    # Detectar sistema operacional
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get update && sudo apt-get install -y openssl
    elif [[ "$OSTYPE" == "darwin"* ]]; then
        brew install openssl
    else
        error "OpenSSL não está disponível. Instale manualmente."
    fi
fi

# Gerar certificados SSL
log "Gerando certificados SSL..."

# Chave privada
openssl genrsa -out ssl/private/totem.key 2048
if [ $? -ne 0 ]; then
    error "Falha ao gerar chave privada"
fi

# Certificado auto-assinado
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req
if [ $? -ne 0 ]; then
    error "Falha ao gerar certificado"
fi

# Certificado para desenvolvimento
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem-dev.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req

# Certificado para produção
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem-prod.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req

# Configurar permissões
chmod 600 ssl/private/totem.key
chmod 644 ssl/certs/totem.crt
chmod 644 ssl/certs/totem-dev.crt
chmod 644 ssl/certs/totem-prod.crt

log "Certificados SSL gerados com sucesso!"

# Verificar certificados
info "Verificando certificados..."
openssl x509 -in ssl/certs/totem.crt -text -noout | grep -E "(Subject:|DNS:|IP Address:)"

# Configurar hosts para desenvolvimento
log "Configurando hosts para desenvolvimento..."
if [ -f "/etc/hosts" ]; then
    if ! grep -q "totem.local" /etc/hosts; then
        echo "127.0.0.1 totem.local" | sudo tee -a /etc/hosts
        info "Adicionado totem.local ao /etc/hosts"
    fi
    
    if ! grep -q "dev.totem.local" /etc/hosts; then
        echo "127.0.0.1 dev.totem.local" | sudo tee -a /etc/hosts
        info "Adicionado dev.totem.local ao /etc/hosts"
    fi
else
    warning "Arquivo /etc/hosts não encontrado. Adicione manualmente:"
    echo "127.0.0.1 totem.local"
    echo "127.0.0.1 dev.totem.local"
fi

# Criar arquivo .env para SSL
log "Criando arquivo de configuração SSL..."
cat > .env.ssl << EOF
# SSL/TLS Configuration
SSL_ENABLED=true
SSL_CERT_PATH=./ssl/certs/totem.crt
SSL_KEY_PATH=./ssl/private/totem.key

# Development URLs
DEV_HTTPS_URL=https://totem.local
DEV_HTTP_URL=http://totem.local

# Production URLs (configure according to your domain)
PROD_HTTPS_URL=https://totem.hotel.com
PROD_HTTP_URL=http://totem.hotel.com

# Azure Face API (configure with your credentials)
AZURE_FACE_API_KEY=your-azure-face-api-key
AZURE_FACE_ENDPOINT=https://your-region.cognitiveservices.azure.com/

# Redis Password
REDIS_PASSWORD=redis123

# JWT Secret
JWT_SECRET=your-super-secret-jwt-key-change-in-production
EOF

# Configurar Docker para SSL
log "Configurando Docker para SSL..."

# Parar containers existentes
docker-compose down 2>/dev/null || true

# Construir e iniciar com SSL
log "Construindo e iniciando containers com SSL..."
docker-compose -f docker-compose.ssl.yml up -d --build

# Verificar se os containers estão rodando
log "Verificando status dos containers..."
docker-compose -f docker-compose.ssl.yml ps

# Testar SSL
log "Testando configuração SSL..."
sleep 10

# Testar HTTPS
if command -v curl &> /dev/null; then
    info "Testando HTTPS..."
    curl -k -I https://totem.local/health 2>/dev/null && info "✅ HTTPS funcionando" || warning "❌ HTTPS não funcionando"
    
    info "Testando redirecionamento HTTP -> HTTPS..."
    curl -I http://totem.local/health 2>/dev/null | grep -q "301" && info "✅ Redirecionamento funcionando" || warning "❌ Redirecionamento não funcionando"
else
    warning "curl não encontrado. Teste manualmente:"
    echo "curl -k https://totem.local/health"
fi

# Instruções finais
echo ""
log "🎉 Configuração SSL concluída!"
echo ""
info "📋 Próximos passos:"
echo "1. Acesse https://totem.local (aceite o certificado auto-assinado)"
echo "2. Configure Azure Face API no arquivo .env.ssl"
echo "3. Para produção, substitua os certificados por certificados válidos"
echo ""
info "🔧 URLs disponíveis:"
echo "   🌐 Frontend: https://totem.local"
echo "   🔌 API Gateway: https://totem.local/api"
echo "   📊 Admin Kong: http://localhost:8001"
echo "   🔍 Health Check: https://totem.local/health"
echo ""
info "📁 Arquivos SSL criados:"
echo "   🔑 Chave privada: ssl/private/totem.key"
echo "   📜 Certificado: ssl/certs/totem.crt"
echo "   🛠️  Dev cert: ssl/certs/totem-dev.crt"
echo "   🚀 Prod cert: ssl/certs/totem-prod.crt"
echo ""
warning "⚠️  IMPORTANTE:"
echo "   - Para desenvolvimento: use os certificados gerados"
echo "   - Para produção: substitua por certificados válidos"
echo "   - Configure DNS para apontar para seu servidor"
echo ""
info "🔧 Para usar com Let's Encrypt em produção:"
echo "   sudo certbot certonly --standalone -d totem.hotel.com"
echo "   cp /etc/letsencrypt/live/totem.hotel.com/fullchain.pem ssl/certs/totem.crt"
echo "   cp /etc/letsencrypt/live/totem.hotel.com/privkey.pem ssl/private/totem.key"
echo ""
log "✅ Configuração SSL concluída com sucesso!"
