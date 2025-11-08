import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { PrismaService } from '../../../database/prisma.service';
import { RedisService } from '../../../database/redis.service';
import { EventsService } from '../../../events/events.service';
import { CreateBookingDto } from '../dto/create-booking.dto';
import { UpdateBookingStatusDto } from '../dto/update-booking-status.dto';
import { ApproveBookingDto } from '../dto/approve-booking.dto';
import { RejectBookingDto } from '../dto/reject-booking.dto';
import { AssignRoomDto } from '../dto/assign-room.dto';
import { FacialRecognitionDto } from '../dto/facial-recognition.dto';
import { BookingEntity, BookingStatus } from '../entities/booking.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class BookingsService {
  private readonly logger = new Logger(BookingsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
    private readonly eventsService: EventsService,
  ) {}

  async create(createBookingDto: CreateBookingDto, idempotencyKey?: string): Promise<BookingEntity> {
    const { hotelId, roomId, guestId, checkIn, checkOut, adults, children = 0, totalAmount, currency = 'BRL', notes } = createBookingDto;

    // Check if booking already exists with same idempotency key
    if (idempotencyKey) {
      const existingBooking = await this.prisma.booking.findUnique({
        where: { idempotencyKey },
      });
      if (existingBooking) {
        this.logger.log(`Booking already exists with idempotency key: ${idempotencyKey}`);
        return new BookingEntity({
          ...existingBooking,
          status: existingBooking.status as any,
        });
      }
    }

    // Validate dates
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    
    if (checkInDate >= checkOutDate) {
      throw new BadRequestException('Check-out date must be after check-in date');
    }

    if (checkInDate < new Date()) {
      throw new BadRequestException('Check-in date cannot be in the past');
    }

    // Check room availability
    await this.validateRoomAvailability(roomId, checkInDate, checkOutDate);

    // Check if guest exists
    const guest = await this.prisma.guest.findUnique({
      where: { id: guestId },
    });
    if (!guest) {
      throw new NotFoundException('Guest not found');
    }

    // Check if hotel exists
    const hotel = await this.prisma.hotel.findUnique({
      where: { id: hotelId },
    });
    if (!hotel) {
      throw new NotFoundException('Hotel not found');
    }

    // Create booking
    const booking = await this.prisma.booking.create({
      data: {
        hotelId,
        roomId,
        guestId,
        checkIn: checkInDate,
        checkOut: checkOutDate,
        adults,
        children,
        status: BookingStatus.PENDING,
        totalAmount,
        currency,
        notes,
        idempotencyKey,
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking created: ${booking.id}`);

    // Publish event
    await this.eventsService.publishBookingCreated(booking);

    return new BookingEntity({
      ...booking,
      status: booking.status as any,
    });
  }

  async findAll(filters?: {
    hotelId?: string;
    guestId?: string;
    status?: string;
    checkInFrom?: Date;
    checkInTo?: Date;
  }): Promise<BookingEntity[]> {
    const where: any = {};

    if (filters?.hotelId) {
      where.hotelId = filters.hotelId;
    }
    if (filters?.guestId) {
      where.guestId = filters.guestId;
    }
    if (filters?.status) {
      where.status = filters.status;
    }
    if (filters?.checkInFrom || filters?.checkInTo) {
      where.checkIn = {};
      if (filters.checkInFrom) {
        where.checkIn.gte = filters.checkInFrom;
      }
      if (filters.checkInTo) {
        where.checkIn.lte = filters.checkInTo;
      }
    }

    const bookings = await this.prisma.booking.findMany({
      where,
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return bookings.map(booking => new BookingEntity({
      ...booking,
      status: booking.status as any,
    }));
  }

  async findOne(id: string): Promise<BookingEntity> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: {
        hotel: true,
        room: true,
        guest: true,
        consumptions: true,
        payments: true,
        fnrhs: true,
      },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    return new BookingEntity({
      ...booking,
      status: booking.status as any,
    });
  }

  async update(id: string, updateBookingDto: any): Promise<BookingEntity> {
    const existingBooking = await this.prisma.booking.findUnique({
      where: { id },
    });

    if (!existingBooking) {
      throw new NotFoundException('Booking not found');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        ...updateBookingDto,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking updated: ${id}`);

    // Publish event
    await this.eventsService.publishBookingUpdated(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async updateStatus(id: string, updateStatusDto: UpdateBookingStatusDto): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    // Validate status transition
    this.validateStatusTransition(booking.status, updateStatusDto.status);

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: updateStatusDto.status,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking status updated: ${id} -> ${updateStatusDto.status}`);

    // Publish event
    await this.eventsService.publishBookingUpdated(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async approve(id: string, approveDto: ApproveBookingDto): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be approved');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CONFIRMED,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking approved: ${id}`);

    // Publish event
    await this.eventsService.publishBookingApproved(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async reject(id: string, rejectDto: RejectBookingDto): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Only pending bookings can be rejected');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        notes: rejectDto.rejectionReason,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking rejected: ${id}`);

    // Publish event
    await this.eventsService.publishBookingRejected(updatedBooking, rejectDto.rejectionReason);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async assignRoom(id: string, assignRoomDto: AssignRoomDto): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (booking.status !== BookingStatus.CONFIRMED) {
      throw new BadRequestException('Only confirmed bookings can have rooms assigned');
    }

    // Check if new room is available
    await this.validateRoomAvailability(assignRoomDto.roomId, booking.checkIn, booking.checkOut, id);

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        roomId: assignRoomDto.roomId,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Room assigned to booking: ${id} -> ${assignRoomDto.roomId}`);

    // Publish event
    await this.eventsService.publishBookingUpdated(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async checkIn(id: string): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (!booking.canCheckIn()) {
      throw new BadRequestException('Booking cannot be checked in at this time');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CHECKED_IN,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Guest checked in: ${id}`);

    // Publish event
    await this.eventsService.publishCheckIn(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async checkOut(id: string): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (!booking.canCheckOut()) {
      throw new BadRequestException('Guest must be checked in before checking out');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CHECKED_OUT,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Guest checked out: ${id}`);

    // Publish event
    await this.eventsService.publishCheckOut(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async cancel(id: string, reason?: string): Promise<BookingEntity> {
    const booking = await this.findOne(id);
    
    if (!booking.canBeCancelled()) {
      throw new BadRequestException('Booking cannot be cancelled in current status');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: {
        status: BookingStatus.CANCELLED,
        notes: reason,
        updatedAt: new Date(),
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
    });

    this.logger.log(`Booking cancelled: ${id}`);

    // Publish event
    await this.eventsService.publishBookingCancelled(updatedBooking, reason);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async remove(id: string): Promise<{ message: string }> {
    const booking = await this.findOne(id);
    
    if (booking.status === BookingStatus.CHECKED_IN) {
      throw new BadRequestException('Cannot delete booking with guest checked in');
    }

    await this.prisma.booking.delete({
      where: { id },
    });

    this.logger.log(`Booking deleted: ${id}`);

    return { message: 'Booking deleted successfully' };
  }

  private async validateRoomAvailability(roomId: string, checkIn: Date, checkOut: Date, excludeBookingId?: string): Promise<void> {
    const where: any = {
      roomId,
      status: {
        in: [BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN],
      },
      OR: [
        {
          AND: [
            { checkIn: { lte: checkIn } },
            { checkOut: { gt: checkIn } },
          ],
        },
        {
          AND: [
            { checkIn: { lt: checkOut } },
            { checkOut: { gte: checkOut } },
          ],
        },
        {
          AND: [
            { checkIn: { gte: checkIn } },
            { checkOut: { lte: checkOut } },
          ],
        },
      ],
    };

    if (excludeBookingId) {
      where.id = { not: excludeBookingId };
    }

    const conflictingBookings = await this.prisma.booking.findMany({
      where,
    });

    if (conflictingBookings.length > 0) {
      throw new ConflictException('Room is not available for the selected dates');
    }
  }

  private validateStatusTransition(currentStatus: string, newStatus: string): void {
    const validTransitions: Record<string, string[]> = {
      [BookingStatus.PENDING]: [BookingStatus.CONFIRMED, BookingStatus.CANCELLED],
      [BookingStatus.CONFIRMED]: [BookingStatus.CHECKED_IN, BookingStatus.CANCELLED],
      [BookingStatus.CHECKED_IN]: [BookingStatus.CHECKED_OUT],
      [BookingStatus.CHECKED_OUT]: [],
      [BookingStatus.CANCELLED]: [],
    };

    if (!validTransitions[currentStatus]?.includes(newStatus)) {
      throw new BadRequestException(`Invalid status transition from ${currentStatus} to ${newStatus}`);
    }
  }


  async processFacialRecognition(id: string, facialRecognitionDto: FacialRecognitionDto): Promise<BookingEntity> {
    const booking = await this.prisma.booking.findUnique({
      where: { id },
      include: { hotel: true, room: true, guest: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.approvalStatus !== 'approved') {
      throw new BadRequestException('Booking must be approved before facial recognition');
    }

    const updateData: any = {
      facialRecognitionId: facialRecognitionDto.facialRecognitionId,
      facialRecognitionAt: new Date(),
      facialRecognitionData: facialRecognitionDto.facialRecognitionData,
    };

    if (facialRecognitionDto.operation === 'checkin') {
      if (booking.status !== 'confirmed') {
        throw new BadRequestException('Booking must be confirmed for check-in');
      }
      updateData.status = 'checked-in';
      updateData.checkedInAt = new Date();
    } else if (facialRecognitionDto.operation === 'checkout') {
      if (booking.status !== 'checked-in') {
        throw new BadRequestException('Booking must be checked-in for check-out');
      }
      updateData.status = 'checked-out';
      updateData.checkedOutAt = new Date();
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id },
      data: updateData,
      include: { hotel: true, room: true, guest: true },
    });

    // Criar notificação baseada na operação
    const notificationType = facialRecognitionDto.operation === 'checkin' ? 'checkin_ready' : 'checkout_ready';
    const title = facialRecognitionDto.operation === 'checkin' ? 'Check-in Realizado' : 'Check-out Realizado';
    const message = facialRecognitionDto.operation === 'checkin' 
      ? 'Seu check-in foi realizado com sucesso!' 
      : 'Seu check-out foi realizado com sucesso!';

    await this.createNotification(booking.id, booking.guestId, notificationType, {
      title,
      message,
      data: { bookingId: booking.id, operation: facialRecognitionDto.operation },
    });

    // Publicar evento
    await this.eventsService.publishBookingUpdated(updatedBooking);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async getPendingApprovals(): Promise<BookingEntity[]> {
    const bookings = await this.prisma.booking.findMany({
      where: {
        approvalStatus: 'pending',
      },
      include: {
        hotel: true,
        room: true,
        guest: true,
      },
      orderBy: {
        createdAt: 'asc',
      },
    });

    return bookings.map(booking => new BookingEntity({
      ...booking,
      status: booking.status as any,
    }));
  }

  private async createNotification(
    bookingId: string,
    guestId: string,
    type: string,
    notificationData: { title: string; message: string; data?: any },
  ): Promise<void> {
    await this.prisma.notification.create({
      data: {
        bookingId,
        guestId,
        type,
        title: notificationData.title,
        message: notificationData.message,
        data: notificationData.data,
        sent: false,
      },
    });

    this.logger.log(`Notification created for booking ${bookingId}, guest ${guestId}, type ${type}`);
  }

  async processCheckIn(bookingId: string, keyCode?: string): Promise<BookingEntity> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true, room: true, guest: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'confirmed' || booking.approvalStatus !== 'approved') {
      throw new BadRequestException('Booking must be confirmed and approved for check-in');
    }

    const updateData: any = {
      status: 'checked-in',
      checkedInAt: new Date(),
    };

    // Se um código de chave foi fornecido, atribuir ao hóspede
    if (keyCode) {
      updateData.keyCode = keyCode;
      updateData.keyAssignedAt = new Date();
      updateData.keyAssignedBy = 'system'; // Em produção, usar ID do usuário logado
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: { hotel: true, room: true, guest: true },
    });

    // Criar notificação de check-in
    await this.createNotification(bookingId, booking.guestId, 'checkin_completed', {
      title: 'Check-in Realizado',
      message: `Seu check-in foi realizado com sucesso! ${keyCode ? `Código da chave: ${keyCode}` : ''}`,
      data: { bookingId, keyCode },
    });

    // Publicar evento
    await this.eventsService.publishBookingCheckedIn(updatedBooking);

    this.logger.log(`Check-in processed for booking ${bookingId}${keyCode ? ` with key code ${keyCode}` : ''}`);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async processCheckOut(bookingId: string): Promise<BookingEntity> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true, room: true, guest: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    if (booking.status !== 'checked-in') {
      throw new BadRequestException('Booking must be checked-in for check-out');
    }

    const updateData: any = {
      status: 'checked-out',
      checkedOutAt: new Date(),
    };

    // Se havia uma chave atribuída, marcar como devolvida
    if (booking.keyCode) {
      updateData.keyReturnedAt = new Date();
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id: bookingId },
      data: updateData,
      include: { hotel: true, room: true, guest: true },
    });

    // Criar notificação de check-out
    await this.createNotification(bookingId, booking.guestId, 'checkout_completed', {
      title: 'Check-out Realizado',
      message: 'Seu check-out foi realizado com sucesso! Obrigado pela estadia.',
      data: { bookingId },
    });

    // Publicar evento
    await this.eventsService.publishBookingCheckedOut(updatedBooking);

    this.logger.log(`Check-out processed for booking ${bookingId}`);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }

  async assignKeyCode(bookingId: string, keyCode: string, assignedBy: string): Promise<BookingEntity> {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { hotel: true, room: true, guest: true },
    });

    if (!booking) {
      throw new NotFoundException('Booking not found');
    }

    const updatedBooking = await this.prisma.booking.update({
      where: { id: bookingId },
      data: {
        keyCode,
        keyAssignedAt: new Date(),
        keyAssignedBy: assignedBy,
      },
      include: { hotel: true, room: true, guest: true },
    });

    // Criar notificação sobre a chave
    await this.createNotification(bookingId, booking.guestId, 'key_assigned', {
      title: 'Chave Atribuída',
      message: `Código da chave: ${keyCode}. Use este código para acessar seu quarto.`,
      data: { bookingId, keyCode },
    });

    this.logger.log(`Key code ${keyCode} assigned to booking ${bookingId} by ${assignedBy}`);

    return new BookingEntity({
      ...updatedBooking,
      status: updatedBooking.status as any,
    });
  }
}
