# 🔗 CONFIGURAÇÃO DAS URLs ENTRE MICROSSERVIÇOS

## 📋 **RESUMO DA CONFIGURAÇÃO**

Este documento descreve como configurar as URLs de comunicação entre os microsserviços do totem e o backend principal do CheckInExpress.

## 🚀 **INÍCIO RÁPIDO**

### **1. Configuração Automática (Recomendado)**

```bash
# No diretório totem-microservices/
./setup-integrated.sh
```

### **2. Configuração Manual**

```bash
# 1. Copiar arquivo de configuração
cp config-integrated.env .env

# 2. Iniciar serviços integrados
docker-compose -f docker-compose.integrated.yml up -d

# 3. Testar integração
./test-integration.sh
```

## 📊 **MAPEAMENTO DE PORTAS**

### **Backend Principal (CheckInExpress)**
| Serviço | Porta | URL |
|---------|-------|-----|
| API Gateway | 3000 | http://localhost:3000 |
| Event Bus | 3001 | http://localhost:3001 |
| Reservation | 3002 | http://localhost:3002 |
| Identity | 3003 | http://localhost:3003 |
| Checkin | 3004 | http://localhost:3004 |
| Notification | 3005 | http://localhost:3005 |
| Auth | 3006 | http://localhost:3006 |

### **Microsserviços do Totem**
| Serviço | Porta | URL |
|---------|-------|-----|
| Session | 3007 | http://localhost:3007 |
| Validation | 3008 | http://localhost:3008 |
| Facial | 3009 | http://localhost:3009 |
| Notification | 3010 | http://localhost:3010 |
| WebSocket | 3011 | http://localhost:3011 |

### **Infraestrutura**
| Serviço | Porta | URL |
|---------|-------|-----|
| Kong API Gateway | 8000 | http://localhost:8000 |
| Kong Admin | 8001 | http://localhost:8001 |
| RabbitMQ Management | 15672 | http://localhost:15672 |

## 🗄️ **BANCOS DE DADOS**

### **Backend Principal**
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379
- **RabbitMQ**: localhost:5672

### **Microsserviços do Totem**
- **Sessions DB**: localhost:5434
- **Validations DB**: localhost:5435
- **Facial DB**: localhost:5436
- **Redis**: localhost:6380
- **RabbitMQ**: localhost:5672 (compartilhado)

## 🔧 **CONFIGURAÇÕES DE AMBIENTE**

### **Variáveis Principais**

```env
# Backend Principal
MAIN_BACKEND_URL=http://localhost:3000
MAIN_API_GATEWAY_URL=http://localhost:3000
MAIN_RESERVATION_SERVICE_URL=http://localhost:3002
MAIN_IDENTITY_SERVICE_URL=http://localhost:3003
MAIN_CHECKIN_SERVICE_URL=http://localhost:3004
MAIN_NOTIFICATION_SERVICE_URL=http://localhost:3005
MAIN_AUTH_SERVICE_URL=http://localhost:3006
MAIN_EVENT_BUS_SERVICE_URL=http://localhost:3001

# Microsserviços do Totem
TOTEM_SESSION_SERVICE_URL=http://localhost:3007
TOTEM_VALIDATION_SERVICE_URL=http://localhost:3008
TOTEM_FACIAL_SERVICE_URL=http://localhost:3009
TOTEM_NOTIFICATION_SERVICE_URL=http://localhost:3010
TOTEM_WEBSOCKET_URL=http://localhost:3011
```

## 🔗 **COMUNICAÇÃO ENTRE SERVIÇOS**

### **1. Totem → Backend Principal**

```typescript
// Validation Service chama Backend Principal
const response = await axios.post(
  'http://localhost:3000/api/v1/totem/validate/reservation',
  {
    reservationCode: 'ABC123',
    operationType: 'CHECKIN'
  }
);
```

### **2. Backend Principal → Totem**

