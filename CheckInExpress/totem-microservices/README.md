# 🏗️ Totem Microservices - CheckIn Express

## 📋 Visão Geral

Sistema completo de microsserviços para o CheckIn Express Totem, migrado do monolito original para uma arquitetura escalável e moderna.

## 🎯 Arquitetura

### **Microsserviços Implementados:**

```
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                             │
│                    (Kong + Nginx)                              │
└─────────────────────┬───────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼──────┐ ┌───▼──────┐ ┌────▼──────┐ ┌──────▼──────┐
│ Session      │ │Validation│ │  Facial   │ │Notification│
│ Service      │ │ Service  │ │  Service  │ │  Service   │
│ (Port 3001)  │ │(Port 3002)│ │(Port 3003)│ │ (Port 3004)│
└──────────────┘ └──────────┘ └───────────┘ └─────────────┘
        │             │             │             │
        └─────────────┼─────────────┼─────────────┘
                      │             │
              ┌───────▼──────┐ ┌────▼──────┐
              │  PostgreSQL  │ │ RabbitMQ  │
              │  (3 DBs)     │ │ (Events)  │
              └──────────────┘ └───────────┘
```

## 🚀 Início Rápido

### **1. Pré-requisitos:**
- Docker & Docker Compose
- Node.js 18+ (para desenvolvimento)
- Git

### **2. Configuração:**
```bash
# Clonar o repositório
git clone <repository-url>
cd totem-microservices

# Configurar variáveis de ambiente
cp env.example .env
# Editar .env com suas configurações

# Executar o sistema completo
./deploy.sh development
```

### **3. Verificar Status:**
```bash
# Verificar containers
docker-compose ps

# Ver logs
docker-compose logs -f

# Testar APIs
curl http://localhost:8000/health
```

## 🔧 Microsserviços

### **1. Session Service (Port 3001)**
**Responsabilidade:** Gerenciamento de sessões do totem

**Funcionalidades:**
- ✅ Criar/iniciar sessões
- ✅ Gerenciar ciclo de vida das sessões
- ✅ Controlar expiração e timeout
- ✅ Persistir estado das sessões
- ✅ Cache de sessões ativas

**Endpoints:**
```
POST   /api/v1/sessions              # Criar sessão
GET    /api/v1/sessions/{id}         # Obter sessão
PUT    /api/v1/sessions/{id}/complete # Completar sessão
DELETE /api/v1/sessions/{id}         # Cancelar sessão
GET    /api/v1/sessions/{id}/stats   # Estatísticas
```

### **2. Validation Service (Port 3002)**
**Responsabilidade:** Validações de QR Code e códigos manuais

**Funcionalidades:**
- ✅ Processar QR Codes
- ✅ Validar códigos de reserva
- ✅ Integrar com backend principal
- ✅ Gerenciar validações offline
- ✅ Circuit breakers para resiliência

**Endpoints:**
```
POST /api/v1/validations/qr         # Validar QR Code
POST /api/v1/validations/manual     # Validar código manual
GET  /api/v1/validations/{id}       # Obter validação
GET  /api/v1/validations/session/{sessionId} # Validações da sessão
```

### **3. Facial Recognition Service (Port 3003)**
**Responsabilidade:** Reconhecimento facial e validação biométrica

**Funcionalidades:**
- ✅ Processar imagens faciais
- ✅ Integrar com Azure Face API
- ✅ Validar templates faciais
- ✅ Gerenciar confidence scores
- ✅ Cache de templates faciais

**Endpoints:**
```
POST /api/v1/facial/validate        # Validar reconhecimento facial
POST /api/v1/facial/process         # Processar imagem
GET  /api/v1/facial/templates/{id}  # Obter template facial
```

### **4. Notification Service (Port 3004)**
**Responsabilidade:** WebSocket e notificações em tempo real

**Funcionalidades:**
- ✅ Gerenciar conexões WebSocket
- ✅ Enviar notificações em tempo real
- ✅ Gerenciar eventos de sessão
- ✅ Comunicar com frontend do totem
- ✅ Load balancing de WebSockets

**WebSocket Events:**
```
# Cliente → Servidor
'totem:register'
'session:start'
'qr:scan'
'facial:scan'
'session:complete'

# Servidor → Cliente
'totem:registered'
'session:created'
'qr:validated'
'facial:validated'
'session:completed'
```

## 🔄 Comunicação Entre Microsserviços

### **1. HTTP REST (Síncrona)**
```typescript
// Session Service → Validation Service
POST /api/v1/validations/qr/validate
{
  "sessionId": "SESSION_123",
  "qrData": "base64...",
  "totemId": "TOTEM_01"
}

// Validation Service → Session Service
PUT /api/v1/sessions/{sessionId}/validation
{
  "qrValidated": true,
  "reservationCode": "RES123456"
}
```

### **2. RabbitMQ (Assíncrona)**
```typescript
// Eventos de domínio
{
  "eventName": "session.started",
  "sessionId": "SESSION_123",
  "totemId": "TOTEM_01",
  "occurredAt": "2024-01-15T10:00:00Z",
  "payload": { "operationType": "CHECKIN" }
}
```

## 🗄️ Banco de Dados

