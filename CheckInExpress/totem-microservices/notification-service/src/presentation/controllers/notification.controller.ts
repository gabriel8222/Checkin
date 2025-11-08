import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpException,
  Logger,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

// DTOs
import {
  SendNotificationDto,
  NotificationResponseDto,
  NotificationStatsDto,
  WebSocketConnectionDto,
} from '../dto/notification.dto';
import { ApiResponseDto } from '../dto/common.dto';

// Auth
import { JwtAuthGuard } from '@nestjs/passport';
import { JwtPayload } from '../../infrastructure/auth/jwt-auth.service';

@ApiTags('notifications')
@Controller('api/v1/notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class NotificationController {
  private readonly logger = new Logger(NotificationController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('send')
  @Throttle({ default: { limit: 50, ttl: 60000 } })
  @ApiOperation({
    summary: 'Send notification',
    description: 'Sends a notification to a specific totem or user',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Notification sent successfully',
    type: ApiResponseDto<NotificationResponseDto>,
  })
  async sendNotification(
    @Body() sendNotificationDto: SendNotificationDto,
    @JwtPayload() user: JwtPayload,
  ): Promise<ApiResponseDto<NotificationResponseDto>> {
    try {
      this.logger.log(`Sending notification to totem: ${sendNotificationDto.totemId}`);

      // Simulate notification sending logic
      const notificationResult = {
        notificationId: `NOTIF_${Date.now()}`,
        totemId: sendNotificationDto.totemId,
        sessionId: sendNotificationDto.sessionId,
        type: sendNotificationDto.type,
        message: sendNotificationDto.message,
        data: sendNotificationDto.data,
        status: 'SENT',
        sentAt: new Date().toISOString(),
        deliveryStatus: {
          websocket: 'DELIVERED',
          email: 'PENDING',
          sms: 'PENDING',
        },
        recipients: {
          totem: sendNotificationDto.totemId,
          user: user.userId,
        },
      };

      return ApiResponseDto.success('Notification sent successfully', notificationResult);
    } catch (error) {
      this.logger.error(`Failed to send notification: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to send notification',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':notificationId')
  @ApiOperation({
    summary: 'Get notification details',
    description: 'Retrieves detailed information about a specific notification',
  })
  @ApiParam({
    name: 'notificationId',
    description: 'Notification ID',
    example: 'NOTIF_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Notification found',
    type: ApiResponseDto<NotificationResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Notification not found',
  })
  async getNotification(
    @Param('notificationId') notificationId: string,
  ): Promise<ApiResponseDto<NotificationResponseDto>> {
    try {
      // Simulate getting notification details
      const notificationData = {
        notificationId,
        totemId: 'TOTEM_01',
        sessionId: 'SESSION_123',
        type: 'SESSION_COMPLETED',
        message: 'Check-in completed successfully',
        data: {
          sessionId: 'SESSION_123',
          guestName: 'João Silva',
          roomNumber: '101',
        },
        status: 'SENT',
        sentAt: new Date().toISOString(),
        deliveryStatus: {
          websocket: 'DELIVERED',
          email: 'DELIVERED',
          sms: 'PENDING',
        },
        recipients: {
          totem: 'TOTEM_01',
          user: 'USER_123',
        },
      };

      return ApiResponseDto.success('Notification found', notificationData);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Notification not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to get notification: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get notification',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('session/:sessionId')
  @ApiOperation({
    summary: 'Get session notifications',
    description: 'Retrieves all notifications for a specific session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session notifications found',
    type: ApiResponseDto<NotificationResponseDto[]>,
  })
  async getSessionNotifications(
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto<NotificationResponseDto[]>> {
    try {
      // Simulate getting session notifications
      const notifications = [
        {
          notificationId: `NOTIF_${Date.now()}`,
          totemId: 'TOTEM_01',
          sessionId,
          type: 'SESSION_STARTED',
          message: 'Session started successfully',
          data: {
            sessionId,
            operationType: 'CHECKIN',
          },
          status: 'SENT',
          sentAt: new Date().toISOString(),
          deliveryStatus: {
            websocket: 'DELIVERED',
            email: 'PENDING',
            sms: 'PENDING',
          },
          recipients: {
            totem: 'TOTEM_01',
            user: 'USER_123',
          },
        },
        {
          notificationId: `NOTIF_${Date.now() + 1}`,
          totemId: 'TOTEM_01',
          sessionId,
          type: 'SESSION_COMPLETED',
          message: 'Check-in completed successfully',
          data: {
            sessionId,
            guestName: 'João Silva',
            roomNumber: '101',
          },
          status: 'SENT',
          sentAt: new Date().toISOString(),
          deliveryStatus: {
            websocket: 'DELIVERED',
            email: 'DELIVERED',
            sms: 'PENDING',
          },
          recipients: {
            totem: 'TOTEM_01',
            user: 'USER_123',
          },
        },
      ];

      return ApiResponseDto.success('Session notifications found', notifications);
    } catch (error) {
      this.logger.error(`Failed to get session notifications: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get session notifications',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('totem/:totemId/connections')
  @ApiOperation({
    summary: 'Get totem WebSocket connections',
    description: 'Retrieves WebSocket connection information for a specific totem',
  })
  @ApiParam({
    name: 'totemId',
    description: 'Totem ID',
    example: 'TOTEM_01',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Totem connections found',
    type: ApiResponseDto<WebSocketConnectionDto>,
  })
  async getTotemConnections(
    @Param('totemId') totemId: string,
  ): Promise<ApiResponseDto<WebSocketConnectionDto>> {
    try {
      // Simulate getting totem connections
      const connectionData = {
        totemId,
        isConnected: true,
        connectionId: `WS_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        connectedAt: new Date().toISOString(),
        lastPingAt: new Date().toISOString(),
        connectionStatus: 'ACTIVE',
        metadata: {
          userAgent: 'TotemApp/1.0.0',
          ipAddress: '192.168.1.100',
          location: 'Lobby',
        },
      };

      return ApiResponseDto.success('Totem connections found', connectionData);
    } catch (error) {
      this.logger.error(`Failed to get totem connections: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get totem connections',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get notification statistics',
    description: 'Retrieves statistics about notification operations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Notification statistics',
    type: ApiResponseDto<NotificationStatsDto>,
  })
  async getNotificationStats(): Promise<ApiResponseDto<NotificationStatsDto>> {
    try {
      // Simulate getting notification statistics
      const stats = {
        totalNotifications: 500,
        sentNotifications: 485,
        failedNotifications: 15,
        averageDeliveryTime: 1200, // milliseconds
        activeConnections: 12,
        lastNotificationAt: new Date().toISOString(),
        deliveryChannels: {
          websocket: 450,
          email: 300,
          sms: 200,
        },
      };

      return ApiResponseDto.success('Notification statistics', stats);
    } catch (error) {
      this.logger.error(`Failed to get notification stats: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get notification statistics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
