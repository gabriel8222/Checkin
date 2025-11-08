/**
 * Web Module Integration Service
 * Integra o totem com os microserviços do módulo web (Hotel Portal)
 */
import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios, { AxiosInstance } from 'axios';

// Interfaces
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
  isActive: boolean;
}

export interface Booking {
  id: string;
  hotelId: string;
  guestId: string;
  roomId: string;
  reservationCode: string;
  status: 'pending' | 'confirmed' | 'checked-in' | 'checked-out' | 'cancelled';
  checkInDate: string;
  checkOutDate: string;
  totalAmount: number;
  guest: {
    id: string;
    name: string;
    email: string;
    phone: string;
    document: string;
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
  // Dados de reconhecimento facial
  facialRecognitionData?: {
    provider?: string;
    timestamp?: string;
    captured?: boolean;
    confidence?: number;
    modelVersion?: string;
    note?: string;
    photoBase64?: string;
    photoUrl?: string;
  };
  facialRecognitionAt?: string;
  facialRecognitionId?: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  amount: number;
  type: 'accommodation' | 'consumption' | 'service';
  status: 'pending' | 'paid' | 'cancelled';
  description: string;
}

export interface CheckInData {
  bookingId: string;
  guestId: string;
  roomNumber: string;
  guestName: string;
  checkInDate: string;
  checkOutDate: string;
  keyCode?: string;
}

export interface CheckOutData {
  bookingId: string;
  guestId: string;
  totalAmount: number;
  pendingPayments: Payment[];
  accommodationCost: number;
  consumptionCost: number;
}

@Injectable()
export class WebIntegrationService {
  private readonly logger = new Logger(WebIntegrationService.name);
  private readonly gatewayUrl: string;
  private readonly bookingServiceUrl: string;
  private readonly hotelServiceUrl: string;
  private readonly guestServiceUrl: string;
  private readonly consumptionServiceUrl: string;
  private readonly httpClient: AxiosInstance;

