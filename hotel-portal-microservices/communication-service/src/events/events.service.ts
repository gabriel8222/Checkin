import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly kafkaService: KafkaService) {}

  // Ticket Events
  async publishTicketCreated(ticket: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'ticket.created.v1',
      'ticket.created.v1',
      {
        ticketId: ticket.id,
        hotelId: ticket.hotelId,
        guestId: ticket.guestId,
        bookingId: ticket.bookingId,
        subject: ticket.subject,
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
        createdAt: ticket.createdAt,
      },
      traceId,
    );
  }

  async publishTicketUpdated(ticket: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'ticket.updated.v1',
      'ticket.updated.v1',
      {
        ticketId: ticket.id,
        hotelId: ticket.hotelId,
        guestId: ticket.guestId,
        bookingId: ticket.bookingId,
        subject: ticket.subject,
        category: ticket.category,
        priority: ticket.priority,
        status: ticket.status,
        assignedTo: ticket.assignedTo,
        updatedAt: ticket.updatedAt,
      },
      traceId,
    );
  }

  async publishTicketAssigned(ticket: any, assignedTo: string, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'ticket.assigned.v1',
      'ticket.assigned.v1',
      {
        ticketId: ticket.id,
        hotelId: ticket.hotelId,
        guestId: ticket.guestId,
        bookingId: ticket.bookingId,
        assignedTo,
        assignedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishTicketResolved(ticket: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'ticket.resolved.v1',
      'ticket.resolved.v1',
      {
        ticketId: ticket.id,
        hotelId: ticket.hotelId,
        guestId: ticket.guestId,
        bookingId: ticket.bookingId,
        resolvedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishTicketClosed(ticket: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'ticket.closed.v1',
      'ticket.closed.v1',
      {
        ticketId: ticket.id,
        hotelId: ticket.hotelId,
        guestId: ticket.guestId,
        bookingId: ticket.bookingId,
        closedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Message Events
  async publishMessageSent(message: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'message.sent.v1',
      'message.sent.v1',
      {
        messageId: message.id,
        ticketId: message.ticketId,
        senderId: message.senderId,
        senderType: message.senderType,
        content: message.content,
        messageType: message.messageType,
        channel: message.channel,
        createdAt: message.createdAt,
      },
      traceId,
    );
  }

  async publishMessageRead(message: any, readBy: string, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'message.read.v1',
      'message.read.v1',
      {
        messageId: message.id,
        ticketId: message.ticketId,
        senderId: message.senderId,
        readBy,
        readAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Notification Events
  async publishNotificationSent(notification: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'notification.sent.v1',
      'notification.sent.v1',
      {
        notificationId: notification.id,
        ticketId: notification.ticketId,
        recipientId: notification.recipientId,
        type: notification.type,
        subject: notification.subject,
        status: notification.status,
        sentAt: notification.sentAt,
      },
      traceId,
    );
  }

  async publishNotificationFailed(notification: any, error: string, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'notification.failed.v1',
      'notification.failed.v1',
      {
        notificationId: notification.id,
        ticketId: notification.ticketId,
        recipientId: notification.recipientId,
        type: notification.type,
        error,
        failedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Channel Events
  async publishChannelMessage(channel: string, message: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'channel.message.v1',
      'channel.message.v1',
      {
        channel,
        messageId: message.id,
        ticketId: message.ticketId,
        senderId: message.senderId,
        content: message.content,
        messageType: message.messageType,
        sentAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // WhatsApp Events
  async publishWhatsAppMessageReceived(whatsappMessage: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'whatsapp.message.received.v1',
      'whatsapp.message.received.v1',
      {
        messageId: whatsappMessage.id,
        from: whatsappMessage.from,
        to: whatsappMessage.to,
        content: whatsappMessage.content,
        messageType: whatsappMessage.messageType,
        receivedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishWhatsAppMessageSent(whatsappMessage: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'whatsapp.message.sent.v1',
      'whatsapp.message.sent.v1',
      {
        messageId: whatsappMessage.id,
        from: whatsappMessage.from,
        to: whatsappMessage.to,
        content: whatsappMessage.content,
        messageType: whatsappMessage.messageType,
        sentAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Email Events
  async publishEmailSent(email: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'email.sent.v1',
      'email.sent.v1',
      {
        emailId: email.id,
        to: email.to,
        subject: email.subject,
        template: email.template,
        sentAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishEmailFailed(email: any, error: string, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'email.failed.v1',
      'email.failed.v1',
      {
        emailId: email.id,
        to: email.to,
        subject: email.subject,
        error,
        failedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Template Events
  async publishTemplateCreated(template: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'template.created.v1',
      'template.created.v1',
      {
        templateId: template.id,
        name: template.name,
        type: template.type,
        subject: template.subject,
        isActive: template.isActive,
        createdAt: template.createdAt,
      },
      traceId,
    );
  }

  async publishTemplateUpdated(template: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'template.updated.v1',
      'template.updated.v1',
      {
        templateId: template.id,
        name: template.name,
        type: template.type,
        subject: template.subject,
        isActive: template.isActive,
        updatedAt: template.updatedAt,
      },
      traceId,
    );
  }

  // System Events
  async publishSystemAlert(alert: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'system.alert.v1',
      'system.alert.v1',
      {
        alertId: alert.id || uuidv4(),
        type: alert.type,
        severity: alert.severity,
        message: alert.message,
        metadata: alert.metadata,
        createdAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Guest Events (consumed from guest-service)
  async publishGuestCheckIn(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.checkin.v1',
      'guest.checkin.v1',
      {
        guestId: guest.id,
        hotelId: guest.hotelId,
        bookingId: guest.bookingId,
        checkInTime: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishGuestCheckOut(guest: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'guest.checkout.v1',
      'guest.checkout.v1',
      {
        guestId: guest.id,
        hotelId: guest.hotelId,
        bookingId: guest.bookingId,
        checkOutTime: new Date().toISOString(),
      },
      traceId,
    );
  }
}
