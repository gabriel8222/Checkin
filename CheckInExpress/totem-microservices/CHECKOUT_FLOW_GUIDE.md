# 💳 Fluxo de Checkout - CheckIn Express

## 📋 Visão Geral

O fluxo de checkout no CheckIn Express é um processo completo que permite aos hóspedes finalizar sua estadia, visualizar consumos, processar pagamentos e gerar recibos de forma segura e eficiente.

## 🏗️ Arquitetura do Fluxo de Checkout

### **Microsserviços Envolvidos:**

```
┌─────────────────────────────────────────────────────────────────┐
│                        API GATEWAY                             │
│                    (Kong - Port 8000)                          │
└─────────────────────┬───────────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
┌───────▼──────┐ ┌───▼──────┐ ┌────▼──────┐ ┌──────▼──────┐
│   Session    │ │Payment   │ │Notification│ │  Frontend   │
│   Service    │ │ Service  │ │  Service   │ │   App       │
│ (Port 3001)  │ │(Port 3005)│ │(Port 3004)│ │             │
└──────────────┘ └──────────┘ └───────────┘ └─────────────┘
        │             │             │
        └─────────────┼─────────────┘
                      │
              ┌───────▼──────┐
              │  PostgreSQL  │
              │  (4 DBs)     │
              └──────────────┘
```

## 🔄 Fluxo Completo de Checkout

### **1. INÍCIO DO CHECKOUT (Frontend → Session Service)**

```
┌─────────────┐    HTTP POST    ┌─────────────┐    HTTP POST    ┌─────────────┐
│   Totem     │ ──────────────► │ API Gateway │ ──────────────► │   Session   │
│  Frontend   │                 │ (Kong:8000) │                 │  Service    │
└─────────────┘                 └─────────────┘                 │ (Port 3001) │
                                                               └─────────────┘
```

**Ação:** Hóspede inicia processo de checkout no totem
**Endpoint:** `POST /api/v1/sessions`
**Payload:**
```json
{
  "operationType": "CHECKOUT",
  "totemId": "TOTEM_01",
  "reservationCode": "RES123456"
}
```

**Processo:**
1. **Session Service** cria sessão de checkout
2. **Validação** do código de reserva
3. **Verificação** de status da reserva (deve estar CHECKED_IN)
4. **PostgreSQL** persiste sessão de checkout
5. **RabbitMQ** publica evento `checkout.started`

### **2. BUSCAR DADOS DO CHECKOUT (Session Service → Payment Service)**

```
┌─────────────┐    HTTP GET     ┌─────────────┐    HTTP GET     ┌─────────────┐
│   Session   │ ──────────────► │ API Gateway │ ──────────────► │  Payment    │
│  Service    │                 │ (Kong:8000) │                 │  Service    │
│ (Port 3001) │                 └─────────────┘                 │(Port 3005)  │
└─────────────┘                                                 └─────────────┘
```

**Ação:** Buscar dados completos do checkout
**Endpoint:** `GET /api/v1/checkout/{checkinId}/process`
**Processo:**
1. **Payment Service** busca dados da reserva
2. **Calcula** consumos e serviços
3. **Aplica** impostos e taxas
4. **Gera** breakdown detalhado
5. **Retorna** resumo completo

**Resposta:**
```json
{
  "id": "CHECKOUT_123",
  "checkinId": "CHECKIN_456",
  "hotelId": "HOTEL_01",
  "hotelName": "Hotel CheckIn Express",
  "roomNumber": "101",
  "guestName": "João Silva",
  "checkinDate": "2024-01-15T14:00:00Z",
  "checkoutDate": "2024-01-17T12:00:00Z",
  "items": [
    {
      "id": "ITEM_001",
      "description": "Diária do quarto",
      "category": "accommodation",
      "quantity": 2,
      "unitPrice": 150.00,
      "totalPrice": 300.00
    },
    {
      "id": "ITEM_002",
      "description": "Jantar no restaurante",
      "category": "consumption",
      "quantity": 1,
      "unitPrice": 45.00,
      "totalPrice": 45.00
    }
  ],
  "summary": {
    "subtotal": 345.00,
    "taxes": 34.50,
    "fees": 10.00,
    "total": 389.50
  },
  "paymentMethods": [
    {
      "id": "PM_001",
      "type": "credit_card",
      "last4": "1234",
      "brand": "visa",
      "isDefault": true
    }
  ],
  "status": "pending",
  "paymentStatus": "pending"
}
```

### **3. EXIBIR RESUMO DO CHECKOUT (Frontend)**

```
┌─────────────┐
│   Totem     │
│  Frontend   │
│             │
│ ┌─────────┐ │
│ │ Checkout│ │
│ │ Summary │ │
│ │         │ │
│ │ Total:  │ │
│ │ R$ 389,50│ │
│ │         │ │
│ │ [Pagar] │ │
│ └─────────┘ │
└─────────────┘
```

