import { Injectable, Logger } from '@nestjs/common';
import { KafkaService } from './kafka.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(private readonly kafkaService: KafkaService) {}

  // Hotel Events
  async publishHotelCreated(hotel: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'hotel.created.v1',
      'hotel.created.v1',
      {
        hotelId: hotel.id,
        name: hotel.name,
        cnpj: hotel.cnpj,
        city: hotel.city,
        state: hotel.state,
        isActive: hotel.isActive,
        createdAt: hotel.createdAt,
      },
      traceId,
    );
  }

  async publishHotelUpdated(hotel: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'hotel.updated.v1',
      'hotel.updated.v1',
      {
        hotelId: hotel.id,
        name: hotel.name,
        cnpj: hotel.cnpj,
        city: hotel.city,
        state: hotel.state,
        isActive: hotel.isActive,
        updatedAt: hotel.updatedAt,
      },
      traceId,
    );
  }

  async publishHotelDeactivated(hotel: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'hotel.deactivated.v1',
      'hotel.deactivated.v1',
      {
        hotelId: hotel.id,
        name: hotel.name,
        cnpj: hotel.cnpj,
        deactivatedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // User Events
  async publishUserCreated(user: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'user.created.v1',
      'user.created.v1',
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
        isActive: user.isActive,
        createdAt: user.createdAt,
      },
      traceId,
    );
  }

  async publishUserUpdated(user: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'user.updated.v1',
      'user.updated.v1',
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        permissions: user.permissions,
        isActive: user.isActive,
        updatedAt: user.updatedAt,
      },
      traceId,
    );
  }

  async publishUserDeactivated(user: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'user.deactivated.v1',
      'user.deactivated.v1',
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        deactivatedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishUserLogin(user: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'user.login.v1',
      'user.login.v1',
      {
        userId: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        loginAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Room Events
  async publishRoomCreated(room: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'room.created.v1',
      'room.created.v1',
      {
        roomId: room.id,
        hotelId: room.hotelId,
        number: room.number,
        type: room.type,
        capacity: room.capacity,
        price: room.price,
        isActive: room.isActive,
        createdAt: room.createdAt,
      },
      traceId,
    );
  }

  async publishRoomUpdated(room: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'room.updated.v1',
      'room.updated.v1',
      {
        roomId: room.id,
        hotelId: room.hotelId,
        number: room.number,
        type: room.type,
        capacity: room.capacity,
        price: room.price,
        isActive: room.isActive,
        updatedAt: room.updatedAt,
      },
      traceId,
    );
  }

  async publishRoomDeactivated(room: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'room.deactivated.v1',
      'room.deactivated.v1',
      {
        roomId: room.id,
        hotelId: room.hotelId,
        number: room.number,
        deactivatedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  // Role Events
  async publishRoleCreated(role: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'role.created.v1',
      'role.created.v1',
      {
        roleId: role.id,
        name: role.name,
        displayName: role.displayName,
        permissions: role.permissions,
        isActive: role.isActive,
        createdAt: role.createdAt,
      },
      traceId,
    );
  }

  async publishRoleUpdated(role: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'role.updated.v1',
      'role.updated.v1',
      {
        roleId: role.id,
        name: role.name,
        displayName: role.displayName,
        permissions: role.permissions,
        isActive: role.isActive,
        updatedAt: role.updatedAt,
      },
      traceId,
    );
  }

  // Permission Events
  async publishPermissionCreated(permission: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'permission.created.v1',
      'permission.created.v1',
      {
        permissionId: permission.id,
        name: permission.name,
        displayName: permission.displayName,
        resource: permission.resource,
        action: permission.action,
        isActive: permission.isActive,
        createdAt: permission.createdAt,
      },
      traceId,
    );
  }

  // Hotel User Assignment Events
  async publishHotelUserAssigned(hotelUser: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'hotel.user.assigned.v1',
      'hotel.user.assigned.v1',
      {
        hotelUserId: hotelUser.id,
        hotelId: hotelUser.hotelId,
        userId: hotelUser.userId,
        role: hotelUser.role,
        permissions: hotelUser.permissions,
        assignedAt: new Date().toISOString(),
      },
      traceId,
    );
  }

  async publishHotelUserUnassigned(hotelUser: any, traceId?: string): Promise<void> {
    await this.kafkaService.publishEvent(
      'hotel.user.unassigned.v1',
      'hotel.user.unassigned.v1',
      {
        hotelUserId: hotelUser.id,
        hotelId: hotelUser.hotelId,
        userId: hotelUser.userId,
        unassignedAt: new Date().toISOString(),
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