  constructor(private readonly configService: ConfigService) {
    // URLs dos serviços web
    this.gatewayUrl = this.configService.get<string>('WEB_GATEWAY_URL', 'http://localhost:3000');
    this.bookingServiceUrl = this.configService.get<string>('WEB_BOOKING_SERVICE_URL', 'http://localhost:4002/api/v1');
    this.hotelServiceUrl = this.configService.get<string>('WEB_HOTEL_SERVICE_URL', 'http://localhost:4006/api/v1');
    this.guestServiceUrl = this.configService.get<string>('WEB_GUEST_SERVICE_URL', 'http://localhost:4003');
    this.consumptionServiceUrl = this.configService.get<string>('WEB_CONSUMPTION_SERVICE_URL', 'http://localhost:4007');

    // Cliente HTTP configurado
    this.httpClient = axios.create({
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.logger.log('Web Integration Service initialized');
    this.logger.log(`Gateway URL: ${this.gatewayUrl}`);
  }

  /**
   * Busca todos os hotéis disponíveis
   */
  async getAvailableHotels(): Promise<Hotel[]> {
    try {
      this.logger.log('Fetching available hotels from web module');

      const response = await this.httpClient.get(`${this.hotelServiceUrl}/hotels`, {
        params: {
          isActive: true,
          limit: 100,
        },
      });

      const hotels = response.data.data || response.data;
      this.logger.log(`Found ${hotels.length} available hotels`);

      return hotels;
    } catch (error) {
      this.logger.error(`Failed to fetch hotels: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to fetch hotels from web module',
        HttpStatus.SERVICE_UNAVAILABLE,
      );
    }
  }

  /**
   * Busca dados de um hotel específico
   */
  async getHotelById(hotelId: string): Promise<Hotel> {
    try {
      this.logger.log(`Fetching hotel data: ${hotelId}`);

      const response = await this.httpClient.get(`${this.hotelServiceUrl}/hotels/${hotelId}`);

      return response.data.data || response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch hotel ${hotelId}: ${error.message}`);
      throw new HttpException('Hotel not found', HttpStatus.NOT_FOUND);
    }
  }

  /**
   * Busca reserva por código de reserva e CPF
   */
  async getBookingByReservationCode(
    reservationCode: string,
    cpf: string,
  ): Promise<Booking> {
    try {
      this.logger.log(`Fetching booking - Reservation: ${reservationCode}, CPF: ${cpf}`);

      // Buscar reserva diretamente pelo ID (UUID)
      const response = await this.httpClient.get(`${this.bookingServiceUrl}/bookings/${reservationCode}`);

      const booking = response.data.data || response.data;

      if (!booking) {
        throw new Error('Booking not found');
      }

      // Validar CPF se fornecido
      if (cpf) {
        try {
          // Buscar dados do hóspede
          const guestResponse = await this.httpClient.get(`${this.bookingServiceUrl}/guests/${booking.guestId}`);
          const guest = guestResponse.data.data || guestResponse.data;
          
          // Normalizar CPF (remover pontos e traços)
          const normalizedCpf = cpf.replace(/[.-\s]/g, '');
          const normalizedGuestDocument = (guest.document || '').replace(/[.-\s]/g, '');
          
          if (normalizedCpf && normalizedGuestDocument && normalizedCpf !== normalizedGuestDocument) {
            this.logger.warn(`CPF mismatch - Provided: ${cpf}, Expected: ${guest.document}`);
            throw new HttpException(
              'CPF não corresponde ao hóspede da reserva',
              HttpStatus.FORBIDDEN,
            );
          }
          
          this.logger.log(`CPF validated successfully for guest: ${guest.name}`);
        } catch (guestError) {
          if (guestError instanceof HttpException) {
            throw guestError;
          }
          this.logger.warn(`Could not validate guest CPF: ${guestError.message}`);
          // Continuar mesmo se não conseguir buscar dados do hóspede
        }
      }

      this.logger.log(`Booking found: ${booking.id} - Status: ${booking.status}`);

      return booking;
    } catch (error) {
      this.logger.error(`Failed to fetch booking: ${error.message}`);
      throw new HttpException(
        'Reserva não encontrada. Verifique o código e CPF.',
        HttpStatus.NOT_FOUND,
      );
    }
  }

  /**
   * Busca reserva por ID direto (para validação facial)
   */
  async getBookingById(bookingId: string): Promise<Booking> {
    try {
      this.logger.log(`Fetching booking by ID: ${bookingId}`);
      
      const response = await this.httpClient.get(
        `${this.bookingServiceUrl}/totem/bookings/${bookingId}`,
      );

      const result = response.data;

      if (!result.success || !result.data) {
        throw new Error('Booking not found');
      }

      this.logger.log(`Booking found: ${result.data.id} - Status: ${result.data.status}`);

      return result.data;
    } catch (error) {
      this.logger.error(`Failed to fetch booking by ID: ${error.message}`);
      throw new HttpException('Reserva não encontrada', HttpStatus.NOT_FOUND);
    }
  }

  /**
   * Busca reserva por código ou CPF
   * Se for UUID, busca por ID da reserva
   * Se for CPF (11 dígitos), busca por documento do hóspede
   */
  async getBookingByCode(reservationCode: string): Promise<Booking> {
    try {
      this.logger.log(`Fetching booking by code: ${reservationCode}`);

      // Remover formatação (pontos, traços, espaços)
      const cleanCode = reservationCode.replace(/[.-\s]/g, '');
      
      // Verificar se é CPF (11 dígitos numéricos)
      const isCPF = /^\d{11}$/.test(cleanCode);
      
      if (isCPF) {
        this.logger.log(`Code is CPF, searching by guest document: ${cleanCode}`);
        
        // Usar endpoint PÚBLICO do totem
        const response = await this.httpClient.post(`${this.bookingServiceUrl}/totem/booking/lookup`, {
          reservationCode: cleanCode,
        });
        
        const result = response.data;
        
        if (!result.success || !result.data) {
          throw new HttpException(
            result.message || 'CPF não encontrado',
            HttpStatus.NOT_FOUND,
          );
        }
        
        this.logger.log(`Booking found by CPF: ${result.data.id}`);
        
        return result.data;
      } else {
        // Buscar por ID da reserva (UUID)
        this.logger.log(`Searching by booking ID: ${reservationCode}`);
        
        // Usar endpoint PÚBLICO do totem
        const response = await this.httpClient.get(
          `${this.bookingServiceUrl}/totem/bookings/${reservationCode}`,
        );

        const result = response.data;

        if (!result.success || !result.data) {
          throw new Error('Booking not found');
        }

        this.logger.log(`Booking found by ID: ${result.data.id} - Status: ${result.data.status}`);

        return result.data;
      }
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      
      this.logger.error(`Failed to fetch booking: ${error.message}`);
      throw new HttpException('Reserva não encontrada', HttpStatus.NOT_FOUND);
    }
  }

  /**
   * Realiza check-in da reserva no módulo web
   */
  async performCheckIn(bookingId: string, facialValidationData?: any): Promise<CheckInData> {
    try {
      this.logger.log(`Performing check-in for booking: ${bookingId}`);

      const response = await this.httpClient.post(
        `${this.bookingServiceUrl}/bookings/${bookingId}/checkin`,
        {
          facialValidationData,
          source: 'totem',
          timestamp: new Date().toISOString(),
        },
      );

      const data = response.data.data || response.data;

      this.logger.log(`Check-in completed for booking: ${bookingId}`);

      return {
        bookingId: data.id,
        guestId: data.guestId,
        roomNumber: data.room?.number || 'N/A',
        guestName: data.guest?.name || 'Hóspede',
        checkInDate: data.checkInDate,
        checkOutDate: data.checkOutDate,
        keyCode: data.keyCode,
      };
    } catch (error) {
      this.logger.error(`Failed to perform check-in: ${error.message}`, error.stack);
      throw new HttpException(
        'Falha ao realizar check-in',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Busca pagamentos pendentes de uma reserva
   */
  async getPendingPayments(bookingId: string): Promise<{
    totalAmount: number;
    accommodationCost: number;
    consumptionCost: number;
    payments: Payment[];
  }> {
    try {
      this.logger.log(`Fetching pending payments for booking: ${bookingId}`);

      // Buscar consumos
      const consumptionsResponse = await this.httpClient.get(
        `${this.consumptionServiceUrl}/consumptions/booking/${bookingId}`,
      );

      const consumptions = consumptionsResponse.data.data || consumptionsResponse.data || [];
      
      const consumptionCost = consumptions.reduce((total: number, c: any) => {
        return total + (parseFloat(c.amount) || 0);
      }, 0);

      // Buscar dados da reserva para pegar valor da hospedagem
      const bookingResponse = await this.httpClient.get(
        `${this.bookingServiceUrl}/bookings/${bookingId}`,
      );

      const booking = bookingResponse.data.data || bookingResponse.data;
      const accommodationCost = parseFloat(booking.totalAmount) || 0;

      const totalAmount = accommodationCost + consumptionCost;

      // Montar lista de pagamentos
      const payments: Payment[] = [
        {
          id: `PAY_ACC_${Date.now()}`,
          bookingId,
          amount: accommodationCost,
          type: 'accommodation',
          status: 'pending',
          description: 'Hospedagem',
        },
      ];

      if (consumptionCost > 0) {
        payments.push({
          id: `PAY_CONS_${Date.now()}`,
          bookingId,
          amount: consumptionCost,
          type: 'consumption',
          status: 'pending',
          description: 'Consumação',
        });
      }

      this.logger.log(`Pending payments calculated - Total: R$ ${totalAmount.toFixed(2)}`);

      return {
        totalAmount,
        accommodationCost,
        consumptionCost,
        payments,
      };
    } catch (error) {
      this.logger.error(`Failed to fetch payments: ${error.message}`);
      return {
        totalAmount: 0,
        accommodationCost: 0,
        consumptionCost: 0,
        payments: [],
      };
    }
  }

  /**
   * Realiza check-out da reserva no módulo web
   */
  async performCheckOut(bookingId: string, paymentConfirmation?: any): Promise<CheckOutData> {
    try {
      this.logger.log(`Performing check-out for booking: ${bookingId}`);

      // Buscar pagamentos antes do checkout
      const pendingPayments = await this.getPendingPayments(bookingId);

      // Realizar checkout
      const response = await this.httpClient.post(
        `${this.bookingServiceUrl}/bookings/${bookingId}/checkout`,
        {
          paymentConfirmation,
          totalAmount: pendingPayments.totalAmount,
          source: 'totem',
          timestamp: new Date().toISOString(),
        },
      );

      const data = response.data.data || response.data;

      this.logger.log(`Check-out completed for booking: ${bookingId}`);

      return {
        bookingId: data.id,
        guestId: data.guestId,
        totalAmount: pendingPayments.totalAmount,
        pendingPayments: pendingPayments.payments,
        accommodationCost: pendingPayments.accommodationCost,
        consumptionCost: pendingPayments.consumptionCost,
      };
    } catch (error) {
      this.logger.error(`Failed to perform check-out: ${error.message}`, error.stack);
      throw new HttpException(
        'Falha ao realizar check-out',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  /**
   * Atualiza status da reserva
   */
  async updateBookingStatus(
    bookingId: string,
    status: 'checked-in' | 'checked-out',
  ): Promise<void> {
    try {
      this.logger.log(`Updating booking ${bookingId} status to: ${status}`);

      await this.httpClient.patch(`${this.bookingServiceUrl}/bookings/${bookingId}`, {
        status,
        [`${status === 'checked-in' ? 'checkInDate' : 'checkOutDate'}`]: new Date().toISOString(),
      });

      this.logger.log(`Booking status updated successfully`);
    } catch (error) {
      this.logger.error(`Failed to update booking status: ${error.message}`);
      throw error;
    }
  }

  /**
   * Busca dados do hóspede
   */
  async getGuestData(guestId: string): Promise<any> {
    try {
      const response = await this.httpClient.get(`${this.guestServiceUrl}/guests/${guestId}`);
      return response.data.data || response.data;
    } catch (error) {
      this.logger.error(`Failed to fetch guest data: ${error.message}`);
      return null;
    }
  }
}

