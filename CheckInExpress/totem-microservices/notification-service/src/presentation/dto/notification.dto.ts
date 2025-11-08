import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum, IsObject } from 'class-validator';

export enum NotificationType {
  SESSION_STARTED = 'SESSION_STARTED',
  SESSION_COMPLETED = 'SESSION_COMPLETED',
  SESSION_FAILED = 'SESSION_FAILED',
  QR_VALIDATED = 'QR_VALIDATED',
  FACIAL_VALIDATED = 'FACIAL_VALIDATED',
  CHECKIN_SUCCESS = 'CHECKIN_SUCCESS',
  CHECKOUT_SUCCESS = 'CHECKOUT_SUCCESS',
  ERROR_OCCURRED = 'ERROR_OCCURRED',
}

export enum NotificationStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export enum DeliveryStatus {
  PENDING = 'PENDING',
  DELIVERED = 'DELIVERED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export class SendNotificationDto {
  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_01',
  })
  @IsString()
  @IsNotEmpty()
  totemId: string;

  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({
    description: 'Notification type',
    enum: NotificationType,
    example: NotificationType.SESSION_COMPLETED,
  })
  @IsEnum(NotificationType)
  type: NotificationType;

  @ApiProperty({
    description: 'Notification message',
    example: 'Check-in completed successfully',
  })
  @IsString()
  @IsNotEmpty()
  message: string;

  @ApiProperty({
    description: 'Additional notification data',
    example: {
      guestName: 'João Silva',
      roomNumber: '101',
      checkInTime: '2024-01-15T10:00:00Z',
    },
    required: false,
  })
  @IsObject()
  @IsOptional()
  data?: any;

  @ApiProperty({
    description: 'Priority level',
    example: 'HIGH',
    required: false,
  })
  @IsString()
  @IsOptional()
  priority?: string;
}

export class NotificationResponseDto {
  @ApiProperty({
    description: 'Notification ID',
    example: 'NOTIF_ABC123DEF456',
  })
  notificationId: string;

  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_01',
  })
  totemId: string;

  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Notification type',
    enum: NotificationType,
    example: NotificationType.SESSION_COMPLETED,
  })
  type: NotificationType;

  @ApiProperty({
    description: 'Notification message',
    example: 'Check-in completed successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Additional notification data',
    example: {
      guestName: 'João Silva',
      roomNumber: '101',
    },
  })
  data: any;

  @ApiProperty({
    description: 'Notification status',
    enum: NotificationStatus,
    example: NotificationStatus.SENT,
  })
  status: NotificationStatus;

  @ApiProperty({
    description: 'Notification sent time',
    example: '2024-01-15T10:00:00Z',
  })
  sentAt: string;

  @ApiProperty({
    description: 'Delivery status by channel',
    example: {
      websocket: 'DELIVERED',
      email: 'PENDING',
      sms: 'PENDING',
    },
  })
  deliveryStatus: {
    websocket: DeliveryStatus;
    email: DeliveryStatus;
    sms: DeliveryStatus;
  };

  @ApiProperty({
    description: 'Notification recipients',
    example: {
      totem: 'TOTEM_01',
      user: 'USER_123',
    },
  })
  recipients: {
    totem: string;
    user: string;
  };
}

export class NotificationStatsDto {
  @ApiProperty({
    description: 'Total notifications',
    example: 500,
  })
  totalNotifications: number;

  @ApiProperty({
    description: 'Sent notifications',
    example: 485,
  })
  sentNotifications: number;

  @ApiProperty({
    description: 'Failed notifications',
    example: 15,
  })
  failedNotifications: number;

  @ApiProperty({
    description: 'Average delivery time in milliseconds',
    example: 1200,
  })
  averageDeliveryTime: number;

  @ApiProperty({
    description: 'Active WebSocket connections',
    example: 12,
  })
  activeConnections: number;

  @ApiProperty({
    description: 'Last notification time',
    example: '2024-01-15T10:00:00Z',
  })
  lastNotificationAt: string;

  @ApiProperty({
    description: 'Delivery channels statistics',
    example: {
      websocket: 450,
      email: 300,
      sms: 200,
    },
  })
  deliveryChannels: {
    websocket: number;
    email: number;
    sms: number;
  };
}

export class WebSocketConnectionDto {
  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_01',
  })
  totemId: string;

  @ApiProperty({
    description: 'Connection status',
    example: true,
  })
  isConnected: boolean;

  @ApiProperty({
    description: 'Connection ID',
    example: 'WS_ABC123DEF456',
  })
  connectionId: string;

  @ApiProperty({
    description: 'Connection time',
    example: '2024-01-15T10:00:00Z',
  })
  connectedAt: string;

  @ApiProperty({
    description: 'Last ping time',
    example: '2024-01-15T10:05:00Z',
  })
  lastPingAt: string;

  @ApiProperty({
    description: 'Connection status',
    example: 'ACTIVE',
  })
  connectionStatus: string;

  @ApiProperty({
    description: 'Connection metadata',
    example: {
      userAgent: 'TotemApp/1.0.0',
      ipAddress: '192.168.1.100',
      location: 'Lobby',
    },
  })
  metadata: any;
}
