/**
 * Check-In Use Case
 * Orquestra o processo completo de check-in no totem
 */
import { Injectable, Logger } from '@nestjs/common';
import { WebIntegrationService } from '../../infrastructure/web-integration/web-integration.service';

export interface CheckInRequest {
  sessionId: string;
  hotelId: string;
  totemId: string;
  reservationCode: string;
  cpf?: string;
  capturedPhoto1: string;  // Base64
  capturedPhoto2: string;  // Base64
}

export interface CheckInResponse {
  success: boolean;
  message: string;
  data: {
    guestName: string;
    roomNumber: string;
    checkInDate: string;
    checkOutDate: string;
    hotelName: string;
    cardPrintData?: any;
  };
}

@Injectable()
export class CheckInUseCase {
  private readonly logger = new Logger(CheckInUseCase.name);

  constructor(
    private readonly webIntegration: WebIntegrationService,
  ) {}

  async execute(request: CheckInRequest): Promise<CheckInResponse> {
    try {
      this.logger.log(`Starting check-in process - Reservation: ${request.reservationCode}`);

      // 1. Buscar reserva
      const booking = request.cpf
        ? await this.webIntegration.getBookingByReservationCode(request.reservationCode, request.cpf)
        : await this.webIntegration.getBookingByCode(request.reservationCode);

      if (!booking) {
        throw new Error('Reserva não encontrada');
      }

      // Verificar se já não foi feito check-in
      if (booking.status === 'checked-in') {
        throw new Error('Check-in já foi realizado para esta reserva');
      }

      if (booking.status === 'checked-out') {
        throw new Error('Esta reserva já foi finalizada');
      }

      this.logger.log(`Booking found - Guest: ${booking.guest.name}, Room: ${booking.room.number}`);

      // 2. Validação Facial (2 fotos sempre dão match neste momento)
      // TODO: Integrar com facial-validation-service
      this.logger.log('Facial validation: Using 2 photos (always match for now)');

      // 3. Buscar dados completos do hotel
      const hotel = await this.webIntegration.getHotelById(booking.hotelId);

      // 4. Realizar check-in no módulo web
      const checkInData = await this.webIntegration.performCheckIn(
        booking.id,
        {
          facialValidated: true,
          photo1: request.capturedPhoto1,
          photo2: request.capturedPhoto2,
        },
      );

      // 5. Montar resposta
      const response: CheckInResponse = {
        success: true,
        message: `Olá ${booking.guest.name}, seu check-in foi realizado com sucesso. O número do seu quarto é o ${booking.room.number}. Agora, por favor aguarde enquanto imprimo seu cartão de hospedagem.`,
        data: {
          guestName: booking.guest.name,
          roomNumber: booking.room.number,
          checkInDate: booking.checkInDate,
          checkOutDate: booking.checkOutDate,
          hotelName: hotel.name,
          cardPrintData: {
            bookingId: booking.id,
            guestName: booking.guest.name,
            guestDocument: booking.guest.document,
            roomNumber: booking.room.number,
            hotelName: hotel.name,
            hotelAddress: hotel.address,
            checkInDate: booking.checkInDate,
            checkOutDate: booking.checkOutDate,
            keyCode: checkInData.keyCode || `KEY-${booking.room.number}-${Date.now()}`,
          },
        },
      };

      this.logger.log(`Check-in completed successfully for ${booking.guest.name}`);

      return response;
    } catch (error) {
      this.logger.error(`Check-in failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}