**Funcionalidades:**
- ✅ **Breakdown Detalhado**: Hospedagem, consumos, serviços
- ✅ **Cálculo Transparente**: Subtotal, impostos, taxas
- ✅ **Filtros Interativos**: Por categoria de item
- ✅ **Informações do Hóspede**: Nome, quarto, datas
- ✅ **Métodos de Pagamento**: Cartões cadastrados

### **4. PROCESSAR PAGAMENTO (Frontend → Payment Service)**

```
┌─────────────┐    HTTP POST    ┌─────────────┐    HTTP POST    ┌─────────────┐
│   Totem     │ ──────────────► │ API Gateway │ ──────────────► │  Payment    │
│  Frontend   │                 │ (Kong:8000) │                 │  Service    │
└─────────────┘                 └─────────────┘                 │(Port 3005)  │
                                                               └─────────────┘
```

**Ação:** Processar pagamento selecionado
**Endpoint:** `POST /api/v1/checkout/{checkoutId}/payment`
**Payload:**
```json
{
  "paymentMethodId": "PM_001",
  "amount": 389.50,
  "currency": "BRL"
}
```

**Processo:**
1. **Payment Service** valida método de pagamento
2. **Integração** com gateway de pagamento (Stripe/PagSeguro)
3. **Processamento** seguro da transação
4. **PostgreSQL** persiste transação
5. **RabbitMQ** publica evento `payment.processed`

**Resposta:**
```json
{
  "transactionId": "TXN_789",
  "status": "captured",
  "message": "Pagamento processado com sucesso",
  "receiptUrl": "https://api.checkin.com/receipts/TXN_789.pdf"
}
```

### **5. NOTIFICAÇÃO DE SUCESSO (Payment Service → Notification Service)**

```
┌─────────────┐   RabbitMQ     ┌─────────────┐    WebSocket    ┌─────────────┐
│  Payment    │ ─────────────► │Notification│ ──────────────► │   Totem     │
│  Service    │   Event        │  Service    │   Real-time    │  Frontend   │
│(Port 3005)  │                │ (Port 3004) │                │             │
└─────────────┘                └─────────────┘                └─────────────┘
```

**Evento:** `payment.processed`
**WebSocket:** `payment:success` enviado para o totem
**Frontend:** Exibe confirmação de pagamento

### **6. FINALIZAR CHECKOUT (Frontend → Session Service)**

```
┌─────────────┐    HTTP PUT     ┌─────────────┐    HTTP PUT     ┌─────────────┐
│   Totem     │ ──────────────► │ API Gateway │ ──────────────► │   Session   │
│  Frontend   │                 │ (Kong:8000) │                 │  Service    │
└─────────────┘                 └─────────────┘                 │ (Port 3001) │
                                                               └─────────────┘
```

**Ação:** Finalizar processo de checkout
**Endpoint:** `PUT /api/v1/sessions/{sessionId}/complete`
**Processo:**
1. **Session Service** valida se pagamento foi processado
2. **Atualiza** status da reserva para CHECKED_OUT
3. **PostgreSQL** persiste finalização
4. **RabbitMQ** publica evento `checkout.completed`

### **7. GERAR RECIBO (Frontend → Payment Service)**

```
┌─────────────┐    HTTP POST    ┌─────────────┐    HTTP POST    ┌─────────────┐
│   Totem     │ ──────────────► │ API Gateway │ ──────────────► │  Payment    │
│  Frontend   │                 │ (Kong:8000) │                 │  Service    │
└─────────────┘                 └─────────────┘                 │(Port 3005)  │
                                                               └─────────────┘
```

**Ação:** Gerar recibo em PDF ou email
**Endpoint:** `POST /api/v1/checkout/{checkoutId}/receipt`
**Payload:**
```json
{
  "format": "pdf",
  "email": "joao@email.com"
}
```

**Processo:**
1. **Payment Service** gera recibo formatado
2. **PDF** com breakdown completo
3. **Email** automático (se solicitado)
4. **PostgreSQL** persiste recibo gerado

## 🗄️ Banco de Dados do Checkout

