#!/bin/bash

# Totem Microservices Deployment Script
# This script deploys the complete microservices architecture

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENVIRONMENT=${1:-development}
VERSION=${2:-latest}
DOCKER_REGISTRY=${3:-totem-microservices}

echo -e "${BLUE}🚀 Starting Totem Microservices Deployment${NC}"
echo -e "${BLUE}Environment: ${ENVIRONMENT}${NC}"
echo -e "${BLUE}Version: ${VERSION}${NC}"
echo -e "${BLUE}Registry: ${DOCKER_REGISTRY}${NC}"
echo ""

# Function to print status
print_status() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    print_error "Docker is not running. Please start Docker and try again."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    print_error "Docker Compose is not installed. Please install Docker Compose and try again."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    print_warning ".env file not found. Creating from template..."
    cp env.example .env
    print_warning "Please edit .env file with your configuration before running again."
    exit 1
fi

# Build images
print_status "Building Docker images..."

if [ "$ENVIRONMENT" = "production" ]; then
    print_status "Building production images..."
    
    # Build Session Service
    docker build -t ${DOCKER_REGISTRY}/session-service:${VERSION} ./session-service/
    print_status "Session Service image built"
    
    # Build Validation Service
    docker build -t ${DOCKER_REGISTRY}/validation-service:${VERSION} ./validation-service/
    print_status "Validation Service image built"
    
    # Build Facial Service
    docker build -t ${DOCKER_REGISTRY}/facial-service:${VERSION} ./facial-service/
    print_status "Facial Service image built"
    
    # Build Notification Service
    docker build -t ${DOCKER_REGISTRY}/notification-service:${VERSION} ./notification-service/
    print_status "Notification Service image built"
    
    print_status "All production images built successfully"
else
    print_status "Using development images (will be built by docker-compose)"
fi

# Stop existing containers
print_status "Stopping existing containers..."
docker-compose -f docker-compose.yml down --remove-orphans || true

if [ "$ENVIRONMENT" = "production" ]; then
    docker-compose -f docker-compose.production.yml down --remove-orphans || true
fi

# Start services
print_status "Starting services..."

if [ "$ENVIRONMENT" = "production" ]; then
    print_status "Starting production environment..."
    docker-compose -f docker-compose.production.yml up -d
else
    print_status "Starting development environment..."
    docker-compose up -d
fi

# Wait for services to be healthy
print_status "Waiting for services to be healthy..."

# Function to check service health
check_service_health() {
    local service_name=$1
    local port=$2
    local max_attempts=30
    local attempt=1
    
    while [ $attempt -le $max_attempts ]; do
        if curl -f http://localhost:${port}/health > /dev/null 2>&1; then
            print_status "${service_name} is healthy"
            return 0
        fi
        
        echo -e "${YELLOW}Waiting for ${service_name}... (${attempt}/${max_attempts})${NC}"
        sleep 10
        ((attempt++))
    done
    
    print_error "${service_name} failed to become healthy"
    return 1
}

# Check service health
check_service_health "Session Service" "3001"
check_service_health "Validation Service" "3002"
check_service_health "Facial Service" "3003"
check_service_health "Notification Service" "3004"
check_service_health "API Gateway" "8000"

# Run database migrations
print_status "Running database migrations..."

# Session Service migrations
docker-compose exec session-service npx prisma migrate deploy || print_warning "Session Service migration failed"

# Validation Service migrations
docker-compose exec validation-service npx prisma migrate deploy || print_warning "Validation Service migration failed"

# Facial Service migrations
docker-compose exec facial-service npx prisma migrate deploy || print_warning "Facial Service migration failed"

print_status "Database migrations completed"

# Display service information
echo ""
echo -e "${GREEN}🎉 Deployment completed successfully!${NC}"
echo ""
echo -e "${BLUE}📊 Service Information:${NC}"
echo -e "  • Session Service:     http://localhost:3001"
echo -e "  • Validation Service:  http://localhost:3002"
echo -e "  • Facial Service:      http://localhost:3003"
echo -e "  • Notification Service: http://localhost:3004"
echo -e "  • API Gateway:         http://localhost:8000"
echo -e "  • WebSocket:           ws://localhost:3005"
echo ""
echo -e "${BLUE}📚 API Documentation:${NC}"
echo -e "  • Session Service:     http://localhost:3001/api/docs"
echo -e "  • Validation Service:  http://localhost:3002/api/docs"
echo -e "  • Facial Service:      http://localhost:3003/api/docs"
echo -e "  • Notification Service: http://localhost:3004/api/docs"
echo ""
echo -e "${BLUE}🏥 Health Checks:${NC}"
echo -e "  • API Gateway:         http://localhost:8000/health"
echo -e "  • Session Service:     http://localhost:3001/health"
echo -e "  • Validation Service:  http://localhost:3002/health"
echo -e "  • Facial Service:      http://localhost:3003/health"
echo -e "  • Notification Service: http://localhost:3004/health"
echo ""
echo -e "${BLUE}🔧 Management:${NC}"
echo -e "  • View logs:           docker-compose logs -f"
echo -e "  • Stop services:       docker-compose down"
echo -e "  • Restart services:    docker-compose restart"
echo ""

# Test API endpoints
print_status "Testing API endpoints..."

# Test API Gateway health
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    print_status "API Gateway is responding"
else
    print_warning "API Gateway health check failed"
fi

# Test Session Service through API Gateway
if curl -f http://localhost:8000/api/v1/sessions > /dev/null 2>&1; then
    print_status "Session Service is accessible through API Gateway"
else
    print_warning "Session Service API test failed"
fi

print_status "Deployment verification completed"

echo ""
echo -e "${GREEN}🎯 Next Steps:${NC}"
echo -e "  1. Configure your frontend to use the API Gateway (http://localhost:8000)"
echo -e "  2. Set up SSL certificates for production"
echo -e "  3. Configure monitoring and logging"
echo -e "  4. Set up backup strategies for databases"
echo -e "  5. Configure load balancing for high availability"
echo ""
echo -e "${GREEN}🚀 Totem Microservices is ready!${NC}"
