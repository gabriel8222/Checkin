import api from './api';

export interface GuestReservation {
  id: string;
  bookingId: string;
  guestId: string;
  guestName: string;
  guestEmail: string;
  guestDocument: string;
  roomNumber: string;
  checkIn: string;
  checkOut: string;
  accommodationValue: number;
  consumptionsValue: number;
  totalValue: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  invoiceNumber?: string;
  consumptions?: Array<{
    id: string;
    description: string;
    quantity: number;
    value: number;
    date: string;
  }>;
}

export interface GuestReservationFilters {
  search?: string;
  status?: string;
  paymentStatus?: string;
  dateFrom?: string;
  dateTo?: string;
}

class GuestReservationsService {
  async getReservations(hotelId: string, filters: GuestReservationFilters = {}): Promise<GuestReservation[]> {
    try {
      // Verificar se o usuário está autenticado
      const token = localStorage.getItem('hotel-portal-token');
      if (!token) {
        console.log('⚠️ Usuário não autenticado - retornando dados mock para reservas');
        return this.getMockReservations();
      }

      const queryParams = new URLSearchParams();
      queryParams.append('hotelId', hotelId);
      
      if (filters.search) queryParams.append('search', filters.search);
      if (filters.status) queryParams.append('status', filters.status);
      if (filters.paymentStatus) queryParams.append('paymentStatus', filters.paymentStatus);
      if (filters.dateFrom) queryParams.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) queryParams.append('dateTo', filters.dateTo);

      const response = await api.get(`/financial/guest-reservations?${queryParams.toString()}`);
      return response.data;
    } catch (error: any) {
      console.error('Erro ao buscar reservas:', error);
      
      // Se for erro 401 (não autenticado), redirecionar para login
      if (error?.response?.status === 401) {
        console.log('🔒 Usuário não autenticado - redirecionando para login');
        window.location.href = '/login';
        return this.getMockReservations();
      }
      
      // Retornar dados mock
      return this.getMockReservations();
    }
  }

  async getReservationDetails(id: string): Promise<GuestReservation> {
    try {
      const response = await api.get(`/financial/guest-reservations/${id}`);
      return response.data;
    } catch (error) {
      console.error('Erro ao buscar detalhes da reserva:', error);
      throw error;
    }
  }

  async generateInvoice(reservationId: string, invoiceData: any): Promise<any> {
    try {
      const response = await api.post(`/financial/guest-reservations/${reservationId}/invoice`, invoiceData);
      return response.data;
    } catch (error) {
      console.error('Erro ao gerar nota fiscal:', error);
      throw error;
    }
  }

  async createDispute(reservationId: string, disputeData: any): Promise<any> {
    try {
      const response = await api.post(`/financial/guest-reservations/${reservationId}/dispute`, disputeData);
      return response.data;
    } catch (error) {
      console.error('Erro ao criar contestação:', error);
      throw error;
    }
  }

  private getMockReservations(): GuestReservation[] {
    return [
      {
        id: '1',
        bookingId: 'BK-2025-001',
        guestId: 'guest-1',
        guestName: 'João Silva',
        guestEmail: 'joao.silva@email.com',
        guestDocument: '123.456.789-00',
        roomNumber: '205',
        checkIn: '2025-01-10',
        checkOut: '2025-01-15',
        accommodationValue: 1500.00,
        consumptionsValue: 350.00,
        totalValue: 1850.00,
        status: 'CHECKED_OUT',
        paymentStatus: 'PAGO',
        paymentMethod: 'Cartão de Crédito',
        invoiceNumber: 'NF-2025-001',
        consumptions: [
          {
            id: 'c1',
            description: 'Café da manhã',
            quantity: 5,
            value: 150.00,
            date: '2025-01-12',
          },
          {
            id: 'c2',
            description: 'Frigobar',
            quantity: 3,
            value: 90.00,
            date: '2025-01-13',
          },
          {
            id: 'c3',
            description: 'Lavanderia',
            quantity: 1,
            value: 110.00,
            date: '2025-01-14',
          },
        ],
      },
      {
        id: '2',
        bookingId: 'BK-2025-002',
        guestId: 'guest-2',
        guestName: 'Maria Santos',
        guestEmail: 'maria.santos@email.com',
        guestDocument: '987.654.321-00',
        roomNumber: '301',
        checkIn: '2025-01-12',
        checkOut: '2025-01-18',
        accommodationValue: 2100.00,
        consumptionsValue: 450.00,
        totalValue: 2550.00,
        status: 'CHECKED_IN',
        paymentStatus: 'PENDENTE',
        paymentMethod: 'PIX',
        consumptions: [
          {
            id: 'c4',
            description: 'Room Service',
            quantity: 2,
            value: 200.00,
            date: '2025-01-13',
          },
          {
            id: 'c5',
            description: 'Spa',
            quantity: 1,
            value: 250.00,
            date: '2025-01-14',
          },
        ],
      },
      {
        id: '3',
        bookingId: 'BK-2025-003',
        guestId: 'guest-3',
        guestName: 'Carlos Oliveira',
        guestEmail: 'carlos.oliveira@email.com',
        guestDocument: '456.789.123-00',
        roomNumber: '102',
        checkIn: '2025-01-08',
        checkOut: '2025-01-12',
        accommodationValue: 1200.00,
        consumptionsValue: 180.00,
        totalValue: 1380.00,
        status: 'CHECKED_OUT',
        paymentStatus: 'ATRASADO',
        paymentMethod: 'Boleto',
        consumptions: [
          {
            id: 'c6',
            description: 'Estacionamento',
            quantity: 4,
            value: 120.00,
            date: '2025-01-10',
          },
          {
            id: 'c7',
            description: 'Minibar',
            quantity: 2,
            value: 60.00,
            date: '2025-01-11',
          },
        ],
      },
    ];
  }
}

export const guestReservationsService = new GuestReservationsService();
