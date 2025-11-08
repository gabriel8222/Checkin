# 🔗 Exemplos de Integração - Booking Service

## 📱 **INTEGRAÇÃO COM APLICATIVO MOBILE**

### **1. Buscar Reservas do Hóspede**

```typescript
// JavaScript/TypeScript
const fetchGuestBookings = async (guestId: string, token: string) => {
  try {
    const response = await fetch(`/api/v1/guests/${guestId}/bookings`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Erro ao buscar reservas:', error);
    throw error;
  }
};

// Uso
const bookings = await fetchGuestBookings('guest-123', 'jwt-token');
console.log('Reservas:', bookings);
```

### **2. Buscar Notificações**

```typescript
const fetchNotifications = async (guestId: string, token: string) => {
  const response = await fetch(`/api/v1/notifications/guest/${guestId}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return await response.json();
};

// Marcar notificação como enviada
const markNotificationAsSent = async (notificationId: string, token: string) => {
  const response = await fetch(`/api/v1/notifications/${notificationId}/mark-sent`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return await response.json();
};
```

### **3. Gerar Dados NFC**

```typescript
const generateNFCData = async (bookingId: string, keyCode: string, token: string) => {
  const response = await fetch('/api/v1/integration/nfc/generate', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      bookingId,
      keyCode,
      guestData: {
        id: 'guest-123',
        name: 'João Silva'
      },
      roomData: {
        id: 'room-789',
        number: '101'
      },
      hotelData: {
        id: 'hotel-456',
        name: 'Hotel CheckIn Express'
      }
    })
  });
  
  return await response.json();
};
```

---

## 🏨 **INTEGRAÇÃO COM TOTEM**

### **1. Reconhecimento Facial para Check-in**

```typescript
const processFacialRecognition = async (facialData: any, operation: 'checkin' | 'checkout') => {
  const response = await fetch('/api/v1/totem/facial-recognition', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      facialRecognitionId: `facial-${Date.now()}`,
      facialRecognitionData: {
        confidence: facialData.confidence,
        faceId: facialData.faceId,
        biometricData: facialData.biometricData
      },
      operation
    })
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log('Reconhecimento facial processado:', result.booking);
    return result.booking;
  } else {
    throw new Error('Falha no reconhecimento facial');
  }
};

// Uso para check-in
const booking = await processFacialRecognition({
  confidence: 0.95,
  faceId: 'face-123',
  biometricData: 'base64_data'
}, 'checkin');
```

### **2. Buscar Status da Reserva**

```typescript
const getBookingStatus = async (bookingId: string) => {
  const response = await fetch(`/api/v1/totem/booking/${bookingId}/status`);
  return await response.json();
};

// Uso
const status = await getBookingStatus('booking-123');
console.log('Status da reserva:', status);
console.log('Pode fazer check-in:', status.canCheckIn);
console.log('Pode fazer check-out:', status.canCheckOut);
```

### **3. Processar Check-in via Totem**

```typescript
const processCheckIn = async (bookingId: string, facialData: any) => {
  const response = await fetch(`/api/v1/totem/checkin/${bookingId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      facialData: {
        confidence: facialData.confidence,
        faceId: facialData.faceId
      }
    })
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log('Check-in realizado:', result.booking);
    console.log('Código da chave:', result.booking.keyCode);
    return result.booking;
  } else {
    throw new Error('Falha no check-in');
  }
};
```

### **4. Processar Check-out via Totem**

```typescript
const processCheckOut = async (bookingId: string, facialData: any) => {
  const response = await fetch(`/api/v1/totem/checkout/${bookingId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      facialData: {
        confidence: facialData.confidence,
        faceId: facialData.faceId
      }
    })
  });
  
  const result = await response.json();
  
  if (result.success) {
    console.log('Check-out realizado:', result.booking);
    console.log('Total a pagar:', result.totalAmount);
    console.log('Pagamento necessário:', result.paymentRequired);
    return result;
  } else {
    throw new Error('Falha no check-out');
  }
};
```

### **5. Gerar Cartão para Impressão**

```typescript
const generateCardForPrint = async (bookingId: string, keyCode: string) => {
  const response = await fetch('/api/v1/integration/card/print', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      bookingId,
      keyCode,
      guestData: {
        id: 'guest-123',
        name: 'João Silva',
        document: '123.456.789-00'
      },
      roomData: {
        id: 'room-789',
        number: '101',
        type: 'Standard'
      },
      hotelData: {
        id: 'hotel-456',
        name: 'Hotel CheckIn Express',
        address: 'Rua das Flores, 123'
      }
    })
  });
  
  const cardData = await response.json();
  
  // Enviar dados para impressora
  await sendToCardPrinter(cardData);
  
  return cardData;
};

