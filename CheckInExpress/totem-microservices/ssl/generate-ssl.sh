#!/bin/bash

# 🔒 Script para gerar certificados SSL/TLS para o Totem
# Compatível com Windows (Git Bash), Linux e macOS

echo "🔒 Gerando certificados SSL/TLS para o Totem..."

# Verificar se OpenSSL está disponível
if ! command -v openssl &> /dev/null; then
    echo "❌ OpenSSL não encontrado. Instalando..."
    
    # Windows (Git Bash)
    if [[ "$OSTYPE" == "msys" ]]; then
        echo "📝 Para Windows, instale OpenSSL via:"
        echo "   1. Chocolatey: choco install openssl"
        echo "   2. Ou baixe de: https://slproweb.com/products/Win32OpenSSL.html"
        exit 1
    fi
    
    # Linux
    if [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get update && sudo apt-get install -y openssl
    fi
    
    # macOS
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install openssl
    fi
fi

# Criar diretórios se não existirem
mkdir -p ssl/certs ssl/private ssl/conf

# Gerar chave privada
echo "🔑 Gerando chave privada..."
openssl genrsa -out ssl/private/totem.key 2048

# Gerar certificado auto-assinado
echo "📜 Gerando certificado auto-assinado..."
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req

# Gerar certificado para desenvolvimento com SAN
echo "🛠️ Gerando certificado para desenvolvimento..."
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem-dev.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req

# Gerar certificado para produção
echo "🚀 Gerando certificado para produção..."
openssl req -new -x509 -key ssl/private/totem.key -out ssl/certs/totem-prod.crt -days 365 -config ssl/conf/totem.conf -extensions v3_req

# Configurar permissões
chmod 600 ssl/private/totem.key
chmod 644 ssl/certs/totem.crt
chmod 644 ssl/certs/totem-dev.crt
chmod 644 ssl/certs/totem-prod.crt

# Verificar certificados
echo "✅ Verificando certificados gerados..."
openssl x509 -in ssl/certs/totem.crt -text -noout | grep -E "(Subject:|DNS:|IP Address:)"

echo ""
echo "🎉 Certificados SSL gerados com sucesso!"
echo ""
echo "📁 Arquivos criados:"
echo "   🔑 Chave privada: ssl/private/totem.key"
echo "   📜 Certificado: ssl/certs/totem.crt"
echo "   🛠️  Dev cert: ssl/certs/totem-dev.crt"
echo "   🚀 Prod cert: ssl/certs/totem-prod.crt"
echo ""
echo "⚠️  IMPORTANTE:"
echo "   - Para desenvolvimento: use os certificados gerados"
echo "   - Para produção: substitua por certificados válidos"
echo "   - Configure DNS para apontar para seu servidor"
echo ""
echo "🔧 Para usar com Let's Encrypt em produção:"
echo "   sudo certbot certonly --standalone -d totem.hotel.com"
