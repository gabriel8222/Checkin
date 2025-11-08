# 🚀 Guia de Migração - Totem Backend para Microsserviços

## 📋 Visão Geral

Este guia detalha a migração completa do `totem-backend` monolítico para uma arquitetura de microsserviços, mantendo todas as funcionalidades existentes e melhorando escalabilidade, manutenibilidade e deploy independente.

## 🎯 Arquitetura de Destino

### **Microsserviços Criados:**

```
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                             │
│                    (Kong - Port 8000)                          │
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

## 🔄 Plano de Migração

### **Fase 1: Preparação ✅**
- [x] Análise da estrutura atual
- [x] Design da arquitetura de microsserviços
- [x] Identificação dos domínios
- [x] Criação da estrutura base

### **Fase 2: Implementação dos Microsserviços ✅**
- [x] **Session Service** - Gerenciamento de sessões
- [x] **Validation Service** - Validações de QR e códigos
- [ ] **Facial Recognition Service** - Reconhecimento facial
- [ ] **Notification Service** - WebSocket e notificações
- [ ] **API Gateway** - Roteamento e autenticação

### **Fase 3: Configuração de Comunicação**
- [ ] Configuração RabbitMQ para eventos
- [ ] Configuração HTTP REST entre serviços
- [ ] Configuração de circuit breakers
- [ ] Configuração de fallbacks

### **Fase 4: Deploy e Orquestração**
- [ ] Docker Compose para desenvolvimento
- [ ] Kubernetes para produção
- [ ] Configuração de monitoramento
- [ ] Configuração de logs centralizados

### **Fase 5: Migração Gradual**
- [ ] Deploy paralelo
- [ ] Testes de integração
- [ ] Migração de tráfego
- [ ] Descomissionamento do monolito

## 🏗️ Estrutura dos Microsserviços

### **1. Session Service (Port 3001)**
**Responsabilidade:** Gerenciamento de sessões do totem

**Funcionalidades:**
- ✅ Criar/iniciar sessões
- ✅ Gerenciar ciclo de vida das sessões
- ✅ Controlar expiração e timeout
- ✅ Persistir estado das sessões
- ✅ Cache de sessões ativas

**Tecnologias:**
- NestJS + CQRS + DDD
- PostgreSQL + Prisma
- Redis Cache
- RabbitMQ Events
- JWT Authentication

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

**Tecnologias:**
- NestJS + CQRS + DDD
- PostgreSQL + Prisma
- Redis Cache
- RabbitMQ Events
- Axios para HTTP calls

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

**Tecnologias:**
- NestJS + CQRS + DDD
- PostgreSQL + Prisma
- Redis Cache
- Azure Face API
- Sharp para processamento de imagem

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

**Tecnologias:**
- NestJS + WebSocket
- Socket.io
- Redis para scaling
- RabbitMQ Events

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

## 🗄️ Banco de Dados por Microsserviço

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

## 🚀 Deploy e Execução

### **Desenvolvimento:**
```bash
# Clonar repositório
git clone <repository-url>
cd totem-microservices

# Executar todos os microsserviços
docker-compose up -d

# Verificar status
docker-compose ps

# Ver logs
docker-compose logs -f session-service
```

### **Produção:**
```bash
# Build das imagens
docker-compose -f docker-compose.prod.yml build

# Deploy em produção
docker-compose -f docker-compose.prod.yml up -d

# Verificar saúde
curl http://localhost:8000/health
```

## 🔧 Configuração

### **Variáveis de Ambiente:**
```env
# Database URLs
DATABASE_URL_SESSIONS=postgresql://user:pass@localhost:5434/sessions_db
DATABASE_URL_VALIDATIONS=postgresql://user:pass@localhost:5435/validations_db
DATABASE_URL_FACIAL=postgresql://user:pass@localhost:5436/facial_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6380
REDIS_PASSWORD=redis123

# RabbitMQ
RABBITMQ_URL=amqp://admin:admin123@localhost:5672

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=24h

# API Gateway
API_GATEWAY_URL=http://localhost:8000
```

## 📊 Monitoramento

### **Health Checks:**
```bash
# Session Service
curl http://localhost:3001/health

# Validation Service
curl http://localhost:3002/health

# Facial Service
curl http://localhost:3003/health

# Notification Service
curl http://localhost:3004/health

# API Gateway
curl http://localhost:8000/health
```

### **Logs Centralizados:**
```bash
# Ver logs de todos os serviços
docker-compose logs -f

# Ver logs específicos
docker-compose logs -f session-service
docker-compose logs -f validation-service
```

## 🧪 Testes

### **Testes Unitários:**
```bash
# Session Service
cd session-service
npm run test

# Validation Service
cd validation-service
npm run test

# Facial Service
cd facial-service
npm run test

# Notification Service
cd notification-service
npm run test
```

### **Testes de Integração:**
```bash
# Testar comunicação entre serviços
curl -X POST http://localhost:3001/api/v1/sessions \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"operationType": "CHECKIN"}'

# Testar validação QR
curl -X POST http://localhost:3002/api/v1/validations/qr \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "SESSION_123", "qrData": "base64..."}'
```

## 🔄 Migração Gradual

### **Estratégia Blue-Green:**
1. **Deploy Blue**: Microsserviços em paralelo
2. **Testes**: Validação completa
3. **Switch Green**: Redirecionar tráfego
4. **Cleanup Blue**: Remover monolito

### **Estratégia Canary:**
1. **Deploy**: 10% do tráfego para microsserviços
2. **Monitoramento**: Métricas e logs
3. **Escalação**: 50% → 100% gradualmente
4. **Validação**: Confirmação de estabilidade

## 📈 Benefícios da Migração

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

## 🎯 Próximos Passos

### **Imediato:**
1. ✅ Completar implementação dos microsserviços restantes
2. ✅ Configurar comunicação entre serviços
3. ✅ Implementar testes de integração
4. ✅ Configurar monitoramento

### **Curto Prazo:**
1. 🔄 Deploy em ambiente de staging
2. 🔄 Testes de carga e performance
3. 🔄 Configuração de CI/CD
4. 🔄 Documentação completa

### **Médio Prazo:**
1. 🔄 Migração gradual em produção
2. 🔄 Monitoramento e alertas
3. 🔄 Otimizações de performance
4. 🔄 Treinamento da equipe

## 📝 Conclusão

A migração para microsserviços oferece:

- **Escalabilidade** horizontal independente
- **Manutenibilidade** melhorada
- **Deploy** independente por serviço
- **Tecnologia** flexível por domínio
- **Confiabilidade** com falhas isoladas

**🚀 O sistema está pronto para evolução e crescimento!**
