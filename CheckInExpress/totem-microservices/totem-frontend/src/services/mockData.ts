// Mock data para testes do totem
export const mockGuestData = {
  id: 'guest_123',
  fullName: 'João Silva Santos',
  email: 'joao.silva@email.com',
  phone: '+55 11 99999-9999',
  document: '123.456.789-00',
  birthDate: '1985-03-15',
  nationality: 'Brasileiro',
  address: {
    street: 'Rua das Flores, 123',
    city: 'São Paulo',
    state: 'SP',
    zipCode: '01234-567',
    country: 'Brasil'
  }
};

export const mockReservationData = {
  id: 'res_456',
  code: 'RES123456',
  checkinDate: '2024-01-15',
  checkoutDate: '2024-01-18',
  roomNumber: '205',
  roomType: 'Suíte Deluxe',
  adults: 2,
  children: 0,
  totalNights: 3,
  status: 'CONFIRMED',
  totalAmount: 1200.00,
  currency: 'BRL',
  hotel: {
    id: 'hotel_001',
    name: 'Hotel CheckIn Express',
    address: 'Av. Paulista, 1000',
    city: 'São Paulo',
    state: 'SP',
    phone: '+55 11 3333-4444',
    email: 'contato@hotelexpress.com'
  }
};

export const mockSessionData = {
  id: 'session_789',
  totemId: 'TOTEM_01',
  operationType: 'CHECKIN' as 'CHECKIN' | 'CHECKOUT',
  status: 'COMPLETED',
  reservationCode: 'RES123456',
  startedAt: new Date().toISOString(),
  expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
  completedAt: new Date().toISOString(),
  guestData: mockGuestData,
  reservationData: mockReservationData,
  validations: {
    qrCode: true,
    facialRecognition: true,
    reservationCode: true
  }
};

// Função para simular validação de QR Code
export const simulateQRValidation = (qrData: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simular 95% de sucesso
      resolve(Math.random() > 0.05);
    }, 1000);
  });
};

// Função para simular validação facial
export const simulateFacialValidation = (photoUri: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simular 90% de sucesso
      resolve(Math.random() > 0.1);
    }, 2000);
  });
};

// Função para simular validação de código de reserva
export const simulateReservationValidation = (code: string): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simular 98% de sucesso
      resolve(Math.random() > 0.02);
    }, 1500);
  });
};

// Função para obter dados completos da sessão
export const getSessionData = (operationType: 'CHECKIN' | 'CHECKOUT'): Promise<typeof mockSessionData> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        ...mockSessionData,
        operationType,
        completedAt: new Date().toISOString()
      });
    }, 500);
  });
};
