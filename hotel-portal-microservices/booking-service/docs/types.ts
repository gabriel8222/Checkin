/**
 * 📚 Tipos TypeScript para Integração com Booking Service
 * 
 * Este arquivo contém todas as interfaces e tipos necessários para
 * integrar com o Booking Service do Hotel Portal.
 */

// ============================================================================
// 📱 TIPOS PARA APLICATIVO MOBILE
// ============================================================================

export interface Guest {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  document?: string;
  birthDate?: string;
  nationality?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Hotel {
  id: string;
  name: string;
  cnpj: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  phone: string;
  email: string;
}

export interface Room {
  id: string;
  number: string;
  type: string;
  capacity: number;
  price: number;
  description?: string;
  amenities: string[];
  keyCode?: string;
}

export interface Booking {
  id: string;
  hotelId: string;
  roomId: string;
  guestId: string;
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
  status: BookingStatus;
  approvalStatus: ApprovalStatus;
  totalAmount: number;
  currency: string;
  keyCode?: string;
  keyAssignedAt?: string;
  keyReturnedAt?: string;
  hotel?: Hotel;
  room?: Room;
  guest?: Guest;
  consumptions?: Consumption[];
  payments?: Payment[];
}

export interface Consumption {
  id: string;
  bookingId: string;
  hotelId: string;
  guestId: string;
  description: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  category: string;
  consumedAt: string;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentMethod: string;
  processedAt?: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  bookingId: string;
  guestId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  sent: boolean;
  sentAt?: string;
  createdAt: string;
}

export interface PaginationResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ============================================================================
// 🏨 TIPOS PARA TOTEM
// ============================================================================

export interface FacialRecognitionRequest {
  facialRecognitionId: string;
  facialRecognitionData: {
    confidence: number;
    faceId: string;
    biometricData?: string;
  };
  operation: 'checkin' | 'checkout';
}

export interface FacialRecognitionResponse {
  success: boolean;
  message: string;
  booking: Booking;
}

export interface BookingStatusResponse {
  booking: {
    id: string;
    status: BookingStatus;
    approvalStatus: ApprovalStatus;
    checkIn: string;
    checkOut: string;
    totalAmount: number;
    currency: string;
  };
  guest: {
    id: string;
    name: string;
    email?: string;
    document?: string;
  };
  room: {
    id: string;
    number: string;
    type: string;
  };
  hotel: {
    id: string;
    name: string;
    address: string;
  };
  consumptions: Consumption[];
  canCheckIn: boolean;
  canCheckOut: boolean;
}

export interface CheckInRequest {
  facialData: {
    confidence: number;
    faceId: string;
  };
}

export interface CheckInResponse {
  success: boolean;
  message: string;
  booking: {
    id: string;
    status: BookingStatus;
    keyCode?: string;
    checkedInAt: string;
  };
}

export interface CheckOutRequest {
  facialData: {
    confidence: number;
    faceId: string;
  };
}

export interface CheckOutResponse {
  success: boolean;
  message: string;
  booking: {
    id: string;
    status: BookingStatus;
    checkedOutAt: string;
  };
  totalAmount: number;
  consumptions: Consumption[];
  paymentRequired: boolean;
}

export interface CardPrintData {
  bookingId: string;
  guestId: string;
  keyCode: string;
  roomNumber: string;
  guestName: string;
  hotelName: string;
  qrCode: string;
  nfcData: string;
}

// ============================================================================
// 🌐 TIPOS PARA INTERFACE WEB
// ============================================================================

export interface BookingListResponse {
  bookings: Booking[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApproveBookingRequest {
  approvedBy: string;
  notes?: string;
}

export interface RejectBookingRequest {
  rejectedBy: string;
  rejectionReason: string;
}

export interface CheckInRequest {
  keyCode?: string;
}

export interface AssignKeyRequest {
  keyCode: string;
}

// ============================================================================
// 🔧 TIPOS PARA INTEGRAÇÃO
// ============================================================================

export interface NFCData {
  bookingId: string;
  guestId: string;
  keyCode: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  guestName: string;
  hotelName: string;
}

export interface NFCGenerationRequest {
  bookingId: string;
  keyCode: string;
  guestData: {
    id: string;
    name: string;
  };
  roomData: {
    id: string;
    number: string;
  };
  hotelData: {
    id: string;
    name: string;
  };
}

export interface NFCValidationRequest {
  nfcCode: string;
}

export interface NFCValidationResponse {
  valid: boolean;
  bookingId?: string;
  keyCode?: string;
}

export interface DoorAccessRequest {
  nfcCode: string;
  roomNumber: string;
}

export interface DoorAccessResponse {
  success: boolean;
  message: string;
}

export interface CheckoutSummary {
  bookingId: string;
  guestId: string;
  roomNumber: string;
  baseAmount: number;
  consumptions: Consumption[];
  totalConsumptions: number;
  totalAmount: number;
  currency: string;
  paymentRequired: boolean;
}

export interface CheckoutProcessRequest {
  paymentData?: {
    method: string;
    cardToken?: string;
  };
}

export interface CheckoutProcessResponse {
  success: boolean;
  message: string;
  booking: Booking;
  summary: CheckoutSummary;
}

// ============================================================================
// 📊 ENUMS E CONSTANTES
// ============================================================================

export enum BookingStatus {
  PENDING = 'pending',
  CONFIRMED = 'confirmed',
  CHECKED_IN = 'checked-in',
  CHECKED_OUT = 'checked-out',
  CANCELLED = 'cancelled'
}

export enum ApprovalStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected'
}

export enum PaymentStatus {
  PENDING = 'pending',
  SUCCEEDED = 'succeeded',
  FAILED = 'failed',
  CANCELLED = 'cancelled'
}

export enum NotificationType {
  BOOKING_APPROVED = 'booking_approved',
  BOOKING_REJECTED = 'booking_rejected',
  CHECKIN_READY = 'checkin_ready',
  CHECKOUT_READY = 'checkout_ready',
  CONSUMPTION_ADDED = 'consumption_added',
  PAYMENT_REQUIRED = 'payment_required',
  KEY_ASSIGNED = 'key_assigned',
  CHECKIN_COMPLETED = 'checkin_completed',
  CHECKOUT_COMPLETED = 'checkout_completed'
}

// ============================================================================
// 🔐 TIPOS DE AUTENTICAÇÃO
// ============================================================================

export interface AuthHeaders {
  'Content-Type': 'application/json';
  'Authorization': `Bearer ${string}`;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

// ============================================================================
// 📱 EXEMPLOS DE USO
// ============================================================================

/**
 * Exemplo de uso para buscar reservas do hóspede:
 * 
 * ```typescript
 * const response = await fetch('/api/v1/guests/guest-123/bookings', {
 *   headers: {
 *     'Authorization': `Bearer ${token}`,
 *     'Content-Type': 'application/json'
 *   }
 * });
 * 
 * const data: PaginationResponse<Booking> = await response.json();
 * ```
 */

/**
 * Exemplo de uso para processar check-in no totem:
 * 
 * ```typescript
 * const checkInData: FacialRecognitionRequest = {
 *   facialRecognitionId: 'facial-123',
 *   facialRecognitionData: {
 *     confidence: 0.95,
 *     faceId: 'face-123'
 *   },
 *   operation: 'checkin'
 * };
 * 
 * const response = await fetch('/api/v1/totem/facial-recognition', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json'
 *   },
 *   body: JSON.stringify(checkInData)
 * });
 * 
 * const result: FacialRecognitionResponse = await response.json();
 * ```
 */

/**
 * Exemplo de uso para validar acesso NFC:
 * 
 * ```typescript
 * const nfcData: NFCValidationRequest = {
 *   nfcCode: 'base64_encoded_nfc_data'
 * };
 * 
 * const response = await fetch('/api/v1/integration/nfc/validate', {
 *   method: 'POST',
 *   headers: {
 *     'Content-Type': 'application/json'
 *   },
 *   body: JSON.stringify(nfcData)
 * });
 * 
 * const result: NFCValidationResponse = await response.json();
 * 
 * if (result.valid) {
 *   // Processar acesso à porta
 *   const doorResponse = await fetch('/api/v1/integration/door/access', {
 *     method: 'POST',
 *     headers: {
 *       'Content-Type': 'application/json'
 *     },
 *     body: JSON.stringify({
 *       nfcCode: nfcData.nfcCode,
 *       roomNumber: '101'
 *     })
 *   });
 * }
 * ```
 */
