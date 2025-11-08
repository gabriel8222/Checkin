import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly kafkaService: KafkaService) {}

  // Consumption Events
  async publishConsumptionCreated(consumption: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.created.v1',
      'consumption.created.v1',
      {
        consumptionId: consumption.id,
        bookingId: consumption.bookingId,
        hotelId: consumption.hotelId,
        guestId: consumption.guestId,
        categoryId: consumption.categoryId,
        itemId: consumption.itemId,
        description: consumption.description,
        quantity: consumption.quantity,
        unitPrice: consumption.unitPrice,
        totalPrice: consumption.totalPrice,
        currency: consumption.currency,
        status: consumption.status,
        consumedAt: consumption.consumedAt,
        createdAt: consumption.createdAt,
      },
      traceId,
    );
  }

  async publishConsumptionUpdated(consumption: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.updated.v1',
      'consumption.updated.v1',
      {
        consumptionId: consumption.id,
        bookingId: consumption.bookingId,
        hotelId: consumption.hotelId,
        guestId: consumption.guestId,
        categoryId: consumption.categoryId,
        itemId: consumption.itemId,
        description: consumption.description,
        quantity: consumption.quantity,
        unitPrice: consumption.unitPrice,
        totalPrice: consumption.totalPrice,
        currency: consumption.currency,
        status: consumption.status,
        updatedAt: consumption.updatedAt,
      },
      traceId,
    );
  }

  async publishConsumptionCancelled(consumption: any, reason?: string, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.cancelled.v1',
      'consumption.cancelled.v1',
      {
        consumptionId: consumption.id,
        bookingId: consumption.bookingId,
        hotelId: consumption.hotelId,
        guestId: consumption.guestId,
        totalPrice: consumption.totalPrice,
        currency: consumption.currency,
        reason,
        cancelledAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishConsumptionConfirmed(consumption: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.confirmed.v1',
      'consumption.confirmed.v1',
      {
        consumptionId: consumption.id,
        bookingId: consumption.bookingId,
        hotelId: consumption.hotelId,
        guestId: consumption.guestId,
        totalPrice: consumption.totalPrice,
        currency: consumption.currency,
        confirmedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Category Events
  async publishCategoryCreated(category: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'category.created.v1',
      'category.created.v1',
      {
        categoryId: category.id,
        name: category.name,
        displayName: category.displayName,
        description: category.description,
        icon: category.icon,
        color: category.color,
        isActive: category.isActive,
        createdAt: category.createdAt,
      },
      traceId,
    );
  }

  async publishCategoryUpdated(category: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'category.updated.v1',
      'category.updated.v1',
      {
        categoryId: category.id,
        name: category.name,
        displayName: category.displayName,
        description: category.description,
        icon: category.icon,
        color: category.color,
        isActive: category.isActive,
        updatedAt: category.updatedAt,
      },
      traceId,
    );
  }

  // Item Events
  async publishItemCreated(item: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'item.created.v1',
      'item.created.v1',
      {
        itemId: item.id,
        categoryId: item.categoryId,
        name: item.name,
        description: item.description,
        unitPrice: item.unitPrice,
        currency: item.currency,
        unit: item.unit,
        isActive: item.isActive,
        createdAt: item.createdAt,
      },
      traceId,
    );
  }

  async publishItemUpdated(item: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'item.updated.v1',
      'item.updated.v1',
      {
        itemId: item.id,
        categoryId: item.categoryId,
        name: item.name,
        description: item.description,
        unitPrice: item.unitPrice,
        currency: item.currency,
        unit: item.unit,
        isActive: item.isActive,
        updatedAt: item.updatedAt,
      },
      traceId,
    );
  }

  // Booking Events (consumed from booking-service)
  async publishBookingCheckIn(booking: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'booking.checkin.v1',
      'booking.checkin.v1',
      {
        bookingId: booking.id,
        hotelId: booking.hotelId,
        guestId: booking.guestId,
        roomId: booking.roomId,
        checkInTime: new Date().toISOString(),
        status: booking.status,
      },
      traceId,
    );
  }

  async publishBookingCheckOut(booking: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'booking.checkout.v1',
      'booking.checkout.v1',
      {
        bookingId: booking.id,
        hotelId: booking.hotelId,
        guestId: booking.guestId,
        roomId: booking.roomId,
        checkOutTime: new Date().toISOString(),
        status: booking.status,
      },
      traceId,
    );
  }

  // Report Events
  async publishConsumptionReportGenerated(report: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.report.generated.v1',
      'consumption.report.generated.v1',
      {
        reportId: report.id,
        hotelId: report.hotelId,
        bookingId: report.bookingId,
        guestId: report.guestId,
        categoryId: report.categoryId,
        dateFrom: report.dateFrom,
        dateTo: report.dateTo,
        totalAmount: report.totalAmount,
        totalQuantity: report.totalQuantity,
        currency: report.currency,
        reportType: report.reportType,
        generatedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Template Events
  async publishTemplateCreated(template: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'consumption.template.created.v1',
      'consumption.template.created.v1',
      {
        templateId: template.id,
        name: template.name,
        description: template.description,
        categoryId: template.categoryId,
        itemId: template.itemId,
        quantity: template.quantity,
        unitPrice: template.unitPrice,
        isActive: template.isActive,
        isDefault: template.isDefault,
        createdAt: template.createdAt,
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
}
