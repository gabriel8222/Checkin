# 🏗️ ARQUITETURA INTEGRADA - TOTEM + BACKEND PRINCIPAL

## 📊 **DIAGRAMA DE ARQUITETURA**

```
┌─────────────────────────────────────────────────────────────────────────────────┐
│                                FRONTEND                                        │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │   Mobile App    │  │   Totem App     │  │   Admin Panel   │                │
│  │   (React Native)│  │   (React Native)│  │   (Web)         │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP/WebSocket
                                    │
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              API GATEWAYS                                      │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │   Kong Gateway  │  │  Main API       │  │   Nginx         │                │
│  │   (Totem)       │  │  Gateway        │  │   (Load Balancer)│                │
│  │   :8000         │  │  :3000          │  │   :80/443       │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP/REST
                                    │
┌─────────────────────────────────────────────────────────────────────────────────┐
│                           MICROSSERVIÇOS DO TOTEM                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Session Service│  │ Validation      │  │  Facial Service │                │
│  │  :3007          │  │ Service         │  │  :3009          │                │
│  │                 │  │ :3008           │  │                 │                │
│  │ - Gerenciar     │  │                 │  │ - Reconhecimento│                │
│  │   sessões       │  │ - Validar QR    │  │   facial        │                │
│  │ - Timeout       │  │ - Validar       │  │ - Azure Face    │                │
│  │ - Status        │  │   reserva       │  │   API           │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Notification   │  │  WebSocket      │  │  Event Bus      │                │
│  │  Service        │  │  Service        │  │  (RabbitMQ)     │                │
│  │  :3010          │  │  :3011          │  │  :5672          │                │
│  │                 │  │                 │  │                 │                │
│  │ - Notificações  │  │ - Real-time     │  │ - Eventos       │                │
│  │ - WebSocket     │  │   comunicação   │  │ - Mensagens     │                │
│  │ - Push/SMS      │  │ - Frontend      │  │ - Integração    │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP/REST + RabbitMQ
                                    │
┌─────────────────────────────────────────────────────────────────────────────────┐
│                          BACKEND PRINCIPAL (CheckInExpress)                    │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Event Bus      │  │  Reservation    │  │  Identity       │                │
│  │  Service        │  │  Service        │  │  Service        │                │
│  │  :3001          │  │  :3002          │  │  :3003          │                │
│  │                 │  │                 │  │                 │                │
│  │ - Eventos       │  │ - Reservas      │  │ - Identidade    │                │
│  │ - Mensagens     │  │ - Check-in/out  │  │ - Biometria     │                │
│  │ - Integração    │  │ - Status        │  │ - Documentos    │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  Checkin        │  │  Notification   │  │  Auth Service   │                │
│  │  Service        │  │  Service        │  │  :3006          │                │
│  │  :3004          │  │  :3005          │  │                 │                │
│  │                 │  │                 │  │ - Autenticação  │                │
│  │ - Processo      │  │ - Notificações  │  │ - JWT           │                │
│  │   check-in      │  │ - Email/SMS     │  │ - Autorização   │                │
│  │ - QR Code       │  │ - Push          │  │ - Usuários      │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ SQL/NoSQL
                                    │
┌─────────────────────────────────────────────────────────────────────────────────┐
│                              BANCOS DE DADOS                                   │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  PostgreSQL     │  │  PostgreSQL     │  │  PostgreSQL     │                │
│  │  (Principal)    │  │  (Sessions)     │  │  (Validations)  │                │
│  │  :5432          │  │  :5434          │  │  :5435          │                │
│  │                 │  │                 │  │                 │                │
│  │ - Reservas      │  │ - Sessões       │  │ - Validações    │                │
│  │ - Identidade    │  │ - Timeouts      │  │ - QR Codes      │                │
│  │ - Check-ins     │  │ - Status        │  │ - Códigos       │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐                │
│  │  PostgreSQL     │  │  Redis          │  │  Redis          │                │
│  │  (Facial)       │  │  (Principal)    │  │  (Totem)        │                │
│  │  :5436          │  │  :6379          │  │  :6380          │                │
│  │                 │  │                 │  │                 │                │
│  │ - Templates     │  │ - Cache         │  │ - Cache         │                │
│  │ - Biometria     │  │ - Sessões       │  │ - Sessões       │                │
│  │ - Face IDs      │  │ - Eventos       │  │ - Eventos       │                │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘                │
└─────────────────────────────────────────────────────────────────────────────────┘
```

## 🔄 **FLUXO DE COMUNICAÇÃO**

### **1. Check-in via QR Code**

