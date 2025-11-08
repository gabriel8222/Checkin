import { Injectable } from '@nestjs/common';
import { ConsumptionWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: ConsumptionWebSocketGateway) {}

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

  // Consumption events
  emitConsumptionCreated(consumption: any) {
    this.emitToAll('consumption-created', consumption);
  }

  emitConsumptionUpdated(consumption: any) {
    this.emitToAll('consumption-updated', consumption);
  }

  emitConsumptionCancelled(consumption: any) {
    this.emitToAll('consumption-cancelled', consumption);
  }

  emitConsumptionConfirmed(consumption: any) {
    this.emitToAll('consumption-confirmed', consumption);
  }

  // Category events
  emitCategoryCreated(category: any) {
    this.emitToAll('category-created', category);
  }

  emitCategoryUpdated(category: any) {
    this.emitToAll('category-updated', category);
  }

  // Item events
  emitItemCreated(item: any) {
    this.emitToAll('item-created', item);
  }

  emitItemUpdated(item: any) {
    this.emitToAll('item-updated', item);
  }

  // Booking events
  emitBookingCheckIn(booking: any) {
    this.emitToAll('booking-checkin', booking);
  }

  emitBookingCheckOut(booking: any) {
    this.emitToAll('booking-checkout', booking);
  }

  // Report events
  emitConsumptionReportGenerated(report: any) {
    this.emitToAll('consumption-report-generated', report);
  }

  // Template events
  emitTemplateCreated(template: any) {
    this.emitToAll('template-created', template);
  }

  // System events
  emitSystemAlert(alert: any) {
    this.emitToAll('system-alert', alert);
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