```typescript
// Backend Principal notifica Totem
await axios.post(
  'http://localhost:3007/api/v1/sessions/complete',
  {
    sessionId: 'session-123',
    status: 'COMPLETED'
  }
);
```

### **3. Eventos Assíncronos (RabbitMQ)**

```typescript
// Publicar evento
await this.rabbitmqService.publish('session.completed', {
  sessionId: 'session-123',
  totemId: 'TOTEM001',
  operationType: 'CHECKIN'
});

// Consumir evento
@RabbitSubscribe('session.completed')
async handleSessionCompleted(data: any) {
  // Processar evento
}
```

## 🧪 **TESTES DE INTEGRAÇÃO**

### **Testar Conectividade**

```bash
# Testar todos os serviços
./test-integration.sh

# Testar serviço específico
curl http://localhost:3000/health
curl http://localhost:3007/health
```

### **Testar Fluxo Completo**

```bash
# 1. Criar sessão
curl -X POST http://localhost:3007/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{"totemId": "TOTEM001", "operationType": "CHECKIN"}'

# 2. Validar QR Code
curl -X POST http://localhost:3008/api/v1/validations/qr \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "session-123", "qrData": "qr-data", "operationType": "CHECKIN"}'

# 3. Validar Facial
curl -X POST http://localhost:3009/api/v1/facial/validate \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "session-123", "faceId": "face-123", "confidenceScore": 0.95}'

# 4. Completar Check-in
curl -X POST http://localhost:3000/api/v1/totem/checkin/complete \
  -H "Content-Type: application/json" \
  -d '{"sessionId": "session-123", "reservationCode": "ABC123", "completedAt": "2024-01-01T00:00:00Z"}'
```

## 🚨 **SOLUÇÃO DE PROBLEMAS**

### **Problema: Serviço não responde**

```bash
# Verificar status dos containers
docker-compose -f docker-compose.integrated.yml ps

# Ver logs do serviço
docker-compose -f docker-compose.integrated.yml logs -f [service-name]

# Reiniciar serviço
docker-compose -f docker-compose.integrated.yml restart [service-name]
```

### **Problema: Erro de conexão**

```bash
# Verificar se as portas estão livres
netstat -an | grep :3000
netstat -an | grep :3007

# Verificar logs de rede
docker-compose -f docker-compose.integrated.yml logs -f api-gateway-main
```

### **Problema: Banco de dados não conecta**

```bash
# Verificar status do PostgreSQL
docker-compose -f docker-compose.integrated.yml logs -f postgres-main

# Verificar conectividade
docker exec -it postgres-main psql -U postgres -d checkin_express
```

## 📈 **MONITORAMENTO**

### **Health Checks**

- **Backend Principal**: http://localhost:3000/health
- **Session Service**: http://localhost:3007/health
- **Validation Service**: http://localhost:3008/health
- **Facial Service**: http://localhost:3009/health
- **Notification Service**: http://localhost:3010/health

### **Logs**

```bash
# Ver todos os logs
docker-compose -f docker-compose.integrated.yml logs -f

# Ver logs de um serviço específico
docker-compose -f docker-compose.integrated.yml logs -f session-service
```

## 🔒 **SEGURANÇA**

### **Configurações de CORS**

```env
CORS_ORIGINS=*
```

### **Rate Limiting**

```env
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### **JWT**

```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=24h
```

## 🚀 **PRÓXIMOS PASSOS**

1. **Configurar Azure Face API**
2. **Implementar frontend do totem**
3. **Configurar SSL para produção**
4. **Implementar monitoramento avançado**
5. **Configurar CI/CD**

## 📞 **SUPORTE**

Para dúvidas ou problemas:

1. Verificar logs dos serviços
2. Executar testes de integração
3. Consultar documentação específica de cada serviço
4. Verificar configurações de ambiente

---

**✅ Sistema configurado e pronto para uso!**
