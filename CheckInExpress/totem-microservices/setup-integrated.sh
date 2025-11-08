#!/bin/bash

# ===========================================
# SCRIPT DE CONFIGURAÇÃO INTEGRADA
# TOTEM MICROSSERVIÇOS + BACKEND PRINCIPAL
# ===========================================

set -e

echo "🚀 Iniciando configuração integrada do CheckInExpress..."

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

warn() {
    echo -e "${YELLOW}[$(date +'%Y-%m-%d %H:%M:%S')] WARNING: $1${NC}"
}

error() {
    echo -e "${RED}[$(date +'%Y-%m-%d %H:%M:%S')] ERROR: $1${NC}"
    exit 1
}

# Verificar se Docker está rodando
if ! docker info > /dev/null 2>&1; then
    error "Docker não está rodando. Por favor, inicie o Docker e tente novamente."
fi

# Verificar se Docker Compose está disponível
if ! command -v docker-compose &> /dev/null; then
    error "Docker Compose não está instalado. Por favor, instale o Docker Compose e tente novamente."
fi

log "Verificando estrutura de diretórios..."

# Verificar se estamos no diretório correto
if [ ! -f "docker-compose.integrated.yml" ]; then
    error "Execute este script a partir do diretório totem-microservices/"
fi

# Verificar se o backend principal existe
if [ ! -d "../backend" ]; then
    error "Diretório ../backend não encontrado. Certifique-se de que o backend principal está na estrutura correta."
fi

log "Criando arquivo .env integrado..."

# Copiar arquivo de configuração
if [ -f "config-integrated.env" ]; then
    cp config-integrated.env .env
    log "Arquivo .env criado com sucesso!"
else
    error "Arquivo config-integrated.env não encontrado!"
fi

log "Verificando dependências do backend principal..."

# Verificar se os serviços do backend principal existem
BACKEND_SERVICES=(
    "services/event-bus-service"
    "services/reservation-service"
    "services/identity-service"
    "services/checkin-service"
    "services/notification-service"
    "services/auth-service"
    "services/api-gateway"
)

for service in "${BACKEND_SERVICES[@]}"; do
    if [ ! -d "../backend/$service" ]; then
        error "Serviço $service não encontrado no backend principal!"
    fi
done

log "Todos os serviços do backend principal encontrados!"

log "Verificando dependências dos microsserviços do totem..."

# Verificar se os microsserviços do totem existem
TOTEM_SERVICES=(
    "session-service"
    "validation-service"
    "facial-service"
    "notification-service"
)

for service in "${TOTEM_SERVICES[@]}"; do
    if [ ! -d "$service" ]; then
        error "Microsserviço $service não encontrado!"
    fi
done

log "Todos os microsserviços do totem encontrados!"

log "Parando containers existentes (se houver)..."

# Parar containers existentes
docker-compose -f docker-compose.integrated.yml down --remove-orphans 2>/dev/null || true

log "Construindo imagens dos microsserviços do totem..."

# Construir imagens dos microsserviços do totem
for service in "${TOTEM_SERVICES[@]}"; do
    log "Construindo $service..."
    docker-compose -f docker-compose.integrated.yml build $service
done

log "Construindo imagens do backend principal..."

# Construir imagens do backend principal
for service in "${BACKEND_SERVICES[@]}"; do
    log "Construindo $service..."
    docker-compose -f docker-compose.integrated.yml build $(basename $service)
done

log "Iniciando serviços..."

# Iniciar serviços
docker-compose -f docker-compose.integrated.yml up -d

log "Aguardando serviços ficarem prontos..."

# Aguardar serviços ficarem prontos
sleep 30

log "Verificando status dos serviços..."

# Verificar status dos serviços
docker-compose -f docker-compose.integrated.yml ps

log "Testando conectividade..."

# Testar conectividade dos serviços principais
SERVICES=(
    "http://localhost:3000"  # API Gateway Principal
    "http://localhost:3001"  # Event Bus
    "http://localhost:3002"  # Reservation Service
    "http://localhost:3003"  # Identity Service
    "http://localhost:3004"  # Checkin Service
    "http://localhost:3005"  # Notification Service
    "http://localhost:3006"  # Auth Service
    "http://localhost:3007"  # Session Service
    "http://localhost:3008"  # Validation Service
    "http://localhost:3009"  # Facial Service
    "http://localhost:3010"  # Notification Service Totem
    "http://localhost:3011"  # WebSocket Service
    "http://localhost:8000"  # Kong API Gateway
)

for service in "${SERVICES[@]}"; do
    if curl -s "$service/health" > /dev/null 2>&1; then
        log "✅ $service está funcionando"
    else
        warn "⚠️  $service não está respondendo (pode estar inicializando)"
    fi
done

log "Configuração integrada concluída!"

echo ""
echo "🎉 SISTEMA INTEGRADO INICIADO COM SUCESSO!"
echo ""
echo "📋 INFORMAÇÕES IMPORTANTES:"
echo "================================"
echo "🔗 Backend Principal (API Gateway): http://localhost:3000"
echo "🔗 Kong API Gateway (Totem): http://localhost:8000"
echo "🔗 RabbitMQ Management: http://localhost:15672"
echo "🔗 Kong Admin: http://localhost:8001"
echo ""
echo "📊 Serviços do Backend Principal:"
echo "  - Event Bus: http://localhost:3001"
echo "  - Reservation: http://localhost:3002"
echo "  - Identity: http://localhost:3003"
echo "  - Checkin: http://localhost:3004"
echo "  - Notification: http://localhost:3005"
echo "  - Auth: http://localhost:3006"
echo ""
echo "📊 Microsserviços do Totem:"
echo "  - Session: http://localhost:3007"
echo "  - Validation: http://localhost:3008"
echo "  - Facial: http://localhost:3009"
echo "  - Notification: http://localhost:3010"
echo "  - WebSocket: http://localhost:3011"
echo ""
echo "🗄️  Bancos de Dados:"
echo "  - Principal: localhost:5432"
echo "  - Sessions: localhost:5434"
echo "  - Validations: localhost:5435"
echo "  - Facial: localhost:5436"
echo ""
echo "🔧 Comandos úteis:"
echo "  - Ver logs: docker-compose -f docker-compose.integrated.yml logs -f"
echo "  - Parar: docker-compose -f docker-compose.integrated.yml down"
echo "  - Reiniciar: docker-compose -f docker-compose.integrated.yml restart"
echo ""
echo "🚀 Pronto para testar a integração end-to-end!"
