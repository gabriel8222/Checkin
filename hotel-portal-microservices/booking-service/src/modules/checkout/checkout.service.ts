import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { EventsService } from '../../events/events.service';

export interface CheckoutSummary {
  bookingId: string;
  guestId: string;
  roomNumber: string;
  baseAmount: number;
  consumptions: any[];
  totalConsumptions: number;
  totalAmount: number;
  currency: string;
  paymentRequired: boolean;
}

@Injectable()
export class CheckoutService {
  private readonly logger = new Logger(CheckoutService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly eventsService: EventsService,
  ) {}

  async generateCheckoutSummary(bookingId: string): Promise<CheckoutSummary> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        hotel: true,
        room: true,
        guest: true,
        consumptions: {
          orderBy: { consumedAt: 'desc' },
        },
        payments: {
          where: { status: 'succeeded' },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'checked-in') {
      throw new BadRequestException('Booking must be checked-in to generate checkout summary');
    }

    const totalConsumptions = booking.consumptions.reduce((sum, consumption) => sum + consumption.totalPrice, 0);
    const totalPaid = booking.payments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalAmount = booking.totalAmount + totalConsumptions;
    const paymentRequired = totalAmount > totalPaid;

    return {
      bookingId: booking.id,
      guestId: booking.guestId,
      roomNumber: booking.room.number,
      baseAmount: booking.totalAmount,
      consumptions: booking.consumptions.map(consumption => ({
        id: consumption.id,
        description: consumption.description,
        quantity: consumption.quantity,
        unitPrice: consumption.unitPrice,
        totalPrice: consumption.totalPrice,
        category: consumption.category,
        consumedAt: consumption.consumedAt,
      })),
      totalConsumptions,
      totalAmount,
      currency: booking.currency,
      paymentRequired,
    };
  }

  async processCheckout(bookingId: string, paymentData?: any): Promise<any> {
    const summary = await this.generateCheckoutSummary(bookingId);

    if (summary.paymentRequired && !paymentData) {
      // Criar notificação para pagamento
      await this.createPaymentNotification(summary);
      
      return {
        success: false,
        message: 'Payment required before checkout',
        summary,
        paymentRequired: true,
      };
    }

    // Se há pagamento, processar
    if (paymentData) {
      const payment = await this.processPayment(bookingId, paymentData, summary.totalAmount);
      
      if (!payment.success) {
        return {
          success: false,
          message: 'Payment processing failed',
          summary,
          paymentRequired: true,
        };
      }
    }

    // Atualizar status da reserva para checked-out
    const updatedBooking = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        status: 'checked-out',
        checkedOutAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    // Criar notificação de checkout
    await this.createCheckoutNotification(updatedBooking);

    // Publicar evento
    await this.eventsService.publishBookingCheckedOut(updatedBooking);

    this.logger.log(`Checkout processed for booking ${bookingId}`);

    return {
      success: true,
      message: 'Checkout processed successfully',
      booking: updatedBooking,
      summary,
    };
  }

  private async processPayment(bookingId: string, paymentData: any, amount: number): Promise<any> {
    try {
      // Simular processamento de pagamento
      // Em um cenário real, aqui seria feita a integração com gateway de pagamento
      this.logger.log(`Processing payment for booking ${bookingId}, amount: ${amount}`);

      // Simular delay de processamento
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Simular 90% de taxa de sucesso
      const success = Math.random() > 0.1;

      if (success) {
        // Criar registro de pagamento
        const payment = await this.prisma.payment.create({
          data: {
            bookingId,
            amount,
            currency: 'BRL',
            status: 'succeeded',
            paymentMethod: paymentData.method || 'credit_card',
            gatewayReference: `gateway-${Date.now()}`,
            processedAt: new Date(),
          },
        });

        this.logger.log(`Payment processed successfully: ${payment.id}`);
        return { success: true, payment };
      } else {
        this.logger.warn(`Payment processing failed for booking ${bookingId}`);
        return { success: false, error: 'Payment processing failed' };
      }
    } catch (error) {
      this.logger.error(`Payment processing error: ${error.message}`);
      return { success: false, error: error.message };
    }
  }

  private async createPaymentNotification(summary: CheckoutSummary): Promise<void> {
    try {
      await this.prisma.notification.create({
        data: {
          bookingId: summary.bookingId,
          guestId: summary.guestId,
          type: 'payment_required',
          title: 'Pagamento Necessário',
          message: `Total a pagar: R$ ${summary.totalAmount.toFixed(2)}. Faça o pagamento no aplicativo.`,
          data: {
            totalAmount: summary.totalAmount,
            consumptions: summary.consumptions,
            action: 'payment',
          },
          sent: false,
        },
      });

      this.logger.log(`Payment notification created for guest ${summary.guestId}`);
    } catch (error) {
      this.logger.error(`Failed to create payment notification: ${error.message}`);
    }
  }

  private async createCheckoutNotification(booking: any): Promise<void> {
    try {
      await this.prisma.notification.create({
        data: {
          bookingId: booking.id,
          guestId: booking.guestId,
          type: 'checkout_completed',
          title: 'Check-out Realizado',
          message: 'Seu check-out foi realizado com sucesso! Obrigado pela estadia.',
          data: {
            bookingId: booking.id,
            roomNumber: booking.room.number,
            action: 'checkout_completed',
          },
          sent: false,
        },
      });

      this.logger.log(`Checkout notification created for guest ${booking.guestId}`);
    } catch (error) {
      this.logger.error(`Failed to create checkout notification: ${error.message}`);
    }
  }

  async getCheckoutHistory(guestId: string): Promise<any[]> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        guestId,
        status: 'checked-out',
      },
      include: {
        hotel: true,
        room: true,
        consumptions: true,
        payments: true,
      },
      orderBy: { checkedOutAt: 'desc' },
    });

    return bookings.map(booking => ({
      id: booking.id,
      hotel: booking.hotel.name,
      room: booking.room.number,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      checkedOutAt: booking.checkedOutAt,
      baseAmount: booking.totalAmount,
      totalConsumptions: booking.consumptions.reduce((sum, c) => sum + c.totalPrice, 0),
      totalAmount: booking.totalAmount + booking.consumptions.reduce((sum, c) => sum + c.totalPrice, 0),
      consumptions: booking.consumptions.length,
      payments: booking.payments.length,
    }));
  }
}
