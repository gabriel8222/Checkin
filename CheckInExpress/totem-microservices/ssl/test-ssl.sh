#!/bin/bash

# 🔒 Script de teste SSL/TLS para o Totem
# Testa todas as funcionalidades SSL implementadas

echo "🔒 Testando configuração SSL/TLS do Totem..."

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
}

warning() {
    echo -e "${YELLOW}[WARNING] $1${NC}"
}

info() {
    echo -e "${BLUE}[INFO] $1${NC}"
}

# Contadores
TESTS_TOTAL=0
TESTS_PASSED=0
TESTS_FAILED=0

# Função para executar teste
run_test() {
    local test_name="$1"
    local test_command="$2"
    
    TESTS_TOTAL=$((TESTS_TOTAL + 1))
    
    info "Testando: $test_name"
    
    if eval "$test_command" > /dev/null 2>&1; then
        log "✅ PASS: $test_name"
        TESTS_PASSED=$((TESTS_PASSED + 1))
        return 0
    else
        error "❌ FAIL: $test_name"
        TESTS_FAILED=$((TESTS_FAILED + 1))
        return 1
    fi
}

# Verificar se estamos no diretório correto
if [ ! -f "docker-compose.yml" ]; then
    error "Execute este script no diretório totem-microservices"
    exit 1
fi

echo ""
log "🚀 Iniciando testes SSL/TLS..."
echo ""

# ===========================================
# TESTE 1: Verificar arquivos SSL
# ===========================================
log "📁 Verificando arquivos SSL..."

run_test "Certificado SSL existe" "[ -f ssl/certs/totem.crt ]"
run_test "Chave privada existe" "[ -f ssl/private/totem.key ]"
run_test "Configuração OpenSSL existe" "[ -f ssl/conf/totem.conf ]"
run_test "Configuração Nginx SSL existe" "[ -f nginx/nginx-ssl.conf ]"
run_test "Configuração Kong SSL existe" "[ -f api-gateway/kong-ssl.yml ]"

# ===========================================
# TESTE 2: Verificar containers Docker
# ===========================================
log "🐳 Verificando containers Docker..."

# Verificar se docker-compose está rodando
if docker-compose -f docker-compose.ssl.yml ps | grep -q "Up"; then
    run_test "Containers SSL rodando" "docker-compose -f docker-compose.ssl.yml ps | grep -q Up"
else
    warning "Containers SSL não estão rodando. Iniciando..."
    docker-compose -f docker-compose.ssl.yml up -d --build
    sleep 30
fi

# ===========================================
# TESTE 3: Verificar conectividade HTTP
# ===========================================
log "🌐 Testando conectividade HTTP..."

run_test "Nginx responde HTTP" "curl -s -o /dev/null -w '%{http_code}' http://localhost/health | grep -q '301'"
run_test "Kong responde HTTP" "curl -s -o /dev/null -w '%{http_code}' http://localhost:8000/health | grep -q '200'"

# ===========================================
# TESTE 4: Verificar conectividade HTTPS
# ===========================================
log "🔒 Testando conectividade HTTPS..."

run_test "Nginx responde HTTPS" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/health | grep -q '200'"
run_test "Kong responde HTTPS" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost:8443/health | grep -q '200'"

# ===========================================
# TESTE 5: Verificar certificados SSL
# ===========================================
log "📜 Verificando certificados SSL..."

if command -v openssl &> /dev/null; then
    run_test "Certificado válido" "openssl x509 -in ssl/certs/totem.crt -text -noout > /dev/null"
    run_test "Chave privada válida" "openssl rsa -in ssl/private/totem.key -check > /dev/null"
else
    warning "OpenSSL não encontrado. Pulando testes de certificado."
fi

# ===========================================
# TESTE 6: Verificar redirecionamento HTTP -> HTTPS
# ===========================================
log "🔄 Testando redirecionamento HTTP -> HTTPS..."

run_test "Redirecionamento funciona" "curl -s -I http://localhost/health | grep -q 'Location.*https'"

# ===========================================
# TESTE 7: Verificar headers de segurança
# ===========================================
log "🛡️ Verificando headers de segurança..."

run_test "HSTS header presente" "curl -k -s -I https://localhost/health | grep -q 'Strict-Transport-Security'"
run_test "X-Frame-Options presente" "curl -k -s -I https://localhost/health | grep -q 'X-Frame-Options'"
run_test "X-Content-Type-Options presente" "curl -k -s -I https://localhost/health | grep -q 'X-Content-Type-Options'"

# ===========================================
# TESTE 8: Verificar APIs dos microsserviços
# ===========================================
log "🔌 Testando APIs dos microsserviços..."

run_test "Session Service API" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/api/v1/sessions | grep -q '200'"
run_test "Validation Service API" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/api/v1/validations | grep -q '200'"
run_test "Facial Service API" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/api/v1/facial | grep -q '200'"
run_test "Notification Service API" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/api/v1/notifications | grep -q '200'"

# ===========================================
# TESTE 9: Verificar WebSocket SSL
# ===========================================
log "🔌 Testando WebSocket SSL..."

run_test "WebSocket endpoint acessível" "curl -k -s -o /dev/null -w '%{http_code}' https://localhost/socket.io/ | grep -q '200'"

# ===========================================
# TESTE 10: Verificar logs
# ===========================================
log "📋 Verificando logs..."

run_test "Logs Nginx acessíveis" "docker exec nginx-ssl-proxy ls /var/log/nginx/ > /dev/null 2>&1"
run_test "Logs Kong acessíveis" "docker exec kong-ssl-gateway kong health > /dev/null 2>&1"

# ===========================================
# RESULTADOS FINAIS
# ===========================================
echo ""
log "📊 RESULTADOS DOS TESTES SSL/TLS:"
echo ""
info "Total de testes: $TESTS_TOTAL"
log "✅ Testes aprovados: $TESTS_PASSED"
error "❌ Testes falharam: $TESTS_FAILED"

# Calcular porcentagem
if [ $TESTS_TOTAL -gt 0 ]; then
    PERCENTAGE=$((TESTS_PASSED * 100 / TESTS_TOTAL))
    info "📈 Taxa de sucesso: $PERCENTAGE%"
fi

echo ""

# Determinar status final
if [ $TESTS_FAILED -eq 0 ]; then
    log "🎉 TODOS OS TESTES SSL/TLS PASSARAM!"
    log "✅ Sistema SSL está funcionando perfeitamente!"
    echo ""
    info "🌐 URLs disponíveis:"
    echo "   🔒 HTTPS: https://localhost"
    echo "   🔌 API: https://localhost/api"
    echo "   📊 Admin: http://localhost:8001"
    echo "   🔍 Health: https://localhost/health"
    echo ""
    info "🔧 Próximos passos:"
    echo "   1. Configure Azure Face API no arquivo env.ssl"
    echo "   2. Para produção, substitua certificados por certificados válidos"
    echo "   3. Configure DNS para apontar para seu servidor"
    exit 0
else
    error "⚠️  ALGUNS TESTES FALHARAM!"
    echo ""
    warning "🔧 Possíveis soluções:"
    echo "   1. Verifique se todos os containers estão rodando"
    echo "   2. Execute: docker-compose -f docker-compose.ssl.yml up -d"
    echo "   3. Aguarde alguns minutos para os serviços iniciarem"
    echo "   4. Verifique os logs: docker-compose -f docker-compose.ssl.yml logs"
    echo ""
    info "📋 Para mais detalhes, execute:"
    echo "   docker-compose -f docker-compose.ssl.yml ps"
    echo "   docker-compose -f docker-compose.ssl.yml logs"
    exit 1
fi
