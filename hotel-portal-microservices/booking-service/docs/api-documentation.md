# 📚 Documentação da API - Booking Service

## 🎯 Visão Geral

Esta documentação descreve todos os endpoints do Booking Service para integração com:
- **📱 Aplicativo Mobile** - Para hóspedes
- **🏨 Totem** - Para check-in/check-out e impressão de cartões
- **🌐 Interface Web** - Para colaboradores do hotel

---

## 📱 **ENDPOINTS PARA APLICATIVO MOBILE**

### 🔐 **Autenticação e Perfil**

#### `GET /api/v1/guests/:guestId`
**Descrição:** Buscar dados do hóspede
```typescript
// Request
GET /api/v1/guests/guest-123

// Response
{
  "id": "guest-123",
  "name": "João Silva",
  "email": "joao@email.com",
  "phone": "11999999999",
  "document": "123.456.789-00",
  "birthDate": "1990-01-01T00:00:00Z",
  "nationality": "Brasileira",
  "address": "Rua A, 123",
  "city": "São Paulo",
  "state": "SP",
  "zipCode": "01234-567",
  "isActive": true,
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

### 📋 **Reservas do Hóspede**

#### `GET /api/v1/guests/:guestId/bookings`
**Descrição:** Listar reservas do hóspede
```typescript
// Request
GET /api/v1/guests/guest-123/bookings?status=confirmed

// Query Parameters
{
  status?: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled',
  page?: number,
  limit?: number
}