const sendToCardPrinter = async (cardData: any) => {
  // Implementar comunicação com impressora de cartões
  console.log('Imprimindo cartão:', {
    qrCode: cardData.qrCode,
    nfcData: cardData.nfcData,
    guestName: cardData.guestName,
    roomNumber: cardData.roomNumber
  });
};
```

### **6. Validar Acesso NFC**

```typescript
const validateNFCAccess = async (nfcCode: string, roomNumber: string) => {
  // Primeiro validar o código NFC
  const validationResponse = await fetch('/api/v1/integration/nfc/validate', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ nfcCode })
  });
  
  const validation = await validationResponse.json();
  
  if (!validation.valid) {
    throw new Error('Código NFC inválido');
  }
  
  // Processar acesso à porta
  const accessResponse = await fetch('/api/v1/integration/door/access', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      nfcCode,
      roomNumber
    })
  });
  
  const access = await accessResponse.json();
  
  if (access.success) {
    console.log('Acesso liberado para o quarto', roomNumber);
    return true;
  } else {
    throw new Error('Falha no acesso: ' + access.message);
  }
};
```

---

## 🌐 **INTEGRAÇÃO COM INTERFACE WEB**

### **1. Listar Reservas**

```typescript
const fetchBookings = async (filters: any, token: string) => {
  const queryParams = new URLSearchParams(filters);
  const response = await fetch(`/api/v1/bookings?${queryParams}`, {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return await response.json();
};

// Uso
const bookings = await fetchBookings({
  page: 1,
  limit: 10,
  status: 'confirmed'
}, 'jwt-token');
```

### **2. Aprovar/Rejeitar Reserva**

```typescript
const approveBooking = async (bookingId: string, userId: string, token: string) => {
  const response = await fetch(`/api/v1/bookings/${bookingId}/approve`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      approvedBy: userId,
      notes: 'Reserva aprovada após verificação'
    })
  });
  
  return await response.json();
};

const rejectBooking = async (bookingId: string, userId: string, reason: string, token: string) => {
  const response = await fetch(`/api/v1/bookings/${bookingId}/reject`, {
    method: 'PATCH',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      rejectedBy: userId,
      rejectionReason: reason
    })
  });
  
  return await response.json();
};
```

### **3. Check-in/Check-out Manual**

```typescript
const manualCheckIn = async (bookingId: string, keyCode: string, token: string) => {
  const response = await fetch(`/api/v1/bookings/${bookingId}/checkin`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ keyCode })
  });
  
  return await response.json();
};

const manualCheckOut = async (bookingId: string, token: string) => {
  const response = await fetch(`/api/v1/bookings/${bookingId}/checkout`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  });
  
  return await response.json();
};
```

### **4. Atribuir Código de Chave**

```typescript
const assignKeyCode = async (bookingId: string, keyCode: string, token: string) => {
  const response = await fetch(`/api/v1/bookings/${bookingId}/assign-key`, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ keyCode })
  });
  
  return await response.json();
};
```

---

## 🔄 **FLUXOS COMPLETOS DE INTEGRAÇÃO**

### **Fluxo de Check-in Completo**

```typescript
const completeCheckInFlow = async (facialData: any) => {
  try {
    // 1. Processar reconhecimento facial
    const recognition = await processFacialRecognition(facialData, 'checkin');
    
    // 2. Verificar se pode fazer check-in
    const status = await getBookingStatus(recognition.id);
    if (!status.canCheckIn) {
      throw new Error('Reserva não pode fazer check-in');
    }
    
    // 3. Processar check-in
    const checkInResult = await processCheckIn(recognition.id, facialData);
    
    // 4. Gerar cartão para impressão
    const cardData = await generateCardForPrint(recognition.id, checkInResult.keyCode);
    
    // 5. Imprimir cartão
    await sendToCardPrinter(cardData);
    
    console.log('Check-in completo realizado!');
    return {
      booking: checkInResult,
      cardData
    };
    
  } catch (error) {
    console.error('Erro no fluxo de check-in:', error);
    throw error;
  }
};
```

### **Fluxo de Check-out Completo**

```typescript
const completeCheckOutFlow = async (facialData: any) => {
  try {
    // 1. Processar reconhecimento facial
    const recognition = await processFacialRecognition(facialData, 'checkout');
    
    // 2. Verificar se pode fazer check-out
    const status = await getBookingStatus(recognition.id);
    if (!status.canCheckOut) {
      throw new Error('Reserva não pode fazer check-out');
    }
    
    // 3. Processar check-out
    const checkOutResult = await processCheckOut(recognition.id, facialData);
    
    // 4. Se há pagamento necessário, notificar aplicativo
    if (checkOutResult.paymentRequired) {
      await notifyAppForPayment(checkOutResult.booking.guestId, checkOutResult.totalAmount);
    }
    
    console.log('Check-out completo realizado!');
    return checkOutResult;
    
  } catch (error) {
    console.error('Erro no fluxo de check-out:', error);
    throw error;
  }
};
```

### **Fluxo de Acesso NFC**

```typescript
const nfcAccessFlow = async (nfcCode: string, roomNumber: string) => {
  try {
    // 1. Validar código NFC
    const validation = await fetch('/api/v1/integration/nfc/validate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nfcCode })
    });
    
    const validationResult = await validation.json();
    
    if (!validationResult.valid) {
      throw new Error('Código NFC inválido');
    }
    
    // 2. Processar acesso à porta
    const access = await fetch('/api/v1/integration/door/access', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nfcCode, roomNumber })
    });
    
    const accessResult = await access.json();
    
    if (accessResult.success) {
      console.log('Porta liberada para o quarto', roomNumber);
      return true;
    } else {
      throw new Error('Falha no acesso: ' + accessResult.message);
    }
    
  } catch (error) {
    console.error('Erro no acesso NFC:', error);
    throw error;
  }
};
```

---

## 🛠️ **UTILITÁRIOS E HELPERS**

### **Cliente HTTP Genérico**

```typescript
class BookingServiceClient {
  private baseUrl: string;
  private token: string;
  
