# 🔗 Integration Guide - Totem Backend ↔ App Backend

## 📋 Visão Geral

Este guia detalha como configurar e executar a comunicação completa entre o **Totem Backend** e o **Backend do App Mobile** através do API Gateway e sistema de eventos.

## 🏗️ Arquitetura de Integração

```mermaid
graph TB
    subgraph "Totem System"
        TF[Totem Frontend]
        TB[Totem Backend :4000]
        TR[Redis Totem]
        TDB[PostgreSQL Totem]
        TRQ[RabbitMQ Totem]
    end

    subgraph "App System"
        AF[App Frontend]
        AG[API Gateway :3000]
        AB[App Backend Services]
        AR[Redis App]
        ADB[PostgreSQL App]
        ARQ[RabbitMQ App]
    end

    TF -->|REST API| TB
    TB -->|Events| TRQ
    TB -->|Cache| TR
    TB -->|Persistence| TDB
    
    TB -->|HTTP API| AG
    AG -->|Proxy| AB
    AG -->|Events| ARQ
    
    TRQ -.->|Event Bridge| ARQ
    
    AF -->|REST API| AG
    AG -->|Services| AB
```

## 🔧 Configuração de Comunicação

### 1. **Configurar API Gateway do Backend Principal**

Adicionar as seguintes variáveis no `docker-compose.yml` do backend principal:

```yaml
# API Gateway
api-gateway:
  environment:
    # ... existing vars ...
    TOTEM_BACKEND_URL: http://host.docker.internal:4000  # URL do Totem Backend
    TOTEM_SERVICE_ENABLED: true
```

### 2. **Configurar Totem Backend**

No `.env` do totem backend:

```env
# Backend App Integration
API_GATEWAY_URL=http://localhost:3000
EVENT_BRIDGE_ENABLED=true

# RabbitMQ Bridge (optional - for direct event communication)
BRIDGE_RABBITMQ_URL=amqp://admin:admin123@localhost:5672
```

### 3. **Configurar Event Bridge (Opcional)**

Para comunicação direta via eventos entre os RabbitMQ:

```yaml
# docker-compose.yml (adicionar ao backend principal)
event-bridge:
  image: rabbitmq-federation-plugin
  environment:
    SOURCE_RABBITMQ: amqp://admin:admin123@rabbitmq:5672
    TARGET_RABBITMQ: amqp://admin:admin123@host.docker.internal:5673
  networks:
    - checkin-network
```

## 📡 Fluxos de Comunicação

### **Check-in Flow Completo**

```mermaid
sequenceDiagram
    participant TF as Totem Frontend
    participant TB as Totem Backend
    participant AG as API Gateway
    participant CS as Checkin Service
    participant IS as Identity Service
    participant RS as Reservation Service

    TF->>TB: POST /session/start (CHECKIN)
    TB->>TF: Session created

    TF->>TB: POST /validation/qr (image)
    TB->>TB: Scan QR from image
    TB->>AG: POST /api/v1/totem/validate/qr
    AG->>RS: Validate reservation
    AG->>IS: Get guest data
    AG->>CS: Validate checkin rules
    AG->>TB: Validation response + guest data
    TB->>TF: QR validated + guest info

    TF->>TB: POST /validation/facial (image)
    TB->>TB: Azure Face API comparison
    TB->>AG: POST /api/v1/totem/validate/facial
    AG->>IS: Validate facial result
    AG->>TB: Facial validation response
    TB->>TF: Facial validated

    TF->>TB: POST /session/{id}/complete
    TB->>AG: POST /api/v1/totem/checkin/completed
    AG->>CS: Process checkin completion
    AG->>RS: Update reservation status
    AG->>TB: Checkin approved + room number
    TB->>TF: Checkin completed
```

### **Check-out Flow Completo**

```mermaid
sequenceDiagram
    participant TF as Totem Frontend
    participant TB as Totem Backend
    participant AG as API Gateway
    participant CS as Checkin Service
    participant RS as Reservation Service

    TF->>TB: POST /session/start (CHECKOUT)
    TB->>TF: Session created

    TF->>TB: POST /validation/qr OR /validation/manual
    TB->>AG: POST /api/v1/totem/validate/reservation
    AG->>RS: Validate reservation
    AG->>CS: Validate checkout rules
    AG->>TB: Validation response
    TB->>TF: Validation result

    TF->>TB: POST /session/{id}/complete
    TB->>AG: POST /api/v1/totem/checkout/completed
    AG->>CS: Process checkout completion
    AG->>RS: Update reservation status
    AG->>TB: Checkout approved
    TB->>TF: Checkout completed
```

## 🔄 Event Communication

### **Events: Totem Backend → App Backend**

| Event | Trigger | Payload |
|-------|---------|---------|
| `totem.session.started` | Sessão iniciada | sessionId, totemId, operationType |
| `totem.qr.validated` | QR validado | sessionId, success, method |
| `totem.facial.validated` | Facial validado | sessionId, success, confidence |
| `totem.checkin.completed` | Check-in completo | sessionId, reservationCode, validations |
| `totem.checkout.completed` | Check-out completo | sessionId, reservationCode |

### **Events: App Backend → Totem Backend**

| Event | Trigger | Payload |
|-------|---------|---------|
| `backend.validation.response` | Resposta de validação | sessionId, type, success, data |
| `backend.guest.updated` | Dados do hóspede | sessionId, guestData, hotelData |
| `backend.checkin.approved` | Check-in aprovado | sessionId, approved, roomNumber |
| `backend.checkout.approved` | Check-out aprovado | sessionId, approved |