```
1. Totem App → Session Service (Criar sessão)
2. Session Service → Validation Service (Validar QR)
3. Validation Service → Backend Principal (Validar reserva)
4. Backend Principal → Identity Service (Buscar dados)
5. Identity Service → Facial Service (Validar facial)
6. Facial Service → Azure Face API (Reconhecimento)
7. Facial Service → Backend Principal (Confirmar)
8. Backend Principal → Checkin Service (Processar)
9. Checkin Service → Notification Service (Notificar)
10. Notification Service → Totem App (Sucesso)
```

### **2. Check-out via QR Code**

```
1. Totem App → Session Service (Criar sessão)
2. Session Service → Validation Service (Validar QR)
3. Validation Service → Backend Principal (Validar reserva)
4. Backend Principal → Checkin Service (Processar checkout)
5. Checkin Service → Notification Service (Notificar)
6. Notification Service → Totem App (Sucesso)
```

### **3. Check-in via Código Manual**

```
1. Totem App → Session Service (Criar sessão)
2. Session Service → Validation Service (Validar código)
3. Validation Service → Backend Principal (Validar reserva)
4. Backend Principal → Identity Service (Buscar dados)
5. Identity Service → Facial Service (Validar facial)
6. Facial Service → Azure Face API (Reconhecimento)
7. Facial Service → Backend Principal (Confirmar)
8. Backend Principal → Checkin Service (Processar)
9. Checkin Service → Notification Service (Notificar)
10. Notification Service → Totem App (Sucesso)
```

## 🔧 **CONFIGURAÇÕES DE REDE**

### **Portas Externas**

| Serviço | Porta | Protocolo | Descrição |
|---------|-------|-----------|-----------|
| Main API Gateway | 3000 | HTTP | API principal |
| Kong Gateway | 8000 | HTTP | Gateway do totem |
| Kong Admin | 8001 | HTTP | Admin do Kong |
| RabbitMQ Management | 15672 | HTTP | Interface web |
| Nginx | 80/443 | HTTP/HTTPS | Load balancer |

### **Portas Internas**

| Serviço | Porta | Protocolo | Descrição |
|---------|-------|-----------|-----------|
| Event Bus | 3001 | HTTP | Eventos |
| Reservation | 3002 | HTTP | Reservas |
| Identity | 3003 | HTTP | Identidade |
| Checkin | 3004 | HTTP | Check-in |
| Notification | 3005 | HTTP | Notificações |
| Auth | 3006 | HTTP | Autenticação |
| Session | 3007 | HTTP | Sessões |
| Validation | 3008 | HTTP | Validações |
| Facial | 3009 | HTTP | Facial |
| Notification Totem | 3010 | HTTP | Notificações |
| WebSocket | 3011 | WebSocket | Real-time |

## 🗄️ **BANCOS DE DADOS**

### **PostgreSQL (Principal)**
- **Porta**: 5432
- **Databases**: reservation_db, identity_db, checkin_db, embratur_db, auth_db
- **Uso**: Dados principais do sistema

### **PostgreSQL (Sessions)**
- **Porta**: 5434
- **Database**: sessions_db
- **Uso**: Sessões do totem

### **PostgreSQL (Validations)**
- **Porta**: 5435
- **Database**: validations_db
- **Uso**: Validações de QR e códigos

### **PostgreSQL (Facial)**
- **Porta**: 5436
- **Database**: facial_db
- **Uso**: Templates faciais

### **Redis (Principal)**
- **Porta**: 6379
- **Uso**: Cache e eventos do backend principal

### **Redis (Totem)**
- **Porta**: 6380
- **Uso**: Cache e eventos do totem

## 🔒 **SEGURANÇA**

### **Autenticação**
- **JWT**: Tokens para autenticação
- **CORS**: Configurado para permitir comunicação
- **Rate Limiting**: Limite de requisições por IP

### **Comunicação**
- **HTTPS**: Para produção
- **TLS**: Para comunicação interna
- **Firewall**: Portas específicas

## 📈 **MONITORAMENTO**

### **Health Checks**
- Todos os serviços expõem `/health`
- Verificação automática de status
- Alertas em caso de falha

### **Logs**
- Logs centralizados
- Níveis de log configuráveis
- Rotação automática

### **Métricas**
- Uso de CPU e memória
- Número de requisições
- Tempo de resposta

## 🚀 **DEPLOYMENT**

### **Desenvolvimento**
```bash
docker-compose -f docker-compose.integrated.yml up -d
```

### **Produção**
```bash
docker-compose -f docker-compose.production.yml up -d
```

### **Kubernetes**
```bash
kubectl apply -f k8s/
```

---

**✅ Arquitetura integrada e pronta para uso!**
