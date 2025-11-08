import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { BookingsService } from '../bookings/services/bookings.service';
import { FacialRecognitionDto } from '../bookings/dto/facial-recognition.dto';

@Injectable()
export class TotemService {
  private readonly logger = new Logger(TotemService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly bookingsService: BookingsService,
  ) {}

  async processFacialRecognition(facialRecognitionDto: FacialRecognitionDto) {
    // Simular validação de reconhecimento facial
    const isValidFace = await this.validateFacialRecognition(facialRecognitionDto);
    
    if (!isValidFace) {
      throw new BadRequestException('Facial recognition failed - face not recognized');
    }

    // Buscar booking pelo facialRecognitionId
    const booking = await this.prisma.booking.findFirst({
      where: {
        facialRecognitionId: facialRecognitionDto.facialRecognitionId,
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found for facial recognition ID');
    }

    // Processar baseado na operação
    if (facialRecognitionDto.operation === 'checkin') {
      return this.processCheckIn(booking.id, facialRecognitionDto.facialRecognitionData);
    } else if (facialRecognitionDto.operation === 'checkout') {
      return this.processCheckOut(booking.id, facialRecognitionDto.facialRecognitionData);
    }

    throw new BadRequestException('Invalid operation specified');
  }

  async getBookingStatus(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        hotel: true,
        room: true,
        guest: true,
        consumptions: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return {
      booking: {
        id: booking.id,
        status: booking.status,
        approvalStatus: booking.approvalStatus,
        checkIn: booking.checkIn,
        checkOut: booking.checkOut,
        totalAmount: booking.totalAmount,
        currency: booking.currency,
      },
      guest: {
        id: booking.guest.id,
        name: booking.guest.name,
        email: booking.guest.email,
        document: booking.guest.document,
      },
      room: {
        id: booking.room.id,
        number: booking.room.number,
        type: booking.room.type,
      },
      hotel: {
        id: booking.hotel.id,
        name: booking.hotel.name,
        address: booking.hotel.address,
      },
      consumptions: booking.consumptions.map(consumption => ({
        id: consumption.id,
        description: consumption.description,
        quantity: consumption.quantity,
        unitPrice: consumption.unitPrice,
        totalPrice: consumption.totalPrice,
        category: consumption.category,
        consumedAt: consumption.consumedAt,
      })),
      canCheckIn: booking.status === 'confirmed' && booking.approvalStatus === 'approved',
      canCheckOut: booking.status === 'checked-in',
    };
  }

  async getGuestBookings(guestId: string) {
    const bookings = await this.prisma.booking.findMany({
      where: { guestId },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return bookings.map(booking => ({
      id: booking.id,
      status: booking.status,
      approvalStatus: booking.approvalStatus,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      totalAmount: booking.totalAmount,
      currency: booking.currency,
      room: {
        number: booking.room.number,
        type: booking.room.type,
      },
      hotel: {
        name: booking.hotel.name,
        address: booking.hotel.address,
      },
      canCheckIn: booking.status === 'confirmed' && booking.approvalStatus === 'approved',
      canCheckOut: booking.status === 'checked-in',
    }));
  }

  async processCheckIn(bookingId: string, facialData: any) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true, room: true, guest: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'confirmed' || booking.approvalStatus !== 'approved') {
      throw new BadRequestException('Booking is not ready for check-in');
    }

    // Processar check-in via bookingsService
    const facialRecognitionDto: FacialRecognitionDto = {
      facialRecognitionId: `totem-${bookingId}-${Date.now()}`,
      facialRecognitionData: facialData,
      operation: 'checkin',
    };

    const updatedBooking = await this.bookingsService.processFacialRecognition(bookingId, facialRecognitionDto);

    this.logger.log(`Check-in processed for booking ${bookingId}`);

    return {
      success: true,
      message: 'Check-in realizado com sucesso',
      booking: updatedBooking,
    };
  }

  async processCheckOut(bookingId: string, facialData: any) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { 
        hotel: true, 
        room: true, 
        guest: true,
        consumptions: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'checked-in') {
      throw new BadRequestException('Booking is not checked-in');
    }

    // Calcular total de consumos
    const totalConsumptions = booking.consumptions.reduce((sum, consumption) => sum + consumption.totalPrice, 0);
    const totalAmount = booking.totalAmount + totalConsumptions;

    // Processar check-out via bookingsService
    const facialRecognitionDto: FacialRecognitionDto = {
      facialRecognitionId: `totem-${bookingId}-${Date.now()}`,
      facialRecognitionData: facialData,
      operation: 'checkout',
    };

    const updatedBooking = await this.bookingsService.processFacialRecognition(bookingId, facialRecognitionDto);

    this.logger.log(`Check-out processed for booking ${bookingId}`);

    return {
      success: true,
      message: 'Check-out realizado com sucesso',
      booking: updatedBooking,
      totalAmount,
      consumptions: booking.consumptions,
      paymentRequired: totalConsumptions > 0,
    };
  }

  private async validateFacialRecognition(facialRecognitionDto: FacialRecognitionDto): Promise<boolean> {
    // Simular validação de reconhecimento facial
    // Em um cenário real, aqui seria feita a validação com o serviço de IA
    this.logger.log(`Validating facial recognition for ID: ${facialRecognitionDto.facialRecognitionId}`);
    
    // Simular delay de processamento
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simular 95% de taxa de sucesso
    return Math.random() > 0.05;
  }
}
