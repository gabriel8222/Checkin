import { Injectable } from '@nestjs/common';
import { BookingWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: BookingWebSocketGateway) {}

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

  emitBookingCancelled(booking: any) {
    this.emitToAll('booking-cancelled', booking);
  }

  // Room events
  emitRoomAssigned(booking: any) {
    this.emitToAll('room-assigned', booking);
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