// Response
{
  "bookings": [
    {
      "id": "booking-123",
      "hotelId": "hotel-456",
      "roomId": "room-789",
      "guestId": "guest-123",
      "checkIn": "2024-01-15T14:00:00Z",
      "checkOut": "2024-01-17T12:00:00Z",
      "adults": 2,
      "children": 0,
      "status": "confirmed",
      "approvalStatus": "approved",
      "totalAmount": 300.00,
      "currency": "BRL",
      "keyCode": "KEY-101-2024",
      "keyAssignedAt": "2024-01-15T14:30:00Z",
      "hotel": {
        "id": "hotel-456",
        "name": "Hotel CheckIn Express",
        "address": "Rua das Flores, 123",
        "city": "São Paulo",
        "state": "SP",
        "phone": "11987654321"
      },
      "room": {
        "id": "room-789",
        "number": "101",
        "type": "Standard",
        "capacity": 2,
        "price": 150.00,
        "keyCode": "KEY-101-2024"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### `GET /api/v1/bookings/:bookingId`
**Descrição:** Detalhes de uma reserva específica
```typescript
// Request
GET /api/v1/bookings/booking-123

// Response
{
  "id": "booking-123",
  "hotelId": "hotel-456",
  "roomId": "room-789",
  "guestId": "guest-123",
  "checkIn": "2024-01-15T14:00:00Z",
  "checkOut": "2024-01-17T12:00:00Z",
  "adults": 2,
  "children": 0,
  "status": "confirmed",
  "approvalStatus": "approved",
  "totalAmount": 300.00,
  "currency": "BRL",
  "keyCode": "KEY-101-2024",
  "keyAssignedAt": "2024-01-15T14:30:00Z",
  "hotel": {
    "id": "hotel-456",
    "name": "Hotel CheckIn Express",
    "address": "Rua das Flores, 123",
    "city": "São Paulo",
    "state": "SP",
    "phone": "11987654321",
    "email": "contato@hotel.com"
  },
  "room": {
    "id": "room-789",
    "number": "101",
    "type": "Standard",
    "capacity": 2,
    "price": 150.00,
    "description": "Quarto padrão com cama de casal",
    "amenities": ["Wi-Fi", "TV", "Ar condicionado"],
    "keyCode": "KEY-101-2024"
  },
  "consumptions": [
    {
      "id": "consumption-123",
      "description": "Água Mineral",
      "quantity": 2,
      "unitPrice": 5.00,
      "totalPrice": 10.00,
      "category": "beverage",
      "consumedAt": "2024-01-16T10:00:00Z"
    }
  ],
  "payments": [
    {
      "id": "payment-123",
      "amount": 300.00,
      "currency": "BRL",
      "status": "succeeded",
      "paymentMethod": "credit_card",
      "processedAt": "2024-01-15T14:00:00Z"
    }
  ]
}
```

### 🔔 **Notificações**

#### `GET /api/v1/notifications/guest/:guestId`
**Descrição:** Buscar notificações do hóspede
```typescript
// Request
GET /api/v1/notifications/guest/guest-123

// Response
[
  {
    "id": "notification-123",
    "bookingId": "booking-123",
    "guestId": "guest-123",
    "type": "booking_approved",
    "title": "Reserva Aprovada",
    "message": "Sua reserva para o quarto 101 foi aprovada!",
    "data": {
      "bookingId": "booking-123",
      "roomNumber": "101",
      "action": "checkin_ready"
    },
    "sent": false,
    "sentAt": null,
    "createdAt": "2024-01-15T14:00:00Z"
  }
]
```

#### `POST /api/v1/notifications/:id/mark-sent`
**Descrição:** Marcar notificação como enviada
```typescript
// Request
POST /api/v1/notifications/notification-123/mark-sent

// Response
{
  "message": "Notification marked as sent"
}
```

### 🛒 **Consumos**

#### `GET /api/v1/bookings/:bookingId/consumptions`
**Descrição:** Listar consumos de uma reserva
```typescript
// Request
GET /api/v1/bookings/booking-123/consumptions

// Response
[
  {
    "id": "consumption-123",
    "bookingId": "booking-123",
    "hotelId": "hotel-456",
    "guestId": "guest-123",
    "description": "Água Mineral",
    "quantity": 2,
    "unitPrice": 5.00,
    "totalPrice": 10.00,
    "category": "beverage",
    "consumedAt": "2024-01-16T10:00:00Z",
    "createdAt": "2024-01-16T10:00:00Z"
  }
]
```

---

## 🏨 **ENDPOINTS PARA TOTEM**

### 🎭 **Reconhecimento Facial**

#### `POST /api/v1/totem/facial-recognition`
**Descrição:** Processar reconhecimento facial para check-in/out
```typescript
// Request
POST /api/v1/totem/facial-recognition
{
  "facialRecognitionId": "facial-123",
  "facialRecognitionData": {
    "confidence": 0.95,
    "faceId": "face-123",
    "biometricData": "base64_encoded_data"
  },
  "operation": "checkin" | "checkout"
}

// Response
{
  "success": true,
  "message": "Facial recognition processed successfully",
  "booking": {
    "id": "booking-123",
    "status": "checked-in",
    "guest": {
      "id": "guest-123",
      "name": "João Silva",
      "document": "123.456.789-00"
    },
    "room": {
      "id": "room-789",
      "number": "101",
      "keyCode": "KEY-101-2024"
    },
    "keyCode": "KEY-101-2024",
    "facialRecognitionId": "facial-123",
    "facialRecognitionAt": "2024-01-15T14:30:00Z"
  }
}
```

#### `GET /api/v1/totem/booking/:bookingId/status`
**Descrição:** Status da reserva para exibição no totem
```typescript
// Request
GET /api/v1/totem/booking/booking-123/status

// Response
{
  "booking": {
    "id": "booking-123",
    "status": "confirmed",
    "approvalStatus": "approved",
    "checkIn": "2024-01-15T14:00:00Z",
    "checkOut": "2024-01-17T12:00:00Z",
    "totalAmount": 300.00,
    "currency": "BRL"
  },
  "guest": {
    "id": "guest-123",
    "name": "João Silva",
    "email": "joao@email.com",
    "document": "123.456.789-00"
  },
  "room": {
    "id": "room-789",
    "number": "101",
    "type": "Standard"
  },
  "hotel": {
    "id": "hotel-456",
    "name": "Hotel CheckIn Express",
    "address": "Rua das Flores, 123"
  },
  "consumptions": [
    {
      "id": "consumption-123",
      "description": "Água Mineral",
      "quantity": 2,
      "unitPrice": 5.00,
      "totalPrice": 10.00,
      "category": "beverage",
      "consumedAt": "2024-01-16T10:00:00Z"
    }
  ],
  "canCheckIn": true,
  "canCheckOut": false
}
```

#### `GET /api/v1/totem/guest/:guestId/bookings`
**Descrição:** Reservas do hóspede para seleção no totem
```typescript
// Request
GET /api/v1/totem/guest/guest-123/bookings

// Response
[
  {
    "id": "booking-123",
    "status": "confirmed",
    "approvalStatus": "approved",
    "checkIn": "2024-01-15T14:00:00Z",
    "checkOut": "2024-01-17T12:00:00Z",
    "totalAmount": 300.00,
    "currency": "BRL",
    "room": {
      "number": "101",
      "type": "Standard"
    },
    "hotel": {
      "name": "Hotel CheckIn Express",
      "address": "Rua das Flores, 123"
    },
    "canCheckIn": true,
    "canCheckOut": false
  }
]
```

### 🚪 **Check-in/Check-out**

#### `POST /api/v1/totem/checkin/:bookingId`
**Descrição:** Processar check-in via totem
```typescript
// Request
POST /api/v1/totem/checkin/booking-123
{
  "facialData": {
    "confidence": 0.95,
    "faceId": "face-123"
  }
}

// Response
{
  "success": true,
  "message": "Check-in realizado com sucesso",
  "booking": {
    "id": "booking-123",
    "status": "checked-in",
    "keyCode": "KEY-101-2024",
    "checkedInAt": "2024-01-15T14:30:00Z"
  }
}
```

#### `POST /api/v1/totem/checkout/:bookingId`
**Descrição:** Processar check-out via totem
```typescript
// Request
POST /api/v1/totem/checkout/booking-123
{
  "facialData": {
    "confidence": 0.95,
    "faceId": "face-123"
  }
}

// Response
{
  "success": true,
  "message": "Check-out realizado com sucesso",
  "booking": {
    "id": "booking-123",
    "status": "checked-out",
    "checkedOutAt": "2024-01-17T12:00:00Z"
  },
  "totalAmount": 310.00,
  "consumptions": [
    {
      "id": "consumption-123",
      "description": "Água Mineral",
      "totalPrice": 10.00
    }
  ],
  "paymentRequired": true
}
```

### 🎫 **Impressão de Cartões**

#### `POST /api/v1/integration/card/print`
**Descrição:** Gerar dados para impressão de cartão
```typescript
// Request
POST /api/v1/integration/card/print
{
  "bookingId": "booking-123",
  "keyCode": "KEY-101-2024",
  "guestData": {
    "id": "guest-123",
    "name": "João Silva",
    "document": "123.456.789-00"
  },
  "roomData": {
    "id": "room-789",
    "number": "101",
    "type": "Standard"
  },
  "hotelData": {
    "id": "hotel-456",
    "name": "Hotel CheckIn Express",
    "address": "Rua das Flores, 123"
  }
}

// Response
{
  "bookingId": "booking-123",
  "guestId": "guest-123",
  "keyCode": "KEY-101-2024",
  "roomNumber": "101",
  "guestName": "João Silva",
  "hotelName": "Hotel CheckIn Express",
  "qrCode": "base64_encoded_qr_code",
  "nfcData": "base64_encoded_nfc_data"
}
```

### 🔑 **Controle de Acesso**

#### `POST /api/v1/integration/door/access`
**Descrição:** Processar acesso à porta via NFC
```typescript
// Request
POST /api/v1/integration/door/access
{
  "nfcCode": "base64_encoded_nfc_data",
  "roomNumber": "101"
}

// Response
{
  "success": true,
  "message": "Acesso liberado"
}
```

#### `POST /api/v1/integration/nfc/validate`
**Descrição:** Validar código NFC
```typescript
// Request
POST /api/v1/integration/nfc/validate
{
  "nfcCode": "base64_encoded_nfc_data"
}

// Response
{
  "valid": true,
  "bookingId": "booking-123",
  "keyCode": "KEY-101-2024"
}
```

---

## 🌐 **ENDPOINTS PARA INTERFACE WEB**

### 📋 **Gerenciamento de Reservas**

#### `GET /api/v1/bookings`
**Descrição:** Listar todas as reservas
```typescript
// Request
GET /api/v1/bookings?page=1&limit=10&status=confirmed&guestName=João

// Query Parameters
{
  page?: number,
  limit?: number,
  status?: string,
  guestName?: string,
  roomNumber?: string
}

// Response
{
  "bookings": [
    {
      "id": "booking-123",
      "hotelId": "hotel-456",
      "roomId": "room-789",
      "guestId": "guest-123",
      "checkIn": "2024-01-15T14:00:00Z",
      "checkOut": "2024-01-17T12:00:00Z",
      "adults": 2,
      "children": 0,
      "status": "confirmed",
      "approvalStatus": "approved",
      "totalAmount": 300.00,
      "currency": "BRL",
      "keyCode": "KEY-101-2024",
      "keyAssignedAt": "2024-01-15T14:30:00Z",
      "hotel": {
        "id": "hotel-456",
        "name": "Hotel CheckIn Express"
      },
      "room": {
        "id": "room-789",
        "number": "101",
        "type": "Standard"
      },
      "guest": {
        "id": "guest-123",
        "name": "João Silva",
        "email": "joao@email.com"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### `GET /api/v1/bookings/pending-approvals`
**Descrição:** Reservas pendentes de aprovação
```typescript
// Request
GET /api/v1/bookings/pending-approvals

// Response
[
  {
    "id": "booking-123",
    "status": "pending",
    "approvalStatus": "pending",
    "checkIn": "2024-01-15T14:00:00Z",
    "checkOut": "2024-01-17T12:00:00Z",
    "totalAmount": 300.00,
    "hotel": {
      "name": "Hotel CheckIn Express"
    },
    "room": {
      "number": "101",
      "type": "Standard"
    },
    "guest": {
      "name": "João Silva",
      "email": "joao@email.com"
    }
  }
]
```

### ✅ **Aprovação/Rejeição**

#### `PATCH /api/v1/bookings/:id/approve`
**Descrição:** Aprovar reserva
```typescript
// Request
PATCH /api/v1/bookings/booking-123/approve
{
  "approvedBy": "user-123",
  "notes": "Reserva aprovada após verificação"
}

// Response
{
  "id": "booking-123",
  "status": "confirmed",
  "approvalStatus": "approved",
  "approvedBy": "user-123",
  "approvedAt": "2024-01-15T14:00:00Z"
}
```

#### `PATCH /api/v1/bookings/:id/reject`
**Descrição:** Rejeitar reserva
```typescript
// Request
PATCH /api/v1/bookings/booking-123/reject
{
  "rejectedBy": "user-123",
  "rejectionReason": "Quarto não disponível"
}

// Response
{
  "id": "booking-123",
  "status": "cancelled",
  "approvalStatus": "rejected",
  "rejectedBy": "user-123",
  "rejectedAt": "2024-01-15T14:00:00Z",
  "rejectionReason": "Quarto não disponível"
}
```

### 🚪 **Check-in/Check-out Manual**

#### `POST /api/v1/bookings/:id/checkin`
**Descrição:** Check-in manual
```typescript
// Request
POST /api/v1/bookings/booking-123/checkin
{
  "keyCode": "KEY-101-2024"
}

// Response
{
  "id": "booking-123",
  "status": "checked-in",
  "keyCode": "KEY-101-2024",
  "keyAssignedAt": "2024-01-15T14:30:00Z",
  "checkedInAt": "2024-01-15T14:30:00Z"
}
```

#### `POST /api/v1/bookings/:id/checkout`
**Descrição:** Check-out manual
```typescript
// Request
POST /api/v1/bookings/booking-123/checkout

// Response
{
  "id": "booking-123",
  "status": "checked-out",
  "checkedOutAt": "2024-01-17T12:00:00Z",
  "keyReturnedAt": "2024-01-17T12:00:00Z"
}
```

### 🔑 **Gerenciamento de Chaves**

#### `POST /api/v1/bookings/:id/assign-key`
**Descrição:** Atribuir código de chave
```typescript
// Request
POST /api/v1/bookings/booking-123/assign-key
{
  "keyCode": "KEY-101-2024"
}

// Response
{
  "id": "booking-123",
  "keyCode": "KEY-101-2024",
  "keyAssignedAt": "2024-01-15T14:30:00Z",
  "keyAssignedBy": "user-123"
}
```

---

## 🔧 **ENDPOINTS DE INTEGRAÇÃO**

### 📱 **NFC para Aplicativo**

#### `POST /api/v1/integration/nfc/generate`
**Descrição:** Gerar dados NFC para aplicativo
```typescript
// Request
POST /api/v1/integration/nfc/generate
{
  "bookingId": "booking-123",
  "keyCode": "KEY-101-2024",
  "guestData": {
    "id": "guest-123",
    "name": "João Silva"
  },
  "roomData": {
    "id": "room-789",
    "number": "101"
  },
  "hotelData": {
    "id": "hotel-456",
    "name": "Hotel CheckIn Express"
  }
}

// Response
{
  "bookingId": "booking-123",
  "guestId": "guest-123",
  "keyCode": "KEY-101-2024",
  "roomNumber": "101",
  "checkIn": "2024-01-15T14:00:00Z",
  "checkOut": "2024-01-17T12:00:00Z",
  "guestName": "João Silva",
  "hotelName": "Hotel CheckIn Express"
}
```

### 🏨 **Checkout e Cobrança**

#### `GET /api/v1/checkout/summary/:bookingId`
**Descrição:** Resumo de checkout
```typescript
// Request
GET /api/v1/checkout/summary/booking-123

// Response
{
  "bookingId": "booking-123",
  "guestId": "guest-123",
  "roomNumber": "101",
  "baseAmount": 300.00,
  "consumptions": [
    {
      "id": "consumption-123",
      "description": "Água Mineral",
      "quantity": 2,
      "unitPrice": 5.00,
      "totalPrice": 10.00,
      "category": "beverage",
      "consumedAt": "2024-01-16T10:00:00Z"
    }
  ],
  "totalConsumptions": 10.00,
  "totalAmount": 310.00,
  "currency": "BRL",
  "paymentRequired": true
}
```

#### `POST /api/v1/checkout/process/:bookingId`
**Descrição:** Processar checkout
```typescript
// Request
POST /api/v1/checkout/process/booking-123
{
  "paymentData": {
    "method": "credit_card",
    "cardToken": "tok_123456789"
  }
}

// Response
{
  "success": true,
  "message": "Checkout processado com sucesso",
  "booking": {
    "id": "booking-123",
    "status": "checked-out"
  },
  "summary": {
    "totalAmount": 310.00,
    "paymentRequired": false
  }
}
```

---

## 📊 **CÓDIGOS DE STATUS**

### **Status da Reserva**
- `pending` - Pendente
- `confirmed` - Confirmada
- `checked-in` - Check-in realizado
- `checked-out` - Check-out realizado
- `cancelled` - Cancelada

### **Status de Aprovação**
- `pending` - Pendente
- `approved` - Aprovada
- `rejected` - Rejeitada

### **Status de Pagamento**
- `pending` - Pendente
- `succeeded` - Sucesso
- `failed` - Falhou
- `cancelled` - Cancelado

---

## 🔐 **AUTENTICAÇÃO**

Todos os endpoints requerem autenticação JWT:
```
Authorization: Bearer <jwt_token>
```

### **Headers Obrigatórios**
```
Content-Type: application/json
Authorization: Bearer <jwt_token>
```

---

## 📝 **TIPOS DE DADOS**

### **Datas**
- Formato: ISO 8601 (`2024-01-15T14:00:00Z`)
- Timezone: UTC

### **Valores Monetários**
- Formato: Decimal com 2 casas
- Moeda: BRL (Real Brasileiro)

### **IDs**
- Formato: UUID v4
- Exemplo: `123e4567-e89b-12d3-a456-426614174000`

### **Códigos de Chave**
- Formato: `KEY-{room_number}-{year}`
- Exemplo: `KEY-101-2024`

---

## 🚨 **CÓDIGOS DE ERRO**

### **4xx - Erros do Cliente**
- `400` - Bad Request (dados inválidos)
- `401` - Unauthorized (token inválido)
- `403` - Forbidden (sem permissão)
- `404` - Not Found (recurso não encontrado)

### **5xx - Erros do Servidor**
- `500` - Internal Server Error
- `502` - Bad Gateway (serviço indisponível)
- `503` - Service Unavailable

---

## 📱 **EXEMPLOS DE INTEGRAÇÃO**

### **Fluxo de Check-in no Totem**
1. Hóspede se aproxima do totem
2. Totem faz reconhecimento facial
3. `POST /api/v1/totem/facial-recognition`
4. Sistema valida e processa check-in
5. Totem gera cartão com `POST /api/v1/integration/card/print`
6. Hóspede recebe cartão com NFC/QR Code

### **Fluxo de Acesso via Aplicativo**
1. Hóspede abre aplicativo
2. Aplicativo busca reservas: `GET /api/v1/guests/:id/bookings`
3. Hóspede seleciona reserva
4. Aplicativo gera NFC: `POST /api/v1/integration/nfc/generate`
5. Hóspede aproxima NFC do leitor da porta
6. Sistema valida: `POST /api/v1/integration/door/access`
7. Porta é liberada

### **Fluxo de Checkout**
1. Hóspede vai ao totem para checkout
2. Totem faz reconhecimento facial
3. `POST /api/v1/totem/checkout/:id`
4. Sistema calcula total com consumos
5. Se há consumos, notifica aplicativo para pagamento
6. Aplicativo processa pagamento
7. Checkout é finalizado
