import { Injectable, Logger } from '@nestjs/common';
import { RedisEventsService } from './redis-events.service';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly redisEventsService: RedisEventsService) {}

  // Booking Events
  async publishBookingCreated(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingCreated(booking);
  }

  async publishBookingUpdated(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingUpdated(booking);
  }

  async publishBookingCancelled(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingCancelled(booking);
  }

  async publishBookingApproved(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingUpdated({
      ...booking,
      status: 'approved',
      approvedAt: new Date().toISOString(),
    });
  }

  async publishBookingRejected(booking: any, reason: string, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingUpdated({
      ...booking,
      status: 'rejected',
      rejectionReason: reason,
      rejectedAt: new Date().toISOString(),
    });
  }

  async publishBookingCheckedIn(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingUpdated({
      ...booking,
      status: 'checked_in',
      checkedInAt: new Date().toISOString(),
    });
  }

  async publishBookingCheckedOut(booking: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishBookingUpdated({
      ...booking,
      status: 'checked_out',
      checkedOutAt: new Date().toISOString(),
    });
  }

  // Consumption Events
  async publishConsumptionRecorded(consumption: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('consumption.recorded', consumption);
    await this.redisEventsService.publishEvent('consumption-events', event);
  }

  // Alias methods for compatibility
  async publishCheckIn(booking: any, traceId?: string): Promise<void> {
    await this.publishBookingCheckedIn(booking, traceId);
  }

  async publishCheckOut(booking: any, traceId?: string): Promise<void> {
    await this.publishBookingCheckedOut(booking, traceId);
  }

  // Guest Events
  async publishGuestCreated(guest: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishGuestCreated(guest);
  }

  async publishGuestUpdated(guest: any, traceId?: string): Promise<void> {
    await this.redisEventsService.publishGuestUpdated(guest);
  }

  // Payment Events
  async publishPaymentCreated(payment: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('payment.created', payment);
    await this.redisEventsService.publishEvent('payment-events', event);
  }

  async publishPaymentProcessed(payment: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('payment.processed', payment);
    await this.redisEventsService.publishEvent('payment-events', event);
  }

  async publishPaymentFailed(payment: any, reason: string, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('payment.failed', {
      ...payment,
      failureReason: reason,
    });
    await this.redisEventsService.publishEvent('payment-events', event);
  }

  // Room Events
  async publishRoomAssigned(booking: any, room: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('room.assigned', {
      bookingId: booking.id,
      roomId: room.id,
      roomNumber: room.number,
      assignedAt: new Date().toISOString(),
    });
    await this.redisEventsService.publishEvent('room-events', event);
  }

  async publishRoomReleased(booking: any, room: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('room.released', {
      bookingId: booking.id,
      roomId: room.id,
      roomNumber: room.number,
      releasedAt: new Date().toISOString(),
    });
    await this.redisEventsService.publishEvent('room-events', event);
  }

  // Notification Events
  async publishNotificationSent(notification: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope('notification.sent', notification);
    await this.redisEventsService.publishEvent('notification-events', event);
  }

  // System Events
  async publishSystemEvent(type: string, data: any, traceId?: string): Promise<void> {
    const event = this.redisEventsService.createEventEnvelope(type, data);
    await this.redisEventsService.publishEvent('system-events', event);
  }
}