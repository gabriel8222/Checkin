#!/bin/bash

# 🚀 CheckIn Express - Complete System Setup Script
# This script sets up both the main backend and totem backend

set -e

echo "🏨 CheckIn Express - Complete System Setup"
echo "=========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Function to print colored output
print_status() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

print_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check if Docker is running
check_docker() {
    print_status "Checking Docker..."
    if ! docker info >/dev/null 2>&1; then
        print_error "Docker is not running. Please start Docker Desktop."
        exit 1
    fi
    print_success "Docker is running"
}

# Setup main backend
setup_main_backend() {
    print_status "Setting up main backend..."
    
    cd CheckInExpress/backend
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        if [ -f .env.example ]; then
            cp .env.example .env
            print_warning "Created .env from .env.example - please configure your environment variables"
        else
            print_warning "No .env.example found - you'll need to create .env manually"
        fi
    fi
    
    # Start services
    print_status "Starting main backend services..."
    docker-compose down --remove-orphans
    docker-compose up -d
    
    # Wait for services to be healthy
    print_status "Waiting for services to be healthy..."
    sleep 30
    
    # Check health
    max_attempts=30
    attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -s http://localhost:3000/health >/dev/null 2>&1; then
            print_success "Main backend is healthy"
            break
        fi
        
        attempt=$((attempt + 1))
        print_status "Waiting for main backend... (attempt $attempt/$max_attempts)"
        sleep 10
    done
    
    if [ $attempt -eq $max_attempts ]; then
        print_error "Main backend failed to start after $max_attempts attempts"
        exit 1
    fi
    
    cd ../..
}

# Setup totem backend
setup_totem_backend() {
    print_status "Setting up totem backend..."
    
    cd CheckInExpress/totem-backend
    
    # Copy environment file if it doesn't exist
    if [ ! -f .env ]; then
        cat > .env << EOF
# Environment
NODE_ENV=development

# Server
PORT=4000
WEBSOCKET_PORT=4001

# Database
DATABASE_URL=postgresql://postgres:postgres123@localhost:5433/totem_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6380
REDIS_PASSWORD=redis123

# RabbitMQ
RABBITMQ_URL=amqp://admin:admin123@localhost:5673

# Backend App API Gateway
API_GATEWAY_URL=http://localhost:3000

# JWT
JWT_SECRET=totem-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:4200,http://localhost:8080

# Session Configuration
SESSION_TIMEOUT_MINUTES=30
SESSION_MAX_IDLE_MINUTES=5

# QR Code Configuration
QR_CODE_EXPIRY_SECONDS=300

# Facial Recognition
FACIAL_RECOGNITION_THRESHOLD=0.7
FACIAL_RECOGNITION_MAX_ATTEMPTS=3

# Totem Configuration
TOTEM_ID=TOTEM_LOBBY_01
TOTEM_LOCATION=LOBBY
EOF
        print_success "Created .env for totem backend"
    fi
    
    # Install dependencies
    if [ ! -d node_modules ]; then
        print_status "Installing totem backend dependencies..."
        npm install
    fi
    
    # Start services
    print_status "Starting totem backend services..."
    docker-compose down --remove-orphans
    docker-compose up -d
    
    # Wait for services to be healthy
    print_status "Waiting for totem services to be healthy..."
    sleep 20
    
    # Run database migrations
    print_status "Running database migrations..."
    npx prisma migrate dev --name init
    npx prisma generate
    
    # Seed database
    print_status "Seeding database..."
    npm run prisma:seed
    
    # Check health
    max_attempts=20
    attempt=0
    
    while [ $attempt -lt $max_attempts ]; do
        if curl -s http://localhost:4000/health >/dev/null 2>&1; then
            print_success "Totem backend is healthy"
            break
        fi
        
        attempt=$((attempt + 1))
        print_status "Waiting for totem backend... (attempt $attempt/$max_attempts)"
        sleep 10
    done
    
    if [ $attempt -eq $max_attempts ]; then
        print_error "Totem backend failed to start after $max_attempts attempts"
        exit 1
    fi
    
    cd ../..
}

# Test integration
test_integration() {
    print_status "Testing integration between backends..."
    
    # Test main backend health
    if curl -s http://localhost:3000/health >/dev/null 2>&1; then
        print_success "Main backend: OK"
    else
        print_error "Main backend: NOT RESPONDING"
        return 1
    fi
    
    # Test totem backend health
    if curl -s http://localhost:4000/health >/dev/null 2>&1; then
        print_success "Totem backend: OK"
    else
        print_error "Totem backend: NOT RESPONDING"
        return 1
    fi
    
    # Test totem -> gateway communication
    if curl -s http://localhost:4000/health/backend-api >/dev/null 2>&1; then
        print_success "Totem → Gateway communication: OK"
    else
        print_warning "Totem → Gateway communication: CHECK CONFIGURATION"
    fi
    
    print_success "Integration test completed"
}

# Display service URLs
show_urls() {
    echo ""
    echo "🌐 Service URLs:"
    echo "==============="
    echo "Main Backend API:      http://localhost:3000"
    echo "Main Backend Docs:     http://localhost:3000/api/docs"
    echo "Totem Backend API:     http://localhost:4000"
    echo "Totem Backend Docs:    http://localhost:4000/api/docs"
    echo "RabbitMQ Management:   http://localhost:15672 (admin/admin123)"
    echo "RabbitMQ Totem:        http://localhost:15673 (admin/admin123)"
    echo ""
    echo "🔧 Database Connections:"
    echo "========================"
    echo "Main PostgreSQL:       localhost:5432 (postgres/postgres123)"
    echo "Totem PostgreSQL:      localhost:5433 (postgres/postgres123)"
    echo "Main Redis:            localhost:6379"
    echo "Totem Redis:           localhost:6380"
    echo ""
    echo "📊 Health Checks:"
    echo "=================="
    echo "Main Backend:          curl http://localhost:3000/health"
    echo "Totem Backend:         curl http://localhost:4000/health"
    echo "Integration:           curl http://localhost:4000/health/backend-api"
}

# Main execution
main() {
    print_status "Starting complete system setup..."
    
    # Check prerequisites
    check_docker
    
    # Setup backends
    setup_main_backend
    setup_totem_backend
    
    # Test integration
    test_integration
    
    # Show URLs
    show_urls
    
    print_success "🎉 Complete system setup finished!"
    print_status "Both backends are running and communicating with each other."
    print_status "Check the URLs above to access the services."
}

# Execute main function
main "$@"