  constructor(baseUrl: string, token: string) {
    this.baseUrl = baseUrl;
    this.token = token;
  }
  
  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    const headers = {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.token}`,
      ...options.headers
    };
    
    const response = await fetch(url, {
      ...options,
      headers
    });
    
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    return await response.json();
  }
  
  // Métodos para aplicativo
  async getGuestBookings(guestId: string) {
    return this.request(`/api/v1/guests/${guestId}/bookings`);
  }
  
  async getNotifications(guestId: string) {
    return this.request(`/api/v1/notifications/guest/${guestId}`);
  }
  
  // Métodos para totem
  async processFacialRecognition(data: any) {
    return this.request('/api/v1/totem/facial-recognition', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }
  
  // Métodos para interface web
  async getBookings(filters: any) {
    const queryParams = new URLSearchParams(filters);
    return this.request(`/api/v1/bookings?${queryParams}`);
  }
  
  async approveBooking(bookingId: string, data: any) {
    return this.request(`/api/v1/bookings/${bookingId}/approve`, {
      method: 'PATCH',
      body: JSON.stringify(data)
    });
  }
}

// Uso
const client = new BookingServiceClient('http://localhost:4002', 'jwt-token');
const bookings = await client.getGuestBookings('guest-123');
```

### **Tratamento de Erros**

```typescript
const handleApiError = (error: any) => {
  if (error.response) {
    // Erro HTTP
    const status = error.response.status;
    const message = error.response.data?.message || 'Erro desconhecido';
    
    switch (status) {
      case 400:
        return 'Dados inválidos: ' + message;
      case 401:
        return 'Token de autenticação inválido';
      case 403:
        return 'Sem permissão para esta operação';
      case 404:
        return 'Recurso não encontrado';
      case 500:
        return 'Erro interno do servidor';
      default:
        return `Erro ${status}: ${message}`;
    }
  } else if (error.request) {
    // Erro de rede
    return 'Erro de conexão com o servidor';
  } else {
    // Outros erros
    return 'Erro inesperado: ' + error.message;
  }
};
```

---

## 📝 **NOTAS IMPORTANTES**

1. **Autenticação**: Todos os endpoints requerem token JWT válido
2. **Rate Limiting**: Respeitar limites de requisições por minuto
3. **Timeout**: Configurar timeout adequado para requisições
4. **Retry Logic**: Implementar lógica de retry para falhas temporárias
5. **Logs**: Registrar todas as operações para auditoria
6. **Validação**: Sempre validar dados antes de enviar
7. **Segurança**: Nunca expor tokens ou dados sensíveis em logs

---

## 🔗 **LINKS ÚTEIS**

- [Documentação Completa da API](./api-documentation.md)
- [Tipos TypeScript](./types.ts)
- [Swagger UI](http://localhost:4002/api/docs) (quando o serviço estiver rodando)
- [Health Check](http://localhost:4002/health)