### **Payment Service Database:**
```sql
-- checkout_processes
CREATE TABLE checkout_processes (
  id VARCHAR(255) PRIMARY KEY,
  checkin_id VARCHAR(255) NOT NULL,
  hotel_id VARCHAR(255) NOT NULL,
  room_number VARCHAR(10) NOT NULL,
  guest_name VARCHAR(255) NOT NULL,
  checkin_date TIMESTAMP NOT NULL,
  checkout_date TIMESTAMP NOT NULL,
  status VARCHAR(20) NOT NULL,
  payment_status VARCHAR(20) NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- checkout_items
CREATE TABLE checkout_items (
  id VARCHAR(255) PRIMARY KEY,
  checkout_id VARCHAR(255) NOT NULL,
  description VARCHAR(255) NOT NULL,
  category VARCHAR(50) NOT NULL,
  quantity INTEGER NOT NULL,
  unit_price DECIMAL(10,2) NOT NULL,
  total_price DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- payment_methods
CREATE TABLE payment_methods (
  id VARCHAR(255) PRIMARY KEY,
  guest_id VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL,
  last4 VARCHAR(4),
  brand VARCHAR(20),
  is_default BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- transactions
CREATE TABLE transactions (
  id VARCHAR(255) PRIMARY KEY,
  checkout_id VARCHAR(255) NOT NULL,
  payment_method_id VARCHAR(255) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) NOT NULL,
  status VARCHAR(20) NOT NULL,
  gateway_transaction_id VARCHAR(255),
  receipt_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT NOW()
);
```

## 🔄 Comunicação Entre Microsserviços

### **HTTP REST (Síncrona):**
```
Session Service ←→ Payment Service
Payment Service ←→ Gateway de Pagamento
Notification Service ←→ Frontend (WebSocket)
```

### **RabbitMQ (Assíncrona):**
```
Session Service → RabbitMQ → Notification Service
Payment Service → RabbitMQ → Notification Service
Payment Service → RabbitMQ → Session Service
```

## 🎯 Estados do Checkout

### **Status da Sessão:**
- **PENDING**: Aguardando processamento
- **PROCESSING**: Processando pagamento
- **COMPLETED**: Checkout finalizado
- **FAILED**: Falha no processo
- **CANCELLED**: Cancelado pelo usuário

### **Status do Pagamento:**
- **PENDING**: Aguardando processamento
- **AUTHORIZED**: Autorizado pela operadora
- **CAPTURED**: Valor capturado
- **FAILED**: Falha no pagamento
- **REFUNDED**: Valor reembolsado

## 🔐 Segurança do Checkout

### **Payment Security:**
- ✅ **PCI DSS Compliance**: Padrões de segurança
- ✅ **Tokenização**: Cartões tokenizados
- ✅ **Criptografia**: AES-256 para dados sensíveis
- ✅ **3D Secure**: Autenticação adicional
- ✅ **Fraud Detection**: Sistema anti-fraude

### **Data Protection:**
- ✅ **LGPD Compliance**: Proteção de dados
- ✅ **Encryption at Rest**: Dados criptografados
- ✅ **HTTPS/TLS**: Comunicação segura
- ✅ **Access Control**: Controle de acesso
- ✅ **Audit Logs**: Logs de auditoria

## 🚀 Deploy e Execução

### **1. Inicialização:**
```bash
# Executar todos os serviços
docker-compose up -d

# Verificar status
docker-compose ps
```

### **2. Teste do Checkout:**
```bash
# Criar sessão de checkout
curl -X POST http://localhost:8000/api/v1/sessions \
  -H "Content-Type: application/json" \
  -d '{"operationType": "CHECKOUT", "reservationCode": "RES123456"}'

# Buscar dados do checkout
curl -X GET http://localhost:8000/api/v1/checkout/CHECKOUT_123/process

# Processar pagamento
curl -X POST http://localhost:8000/api/v1/checkout/CHECKOUT_123/payment \
  -H "Content-Type: application/json" \
  -d '{"paymentMethodId": "PM_001", "amount": 389.50}'

# Gerar recibo
curl -X POST http://localhost:8000/api/v1/checkout/CHECKOUT_123/receipt \
  -H "Content-Type: application/json" \
  -d '{"format": "pdf", "email": "joao@email.com"}'
```

## 📊 Métricas do Checkout

### **Métricas de Negócio:**
- **Taxa de Conversão**: % de checkouts completados
- **Valor Médio**: Ticket médio por checkout
- **Método Preferido**: Método de pagamento mais usado
- **Tempo de Processamento**: Tempo médio de pagamento
- **Taxa de Falha**: % de pagamentos que falharam

### **Métricas de UX:**
- **Tempo de Carregamento**: < 2 segundos
- **Taxa de Abandono**: < 5% de abandono
- **Satisfação**: > 4.5/5 estrelas
- **Sucesso**: > 95% de pagamentos bem-sucedidos

## 🎯 Resumo do Fluxo

1. **Início** → Frontend inicia checkout via API Gateway
2. **Sessão** → Session Service cria sessão de checkout
3. **Dados** → Payment Service busca dados da reserva
4. **Resumo** → Frontend exibe breakdown completo
5. **Pagamento** → Payment Service processa pagamento
6. **Notificação** → Notification Service confirma sucesso
7. **Finalização** → Session Service finaliza checkout
8. **Recibo** → Payment Service gera recibo

** O sistema de checkout é completo, seguro e oferece uma experiência excepcional para os hóspedes!**

