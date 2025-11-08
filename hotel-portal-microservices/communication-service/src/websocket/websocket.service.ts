import { Injectable } from '@nestjs/common';
import { CommunicationWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: CommunicationWebSocketGateway) {}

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

  // Ticket events
  emitTicketCreated(ticket: any) {
    this.emitToAll('ticket-created', ticket);
  }

  emitTicketUpdated(ticket: any) {
    this.emitToAll('ticket-updated', ticket);
  }

  emitTicketAssigned(ticket: any) {
    this.emitToAll('ticket-assigned', ticket);
  }

  emitTicketResolved(ticket: any) {
    this.emitToAll('ticket-resolved', ticket);
  }

  emitTicketClosed(ticket: any) {
    this.emitToAll('ticket-closed', ticket);
  }

  // Message events
  emitMessageSent(message: any) {
    this.emitToRoom(`ticket-${message.ticketId}`, 'message-sent', message);
  }

  emitMessageRead(message: any) {
    this.emitToRoom(`ticket-${message.ticketId}`, 'message-read', message);
  }

  // Notification events
  emitNotificationSent(notification: any) {
    this.emitToAll('notification-sent', notification);
  }

  emitNotificationFailed(notification: any) {
    this.emitToAll('notification-failed', notification);
  }

  // Channel events
  emitChannelMessage(channel: string, message: any) {
    this.emitToAll(`channel-${channel}-message`, message);
  }

  // WhatsApp events
  emitWhatsAppMessageReceived(whatsappMessage: any) {
    this.emitToAll('whatsapp-message-received', whatsappMessage);
  }

  emitWhatsAppMessageSent(whatsappMessage: any) {
    this.emitToAll('whatsapp-message-sent', whatsappMessage);
  }

  // Email events
  emitEmailSent(email: any) {
    this.emitToAll('email-sent', email);
  }

  emitEmailFailed(email: any) {
    this.emitToAll('email-failed', email);
  }

  // Template events
  emitTemplateCreated(template: any) {
    this.emitToAll('template-created', template);
  }

  emitTemplateUpdated(template: any) {
    this.emitToAll('template-updated', template);
  }

  // System events
  emitSystemAlert(alert: any) {
    this.emitToAll('system-alert', alert);
  }

  // Guest events
  emitGuestCheckIn(guest: any) {
    this.emitToAll('guest-checkin', guest);
  }

  emitGuestCheckOut(guest: any) {
    this.emitToAll('guest-checkout', guest);
  }

  // Dashboard updates
  emitDashboardUpdate(data: any) {
    this.emitToAll('dashboard-update', data);
  }

  // System notifications
  emitSystemNotification(notification: any) {
    this.emitToAll('system-notification', notification);
  }

  // Real-time ticket updates
  emitTicketStatusUpdate(ticketId: string, status: string) {
    this.emitToRoom(`ticket-${ticketId}`, 'ticket-status-update', { ticketId, status });
  }

  emitTicketPriorityUpdate(ticketId: string, priority: string) {
    this.emitToRoom(`ticket-${ticketId}`, 'ticket-priority-update', { ticketId, priority });
  }

  emitTicketAssignmentUpdate(ticketId: string, assignedTo: string) {
    this.emitToRoom(`ticket-${ticketId}`, 'ticket-assignment-update', { ticketId, assignedTo });
  }
}
