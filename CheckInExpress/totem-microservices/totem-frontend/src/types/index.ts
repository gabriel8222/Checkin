// Tipos para o aplicativo CheckIn Express Totem

export type ServiceType = 'CHECKIN' | 'CHECKOUT';

export type SessionStatus = 'ACTIVE' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';

export interface GuestData {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  checkInDate: string;
  checkOutDate: string;
  roomNumber: string;
  reservationCode: string;
}

export interface HotelData {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
}

export interface SessionData {
  id: string;
  totemId: string;
  operationType: ServiceType;
  status: SessionStatus;
  reservationCode?: string;
  startedAt: string;
  expiresAt: string;
  completedAt?: string;
  guestData?: GuestData;
  hotelData?: HotelData;
  qrValidated: boolean;
  facialValidated: boolean;
}

export interface QRCodeData {
  reservationCode: string;
  guestId: string;
  hotelId: string;
  operationType: ServiceType;
  timestamp: string;
  signature: string;
}

export interface FacialValidationResult {
  success: boolean;
  confidence: number;
  faceId?: string;
  error?: string;
}

export interface ValidationResult {
  success: boolean;
  message: string;
  data?: any;
}

// Tipos para configuração do totem
export interface HotelInfo {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logoUrl?: string;
}

export interface TotemConfig {
  totemId: string; // ID único do totem (gerado localmente)
  hotelId: string; // ID do hotel selecionado
  hotelName: string; // Nome do hotel
  apiKey: string; // API Key do hotel
  configuredAt: string; // Data/hora da configuração
  isConfigured: boolean; // Se o totem já foi configurado
}

export interface TotemConfigState {
  config: TotemConfig | null;
  isLoading: boolean;
  isConfigured: boolean;
}

// Tipos para navegação
export type RootStackParamList = {
  Loading: undefined;
  HotelSelection: undefined;
  ApiKeyInput: {
    hotel: HotelInfo;
  };
  ConfigurationConfirm: {
    hotel: HotelInfo;
    apiKey: string;
  };
  Welcome: undefined;
  ServiceSelection: undefined;
  QRScanner: {
    serviceType: ServiceType;
  };
  VisionQRScanner: {
    serviceType: ServiceType;
  };
  VisionFacialCapture: {
    serviceType: ServiceType;
    sessionId: string;
  };
  UnifiedCamera: { 
    serviceType: ServiceType; 
    sessionId?: string;
    mode: 'QR' | 'FACIAL';
  };
  FacialOrientation: {
    serviceType: ServiceType;
    sessionId: string;
  };
  FacialCapture: {
    serviceType: ServiceType;
    sessionId: string;
  };
  Confirmation: {
    serviceType: ServiceType;
    guestName: string;
    checkinDate: string;
    checkoutDate: string;
    roomNumber: string;
    sessionId?: string;
    reservationCode?: string;
    facialValidated?: boolean;
    facialConfidence?: number;
  };
  ManualInput: {
    serviceType: ServiceType;
  };
  CheckInSuccess: {
    checkInData: {
      guestName: string;
      roomNumber: string;
      checkInDate: string;
      checkOutDate: string;
      hotelName: string;
      cardPrintData?: any;
    };
  };
  CheckOutSuccess: {
    checkOutData: {
      guestName: string;
      roomNumber: string;
      totalAmount: number;
      accommodationCost: number;
      consumptionCost: number;
      paymentMethod: string;
      invoiceData?: any;
      pendingPayments: any[];
    };
    printInvoice: boolean;
  };
};

// Tipos para consumos e checkout
export interface ConsumptionItem {
  id: string;
  description: string;
  category: 'room' | 'restaurant' | 'bar' | 'minibar' | 'laundry' | 'service' | 'other';
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  date: string;
  timestamp?: string;
}

export interface CheckoutSummary {
  subtotal: number;
  taxes: number;
  fees: number;
  discounts: number;
  total: number;
  currency: string;
  breakdown: {
    room: number;
    consumption: number;
    services: number;
    taxes: number;
    fees: number;
  };
}

export interface CheckoutData {
  id: string;
  checkinId: string;
  hotelId: string;
  hotelName: string;
  roomNumber: string;
  guestName: string;
  guestEmail?: string;
  checkinDate: string;
  checkoutDate: string;
  items: ConsumptionItem[];
  summary: CheckoutSummary;
  paymentMethod?: string;
  paymentStatus?: 'pending' | 'completed' | 'failed';
}

// Tipos para cartão de chave
export interface RoomKeyCard {
  roomNumber: string;
  guestName: string;
  checkinDate: string;
  checkoutDate: string;
  cardNumber?: string;
  encodedAt?: string;
  expiresAt?: string;
}

export interface CardEncodingResult {
  success: boolean;
  message: string;
  cardData?: RoomKeyCard;
  error?: string;
}