## 🚀 Setup e Execução

### **1. Executar Backend Principal**

```bash
cd CheckInExpress/backend
docker-compose up -d

# Verificar status
docker-compose ps
```

### **2. Executar Totem Backend**

```bash
cd CheckInExpress/totem-backend
cp .env.example .env
# Editar .env com as configurações corretas

docker-compose up -d

# Verificar status
docker-compose ps
```

### **3. Verificar Comunicação**

```bash
# Health check do backend principal
curl http://localhost:3000/health

# Health check do totem backend
curl http://localhost:4000/health

# Verificar comunicação entre eles
curl http://localhost:4000/health/backend-api
```

## 🧪 Testes de Integração

### **Teste 1: Validação QR via Gateway**

```bash
# 1. Criar sessão no totem
curl -X POST http://localhost:4000/api/v1/totem/session/start \
  -H "Content-Type: application/json" \
  -d '{
    "totemId": "TOTEM_LOBBY_01",
    "operationType": "CHECKIN"
  }'

# 2. Validar QR (será redirecionado para o backend principal)
curl -X POST http://localhost:4000/api/v1/totem/validation/qr \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ABC123",
    "qrData": "eyJyZXNlcnZhdGlvbkNvZGUiOiJSRVMxMjM0NTYifQ=="
  }'
```

### **Teste 2: Validação Manual via Gateway**

```bash
curl -X POST http://localhost:4000/api/v1/totem/validation/manual \
  -H "Content-Type: application/json" \
  -d '{
    "sessionId": "SESSION_ABC123",
    "reservationCode": "RES123456"
  }'
```

### **Teste 3: Comunicação Direta com Gateway**

```bash
# Testar endpoint do totem no API Gateway
curl -X POST http://localhost:3000/api/v1/totem/validate/qr \
  -H "Content-Type: application/json" \
  -H "X-Totem-ID: TOTEM_LOBBY_01" \
  -d '{
    "sessionId": "SESSION_ABC123",
    "qrData": "eyJyZXNlcnZhdGlvbkNvZGUiOiJSRVMxMjM0NTYifQ==",
    "operationType": "CHECKIN"
  }'
```

## 📊 Monitoramento da Integração

### **Health Checks Específicos**

```bash
# Totem Backend
curl http://localhost:4000/health/backend-api    # Conectividade com API Gateway
curl http://localhost:4000/health/messaging      # RabbitMQ do totem
curl http://localhost:4000/health/external       # Azure Face API

# Backend Principal
curl http://localhost:3000/health                # Status geral
curl http://localhost:3000/api/services/status   # Status dos microsserviços
```

### **Logs de Integração**

```bash
# Logs do totem backend
docker logs totem-backend -f

# Logs do API Gateway
docker logs checkin-api-gateway -f

# Logs do RabbitMQ (mensagens)
docker logs checkin-rabbitmq -f
```

## 🔧 Troubleshooting

### **Problemas Comuns**

#### **1. Totem não consegue se comunicar com API Gateway**
```bash
# Verificar conectividade
curl http://localhost:3000/health

# Verificar configuração no totem
curl http://localhost:4000/health/backend-api
```

#### **2. Eventos não estão sendo processados**
```bash
# Verificar RabbitMQ
curl http://localhost:15672  # Management UI
# Login: admin/admin123

# Verificar filas
curl http://localhost:4000/health/messaging
```

#### **3. Azure Face API não configurado**
```bash
# Verificar configuração
curl http://localhost:4000/health/azure-face

# O sistema funcionará com mock responses se não configurado
```

## 📝 Configurações de Produção

### **Variáveis de Ambiente - Produção**

```env
# Totem Backend
NODE_ENV=production
API_GATEWAY_URL=https://api.checkinexpress.com
AZURE_FACE_API_KEY=your-production-key
AZURE_FACE_API_ENDPOINT=https://your-prod-endpoint.cognitiveservices.azure.com/

# Backend Principal
TOTEM_BACKEND_URL=https://totem-api.checkinexpress.com
TOTEM_SERVICE_ENABLED=true
```

### **Load Balancing**

```yaml
# nginx.conf
upstream totem-backend {
    server totem-backend-1:4000;
    server totem-backend-2:4000;
    server totem-backend-3:4000;
}

upstream app-backend {
    server api-gateway-1:3000;
    server api-gateway-2:3000;
    server api-gateway-3:3000;
}
```

## ✅ **Checklist de Integração**

- [ ] Backend principal rodando (`localhost:3000`)
- [ ] Totem backend rodando (`localhost:4000`)
- [ ] RabbitMQ funcionando (ambos os sistemas)
- [ ] PostgreSQL funcionando (ambos os sistemas)
- [ ] Redis funcionando (ambos os sistemas)
- [ ] API Gateway com módulo totem configurado
- [ ] Health checks passando em ambos os sistemas
- [ ] Eventos sendo publicados e consumidos
- [ ] Azure Face API configurado (ou mock habilitado)

## 🎯 **Resultado Final**

Após seguir este guia, você terá:

✅ **Comunicação bidirecional** completa entre totem e app
✅ **Validações integradas** (QR, facial, reserva)
✅ **Sistema de eventos** robusto
✅ **Monitoramento** completo
✅ **Fallbacks** para desenvolvimento
✅ **Documentação** completa via Swagger
