import { Injectable } from '@nestjs/common';
import { HotelManagementWebSocketGateway } from './websocket.gateway';

@Injectable()
export class WebSocketService {
  constructor(private readonly webSocketGateway: HotelManagementWebSocketGateway) {}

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

  // Hotel events
  emitHotelCreated(hotel: any) {
    this.emitToAll('hotel-created', hotel);
  }

  emitHotelUpdated(hotel: any) {
    this.emitToAll('hotel-updated', hotel);
  }

  emitHotelDeactivated(hotel: any) {
    this.emitToAll('hotel-deactivated', hotel);
  }

  // User events
  emitUserCreated(user: any) {
    this.emitToAll('user-created', user);
  }

  emitUserUpdated(user: any) {
    this.emitToAll('user-updated', user);
  }

  emitUserDeactivated(user: any) {
    this.emitToAll('user-deactivated', user);
  }

  emitUserLogin(user: any) {
    this.emitToAll('user-login', user);
  }

  // Room events
  emitRoomCreated(room: any) {
    this.emitToAll('room-created', room);
  }

  emitRoomUpdated(room: any) {
    this.emitToAll('room-updated', room);
  }

  emitRoomDeactivated(room: any) {
    this.emitToAll('room-deactivated', room);
  }

  // Role events
  emitRoleCreated(role: any) {
    this.emitToAll('role-created', role);
  }

  emitRoleUpdated(role: any) {
    this.emitToAll('role-updated', role);
  }

  // Permission events
  emitPermissionCreated(permission: any) {
    this.emitToAll('permission-created', permission);
  }

  // Hotel user assignment events
  emitHotelUserAssigned(hotelUser: any) {
    this.emitToAll('hotel-user-assigned', hotelUser);
  }

  emitHotelUserUnassigned(hotelUser: any) {
    this.emitToAll('hotel-user-unassigned', hotelUser);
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
