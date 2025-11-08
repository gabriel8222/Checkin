import { Injectable } from '@nestjs/common';
import { HotelWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: HotelWebSocketGateway) {}

  emitToRoom(room: string, event: string, data: any) {
    this.webSocketGateway.server.to(room).emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  emitToAll(event: string, data: any) {
    this.webSocketGateway.server.emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  emitToClient(clientId: string, event: string, data: any) {
    this.webSocketGateway.server.to(clientId).emit(event, {
      type: event,
      data,
      timestamp: new Date().toISOString(),
    });
  }

  // Booking events
  emitBookingCreated(booking: any) {
    this.emitToAll('booking-created', booking);
  }

  emitBookingUpdated(booking: any) {
    this.emitToAll('booking-updated', booking);
  }

  emitBookingApproved(booking: any) {
    this.emitToAll('booking-approved', booking);
  }

  emitBookingRejected(booking: any) {
    this.emitToAll('booking-rejected', booking);
  }

  emitCheckIn(booking: any) {
    this.emitToAll('check-in', booking);
  }

  emitCheckOut(booking: any) {
    this.emitToAll('check-out', booking);
  }

  // Payment events
  emitPaymentCreated(payment: any) {
    this.emitToAll('payment-created', payment);
  }

  emitPaymentSucceeded(payment: any) {
    this.emitToAll('payment-succeeded', payment);
  }

  emitPaymentFailed(payment: any) {
    this.emitToAll('payment-failed', payment);
  }

  // Notification events
  emitNotificationSent(notification: any) {
    this.emitToAll('notification-sent', notification);
  }

  // Dashboard updates
  emitDashboardUpdate(data: any) {
    this.emitToAll('dashboard-update', data);
  }

  // System notifications
  emitSystemNotification(notification: any) {
    this.emitToAll('system-notification', notification);
  }
}
