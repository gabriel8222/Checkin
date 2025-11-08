# 🎯 Session Service

## 📋 Visão Geral

Microsserviço responsável pelo gerenciamento de sessões do sistema de totens CheckIn Express. Gerencia o ciclo de vida completo das sessões, desde a criação até a conclusão.

## 🏗️ Arquitetura

### **Responsabilidades:**
- ✅ Criação e gerenciamento de sessões
- ✅ Controle de expiração e timeout
- ✅ Validação de transições de estado
- ✅ Persistência de dados de sessão
- ✅ Cache de sessões ativas
- ✅ Publicação de eventos de domínio

### **Tecnologias:**
- **Runtime**: Node.js 18 + TypeScript
- **Framework**: NestJS com CQRS
- **Database**: PostgreSQL + Prisma ORM
- **Cache**: Redis
- **Messaging**: RabbitMQ
- **Auth**: JWT
- **Documentation**: Swagger

## 🚀 Funcionalidades

### **1. Gerenciamento de Sessões**
```typescript
// Criar sessão
POST /api/v1/sessions
{
  "operationType": "CHECKIN",
  "sessionTimeoutMinutes": 30
}

// Obter sessão
GET /api/v1/sessions/{sessionId}

// Completar sessão
PUT /api/v1/sessions/{sessionId}/complete

// Cancelar sessão
DELETE /api/v1/sessions/{sessionId}
```

### **2. Estados da Sessão**
- **ACTIVE**: Sessão ativa e válida
- **COMPLETED**: Sessão concluída com sucesso
- **CANCELLED**: Sessão cancelada pelo usuário
- **EXPIRED**: Sessão expirada por timeout

### **3. Validações**
- **QR Validation**: Validação de QR Code
- **Facial Validation**: Validação facial (apenas check-in)
- **Ready to Complete**: Verifica se pode ser concluída

## 🔧 Instalação e Execução

### **Desenvolvimento:**
```bash
# Instalar dependências
npm install

# Configurar variáveis de ambiente
cp .env.example .env

# Executar migrações
npx prisma migrate dev

# Iniciar em desenvolvimento
npm run start:dev
```

### **Docker:**
```bash
# Executar com Docker Compose
docker-compose up -d

# Verificar logs
docker-compose logs -f session-service
```

### **Produção:**
```bash
# Build da imagem
docker build -t session-service .

# Executar container
docker run -p 3001:3001 session-service
```

## 📊 Endpoints da API

### **Sessions**
- `POST /api/v1/sessions` - Criar sessão
- `GET /api/v1/sessions/{id}` - Obter sessão
- `PUT /api/v1/sessions/{id}/complete` - Completar sessão
- `DELETE /api/v1/sessions/{id}` - Cancelar sessão
- `GET /api/v1/sessions/{id}/stats` - Estatísticas da sessão

### **Health**
- `GET /health` - Health check

### **Documentação**
- `GET /api/docs` - Swagger UI

## 🔐 Autenticação

### **JWT Token:**
```bash
# Headers necessários
Authorization: Bearer <jwt-token>
```

### **Payload JWT:**
```json
{
  "sub": "totem-id",
  "totemId": "TOTEM_LOBBY_01",
  "permissions": ["checkin", "checkout"],
  "iat": 1640995200,
  "exp": 1641081600
}
```

## 🗄️ Banco de Dados

### **Schema Principal:**
```sql
CREATE TABLE sessions (
  id               VARCHAR(255) PRIMARY KEY,
  totem_id         VARCHAR(50) NOT NULL,
  operation_type   VARCHAR(20) NOT NULL,
  status           VARCHAR(20) NOT NULL,
  reservation_code VARCHAR(50),
  started_at       TIMESTAMP NOT NULL,
  expires_at       TIMESTAMP NOT NULL,
  completed_at     TIMESTAMP,
  guest_data       JSON,
  hotel_data       JSON,
  qr_validated     BOOLEAN DEFAULT FALSE,
  facial_validated BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);
```

## 📡 Eventos Publicados

### **Session Events:**
```typescript
// Sessão iniciada
{
  "eventName": "session.started",
  "sessionId": "SESSION_123",
  "totemId": "TOTEM_01",
  "payload": {
    "operationType": "CHECKIN"
  }
}

// Sessão completada
{
  "eventName": "session.completed",
  "sessionId": "SESSION_123",
  "totemId": "TOTEM_01",
  "payload": {
    "operationType": "CHECKIN",
    "reservationCode": "RES123456",
    "completedAt": "2024-01-15T10:30:00Z"
  }
}
```

## 🔄 Comunicação com Outros Serviços

### **HTTP REST:**
- **Validation Service**: Validações de QR e facial
- **Notification Service**: Notificações em tempo real

### **RabbitMQ:**
- **Event Publishing**: Eventos de domínio
- **Event Consumption**: Eventos de outros serviços

## 📈 Monitoramento

### **Health Checks:**
```bash
# Saúde geral
curl http://localhost:3001/health

# Métricas específicas
curl http://localhost:3001/health/detailed
```

### **Logs:**
```bash
# Logs do container
docker logs session-service

# Logs em tempo real
docker logs -f session-service
```

## 🧪 Testes

### **Executar Testes:**
```bash
# Testes unitários
npm run test

# Testes e2e
npm run test:e2e

# Coverage
npm run test:cov
```

## 🔧 Configuração

### **Variáveis de Ambiente:**
```env
# Servidor
PORT=3001
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:postgres123@localhost:5434/sessions_db

# Redis
REDIS_HOST=localhost
REDIS_PORT=6381
REDIS_PASSWORD=redis123

# RabbitMQ
RABBITMQ_URL=amqp://admin:admin123@localhost:5674

# Session
SESSION_TIMEOUT_MINUTES=30

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# CORS
CORS_ORIGINS=*
```

## 🚀 Deploy

### **Docker Compose:**
```yaml
version: '3.8'
services:
  session-service:
    image: session-service:latest
    ports:
      - "3001:3001"
    environment:
      DATABASE_URL: postgresql://user:pass@db:5432/sessions
      REDIS_HOST: redis
      RABBITMQ_URL: amqp://user:pass@rabbitmq:5672
```

### **Kubernetes:**
```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: session-service
spec:
  replicas: 3
  selector:
    matchLabels:
      app: session-service
  template:
    metadata:
      labels:
        app: session-service
    spec:
      containers:
      - name: session-service
        image: session-service:latest
        ports:
        - containerPort: 3001
```

## 📝 Licença

MIT
