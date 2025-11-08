#!/bin/bash

# Script para iniciar todos os microserviços do CheckIn Express
# Autor: CheckIn Express Team

set -e

echo "🚀 Iniciando microserviços do CheckIn Express..."

# Cores para output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Função para log
log() {
    echo -e "${BLUE}[$(date +'%Y-%m-%d %H:%M:%S')]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

# Verificar se Docker está rodando
if ! docker info > /dev/null 2>&1; then
    error "Docker não está rodando. Por favor, inicie o Docker Desktop."
    exit 1
fi

# Verificar se docker-compose está disponível
if ! command -v docker-compose &> /dev/null; then
    error "docker-compose não está instalado. Por favor, instale o docker-compose."
    exit 1
fi

log "Parando containers existentes..."
docker-compose down --remove-orphans

log "Removendo imagens antigas (opcional)..."
read -p "Deseja remover as imagens antigas? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    docker-compose down --rmi all --volumes --remove-orphans
fi

log "Construindo imagens dos microserviços..."
docker-compose build --parallel

log "Iniciando infraestrutura (bancos de dados, Redis, Kafka)..."
docker-compose up -d zookeeper kafka redis postgres-auth postgres-booking postgres-guest postgres-payment postgres-notification postgres-hotel-management postgres-communication postgres-consumption

log "Aguardando infraestrutura ficar pronta..."
sleep 30

log "Iniciando microserviços..."
docker-compose up -d auth-service booking-service guest-service payment-service notification-service hotel-management-service consumption-service communication-service

log "Aguardando microserviços ficarem prontos..."
sleep 20

log "Iniciando gateway..."
docker-compose up -d gateway

log "Aguardando gateway ficar pronto..."
sleep 10

log "Iniciando observabilidade (Prometheus, Grafana, Jaeger)..."
docker-compose up -d prometheus grafana jaeger

log "Iniciando frontend..."
docker-compose up -d frontend

log "Verificando status dos serviços..."
docker-compose ps

echo ""
success "🎉 Todos os microserviços foram iniciados com sucesso!"
echo ""
echo "📊 Serviços disponíveis:"
echo "  • Gateway: http://localhost:3000"
echo "  • Frontend: http://localhost:3001"
echo "  • Grafana: http://localhost:3000 (admin/admin)"
echo "  • Jaeger: http://localhost:16686"
echo "  • Prometheus: http://localhost:9090"
echo ""
echo "🔧 Microserviços:"
echo "  • Auth Service: http://localhost:4001"
echo "  • Booking Service: http://localhost:4002"
echo "  • Guest Service: http://localhost:4003"
echo "  • Payment Service: http://localhost:4004"
echo "  • Notification Service: http://localhost:4005"
echo "  • Hotel Management Service: http://localhost:4006"
echo "  • Consumption Service: http://localhost:4007"
echo "  • Communication Service: http://localhost:4008"
echo ""
echo "📋 Comandos úteis:"
echo "  • Ver logs: docker-compose logs -f [service-name]"
echo "  • Parar tudo: docker-compose down"
echo "  • Status: docker-compose ps"
echo "  • Rebuild: docker-compose build [service-name]"
echo ""
warning "⚠️  Lembre-se de configurar as variáveis de ambiente no arquivo .env"
