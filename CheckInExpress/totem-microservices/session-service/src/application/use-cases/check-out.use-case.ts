/**
 * Check-Out Use Case
 * Orquestra o processo completo de check-out no totem
 */
import { Injectable, Logger } from '@nestjs/common';
import { WebIntegrationService } from '../../infrastructure/web-integration/web-integration.service';

export interface CheckOutRequest {
  sessionId: string;
  hotelId: string;
  totemId: string;
  reservationCode: string;
  cpf?: string;
  capturedPhoto1: string;  // Base64
  capturedPhoto2: string;  // Base64
  printInvoice: boolean;
}

export interface CheckOutResponse {
  success: boolean;
  message: string;
  data: {
    guestName: string;
    roomNumber: string;
    totalAmount: number;
    accommodationCost: number;
    consumptionCost: number;
    paymentMethod: string;
    invoiceData?: any;
    pendingPayments: any[];
  };
}

@Injectable()
export class CheckOutUseCase {
  private readonly logger = new Logger(CheckOutUseCase.name);

  constructor(
    private readonly webIntegration: WebIntegrationService,
  ) {}

  async execute(request: CheckOutRequest): Promise<CheckOutResponse> {
    try {
      this.logger.log(`Starting check-out process - Reservation: ${request.reservationCode}`);

      // 1. Buscar reserva
      const booking = request.cpf
        ? await this.webIntegration.getBookingByReservationCode(request.reservationCode, request.cpf)
        : await this.webIntegration.getBookingByCode(request.reservationCode);

      if (!booking) {
        throw new Error('Reserva não encontrada');
      }

      // Verificar se está checked-in
      if (booking.status !== 'checked-in') {
        throw new Error('Check-in não foi realizado para esta reserva');
      }

      this.logger.log(`Booking found - Guest: ${booking.guest.name}, Room: ${booking.room.number}`);

      // 2. Validação Facial (2 fotos sempre dão match)
      this.logger.log('Facial validation: Using 2 photos (always match for now)');

      // 3. Buscar pagamentos pendentes
      const paymentsData = await this.webIntegration.getPendingPayments(booking.id);

      this.logger.log(
        `Pending payments - Accommodation: R$ ${paymentsData.accommodationCost.toFixed(2)}, ` +
        `Consumption: R$ ${paymentsData.consumptionCost.toFixed(2)}, ` +
        `Total: R$ ${paymentsData.totalAmount.toFixed(2)}`
      );

      // 4. Buscar dados do hotel para nota fiscal
      const hotel = await this.webIntegration.getHotelById(booking.hotelId);

      // 5. Realizar check-out no módulo web
      const checkOutData = await this.webIntegration.performCheckOut(
        booking.id,
        {
          paymentMethod: 'app_registered',
          autoCharge: true,
        },
      );

      // 6. Preparar dados da nota fiscal (se solicitado)
      let invoiceData = null;
      if (request.printInvoice) {
        invoiceData = {
          invoiceNumber: `INV-${booking.id.substring(0, 8).toUpperCase()}-${Date.now()}`,
          issueDate: new Date().toISOString(),
          // Dados do Hotel (Emissor)
          hotel: {
            name: hotel.name,
            cnpj: hotel.cnpj,
            address: hotel.address,
            city: hotel.city,
            state: hotel.state,
            zipCode: hotel.zipCode,
            phone: hotel.phone,
            email: hotel.email,
          },
          // Dados do Hóspede (Cliente)
          guest: {
            name: booking.guest.name,
            document: booking.guest.document,
            email: booking.guest.email,
            phone: booking.guest.phone,
          },
          // Dados Financeiros
          items: paymentsData.payments.map(payment => ({
            description: payment.description,
            amount: payment.amount,
            quantity: 1,
            total: payment.amount,
          })),
          // Totais
          subtotal: paymentsData.totalAmount,
          taxes: 0,
          total: paymentsData.totalAmount,
          // Datas
          checkInDate: booking.checkInDate,
          checkOutDate: new Date().toISOString(),
          // Pagamento
          paymentMethod: 'Cobrança automática via aplicativo',
          paymentStatus: 'Pendente',
        };
      }

      // 7. Montar resposta
      const response: CheckOutResponse = {
        success: true,
        message: `Check-out realizado com sucesso. Total a ser cobrado: R$ ${paymentsData.totalAmount.toFixed(2)}`,
        data: {
          guestName: booking.guest.name,
          roomNumber: booking.room.number,
          totalAmount: paymentsData.totalAmount,
          accommodationCost: paymentsData.accommodationCost,
          consumptionCost: paymentsData.consumptionCost,
          paymentMethod: 'Aplicativo (Cobrança automática)',
          invoiceData,
          pendingPayments: paymentsData.payments,
        },
      };

      this.logger.log(`Check-out completed successfully - Total: R$ ${paymentsData.totalAmount.toFixed(2)}`);

      return response;
    } catch (error) {
      this.logger.error(`Check-out failed: ${error.message}`, error.stack);
      throw error;
    }
  }
}