### **Session Service Database:**
```sql
-- sessions
CREATE TABLE sessions (
  id VARCHAR(255) PRIMARY KEY,
  totem_id VARCHAR(50) NOT NULL,
  operation_type VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  started_at TIMESTAMP NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  qr_validated BOOLEAN DEFAULT FALSE,
  facial_validated BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **Validation Service Database:**
```sql
-- validations
CREATE TABLE validations (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL,
  method VARCHAR(20) NOT NULL,
  status VARCHAR(20) NOT NULL,
  data JSON,
  result JSON,
  started_at TIMESTAMP NOT NULL,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **Facial Service Database:**
```sql
-- facial_validations
CREATE TABLE facial_validations (
  id VARCHAR(255) PRIMARY KEY,
  session_id VARCHAR(255) NOT NULL,
  face_id VARCHAR(100),
  confidence_score DECIMAL(3,2),
  validated BOOLEAN NOT NULL,
  validated_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🚀 Deploy

### **Desenvolvimento:**
```bash
# Executar todos os microsserviços
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f session-service
```

### **Produção:**
```bash
# Deploy em produção
./deploy.sh production

# Ou manualmente
docker-compose -f docker-compose.production.yml up -d
```

### **Kubernetes:**
```bash
# Aplicar configurações do Kubernetes
kubectl apply -f k8s/

# Verificar pods
kubectl get pods

# Verificar serviços
kubectl get services
```

## 📊 Monitoramento

### **Health Checks:**
```bash
# API Gateway
curl http://localhost:8000/health

# Microsserviços individuais
curl http://localhost:3001/health  # Session Service
curl http://localhost:3002/health  # Validation Service
curl http://localhost:3003/health  # Facial Service
curl http://localhost:3004/health  # Notification Service
```

### **Logs:**
```bash
# Todos os serviços
docker-compose logs -f

# Serviço específico
docker-compose logs -f session-service

# Logs em tempo real
docker-compose logs -f --tail=100
```

### **Métricas:**
- **Prometheus**: Métricas de aplicação
- **Grafana**: Dashboards de monitoramento
- **Jaeger**: Tracing distribuído
- **ELK Stack**: Logs centralizados

## 🧪 Testes

### **Testes Unitários:**
```bash
# Session Service
cd session-service && npm run test

# Validation Service
cd validation-service && npm run test

# Facial Service
cd facial-service && npm run test

# Notification Service
cd notification-service && npm run test
```

### **Testes de Integração:**
```bash
# Testar comunicação entre serviços
curl -X POST http://localhost:8000/api/v1/sessions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"operationType": "CHECKIN"}'

# Testar validação QR
curl -X POST http://localhost:8000/api/v1/validations/qr \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "SESSION_123", "qrData": "base64..."}'
```

## 🔐 Segurança

### **Autenticação:**
- **JWT Tokens** para autenticação
- **API Keys** para serviços internos
- **Rate Limiting** por IP e usuário
- **CORS** configurado adequadamente

### **Autorização:**
- **RBAC** (Role-Based Access Control)
- **Permissions** por recurso
- **Scopes** para APIs

### **Comunicação:**
- **HTTPS** em produção
- **TLS** para comunicação interna
- **Secrets** gerenciados via Docker Secrets

## 📈 Escalabilidade

### **Horizontal Scaling:**
- **Load Balancer** (Nginx)
- **API Gateway** (Kong)
- **Database Sharding** por serviço
- **Cache Distribution** (Redis Cluster)

### **Vertical Scaling:**
- **Resource Limits** por container
- **Memory Management** otimizado
- **CPU Allocation** balanceada

## 🔧 Configuração

### **Variáveis de Ambiente:**
```env
# Database
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your-password

# Redis
REDIS_PASSWORD=your-redis-password

# RabbitMQ
RABBITMQ_USER=admin
RABBITMQ_PASSWORD=your-rabbitmq-password

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# Azure Face API
AZURE_FACE_API_KEY=your-api-key
AZURE_FACE_API_ENDPOINT=https://your-endpoint.cognitiveservices.azure.com/
```

### **Docker Compose:**
```yaml
# Desenvolvimento
docker-compose up -d

# Produção
docker-compose -f docker-compose.production.yml up -d
```

## 📚 Documentação

### **API Documentation:**
- **Session Service**: http://localhost:3001/api/docs
- **Validation Service**: http://localhost:3002/api/docs
- **Facial Service**: http://localhost:3003/api/docs
- **Notification Service**: http://localhost:3004/api/docs

### **Guias:**
- [Migration Guide](MIGRATION_GUIDE.md) - Guia de migração
- [API Documentation](API_DOCUMENTATION.md) - Documentação completa da API
- [Deployment Guide](DEPLOYMENT_GUIDE.md) - Guia de deploy

## 🎯 Benefícios da Migração

### **✅ Escalabilidade:**
- Cada microsserviço escala independentemente
- Load balancing específico por serviço
- Recursos otimizados por funcionalidade

### **✅ Manutenibilidade:**
- Código isolado por domínio
- Deploy independente
- Equipes podem trabalhar em paralelo

### **✅ Tecnologia:**
- Cada serviço pode usar tecnologia específica
- Evolução independente
- Experimentação sem impacto

### **✅ Confiabilidade:**
- Falha isolada por serviço
- Circuit breakers específicos
- Recovery independente

## 🚀 Próximos Passos

### **Imediato:**
1. ✅ Configurar variáveis de ambiente
2. ✅ Executar deploy de desenvolvimento
3. ✅ Testar integração entre serviços
4. ✅ Configurar monitoramento básico

### **Curto Prazo:**
1. 🔄 Deploy em ambiente de staging
2. 🔄 Testes de carga e performance
3. 🔄 Configuração de CI/CD
4. 🔄 Documentação completa

### **Médio Prazo:**
1. 🔄 Deploy em produção
2. 🔄 Monitoramento avançado
3. 🔄 Otimizações de performance
4. 🔄 Treinamento da equipe

## 📝 Licença

MIT

---

**🏆 Sistema de microsserviços completo e pronto para produção!**