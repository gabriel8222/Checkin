interface BookingData {
  id: string;
  guestId: string;
  guestName: string;
  guestCpf: string;
  guestEmail: string;
  guestPhone: string;
  roomNumber: string;
  roomType: string;
  checkInDate: string;
  checkOutDate: string;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  faceId?: string; // ID da face do Azure Face API
  createdAt: string;
  updatedAt: string;
}

interface BookingSearchResult {
  success: boolean;
  booking?: BookingData;
  message?: string;
}

interface CheckinRequest {
  faceId: string;
  checkedInAt: string;
  roomKeyCardNumber?: string;
}

interface CheckoutRequest {
  faceId: string;
  checkedOutAt: string;
  totalConsumption?: number;
  finalAmount?: number;
}

class BookingService {
  private baseUrl = '/bookings';

  /**
   * Busca reserva por ID
   */
  async getBookingById(bookingId: string): Promise<BookingSearchResult> {
    try {
      const response = await fetch(`${this.baseUrl}/${bookingId}`);
      
      if (response.ok) {
        const booking = await response.json();
        return {
          success: true,
          booking
        };
      } else if (response.status === 404) {
        return {
          success: false,
          message: 'Reserva não encontrada'
        };
      } else {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

    } catch (error: any) {
      console.error('Erro ao buscar reserva:', error);
      return {
        success: false,
        message: `Erro ao buscar reserva: ${error.message}`
      };
    }
  }

  /**
   * Busca reserva por CPF do hóspede
   */
  async getBookingByCpf(cpf: string): Promise<BookingSearchResult> {
    try {
      const response = await fetch(`${this.baseUrl}/search/cpf`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ cpf })
      });

      if (response.ok) {
        const booking = await response.json();
        return {
          success: true,
          booking
        };
      } else if (response.status === 404) {
        return {
          success: false,
          message: 'Nenhuma reserva encontrada para este CPF'
        };
      } else {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

    } catch (error: any) {
      console.error('Erro ao buscar reserva por CPF:', error);
      return {
        success: false,
        message: `Erro ao buscar reserva: ${error.message}`
      };
    }
  }

  /**
   * Busca reserva por número do quarto
   */
  async getBookingByRoomNumber(roomNumber: string): Promise<BookingSearchResult> {
    try {
      const response = await fetch(`${this.baseUrl}/search/room`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ roomNumber })
      });

      if (response.ok) {
        const booking = await response.json();
        return {
          success: true,
          booking
        };
      } else if (response.status === 404) {
        return {
          success: false,
          message: 'Nenhuma reserva encontrada para este quarto'
        };
      } else {
        throw new Error(`Erro ${response.status}: ${response.statusText}`);
      }

    } catch (error: any) {
      console.error('Erro ao buscar reserva por quarto:', error);
      return {
        success: false,
        message: `Erro ao buscar reserva: ${error.message}`
      };
    }
  }

  /**
   * Realiza check-in
   */
  async performCheckin(bookingId: string, checkinData: CheckinRequest): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/${bookingId}/checkin`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(checkinData)
      });

      if (response.ok) {
        return {
          success: true,
          message: 'Check-in realizado com sucesso'
        };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro ${response.status}`);
      }

    } catch (error: any) {
      console.error('Erro ao realizar check-in:', error);
      return {
        success: false,
        message: `Erro ao realizar check-in: ${error.message}`
      };
    }
  }

  /**
   * Realiza check-out
   */
  async performCheckout(bookingId: string, checkoutData: CheckoutRequest): Promise<{ success: boolean; message: string }> {
    try {
      const response = await fetch(`${this.baseUrl}/${bookingId}/checkout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(checkoutData)
      });

      if (response.ok) {
        return {
          success: true,
          message: 'Check-out realizado com sucesso'
        };
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || `Erro ${response.status}`);
      }

    } catch (error: any) {
      console.error('Erro ao realizar check-out:', error);
      return {
        success: false,
        message: `Erro ao realizar check-out: ${error.message}`
      };
    }
  }

  /**
   * Valida se a reserva está elegível para check-in
   */
  validateCheckinEligibility(booking: BookingData): { valid: boolean; message: string } {
    const now = new Date();
    const checkInDate = new Date(booking.checkInDate);
    const checkOutDate = new Date(booking.checkOutDate);

    // Verificar se a reserva está confirmada
    if (booking.status !== 'confirmed') {
      if (booking.status === 'checked_in') {
        return { valid: false, message: 'Hóspede já realizou check-in' };
      } else if (booking.status === 'checked_out') {
        return { valid: false, message: 'Hóspede já realizou check-out' };
      } else if (booking.status === 'cancelled') {
        return { valid: false, message: 'Reserva foi cancelada' };
      }
    }

    // Verificar se está na data de check-in
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const checkInDay = new Date(checkInDate.getFullYear(), checkInDate.getMonth(), checkInDate.getDate());
    
    if (today < checkInDay) {
      return { valid: false, message: 'Check-in não pode ser realizado antes da data prevista' };
    }

    // Verificar se não passou da data de check-out
    if (now > checkOutDate) {
      return { valid: false, message: 'Data de check-in já passou do prazo' };
    }

    return { valid: true, message: 'Reserva válida para check-in' };
  }

  /**
   * Valida se a reserva está elegível para check-out
   */
  validateCheckoutEligibility(booking: BookingData): { valid: boolean; message: string } {
    // Verificar se o hóspede fez check-in
    if (booking.status !== 'checked_in') {
      if (booking.status === 'confirmed') {
        return { valid: false, message: 'Hóspede não realizou check-in' };
      } else if (booking.status === 'checked_out') {
        return { valid: false, message: 'Hóspede já realizou check-out' };
      } else if (booking.status === 'cancelled') {
        return { valid: false, message: 'Reserva foi cancelada' };
      }
    }

    return { valid: true, message: 'Reserva válida para check-out' };
  }

  /**
   * Simula dados de reserva para desenvolvimento
   */
  getMockBooking(bookingId: string): BookingData {
    return {
      id: bookingId,
      guestId: 'guest-123',
      guestName: 'João Silva',
      guestCpf: '123.456.789-00',
      guestEmail: 'joao@email.com',
      guestPhone: '(11) 99999-9999',
      roomNumber: '305',
      roomType: 'Suite Deluxe',
      checkInDate: new Date().toISOString(),
      checkOutDate: new Date(Date.now() + 2 * 86400000).toISOString(), // 2 dias
      status: 'confirmed',
      totalAmount: 800.00,
      paidAmount: 400.00,
      pendingAmount: 400.00,
      faceId: 'mock-face-id-123',
      createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 dia atrás
      updatedAt: new Date().toISOString()
    };
  }
}

export const bookingService = new BookingService();
export default bookingService;






