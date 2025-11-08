import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Logger, UseGuards } from '@nestjs/common';
import { Server, Socket } from 'socket.io';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationService } from '../../domain/services/notification.service';
import { TotemConnectionService } from './totem-connection.service';

export interface TotemConnection {
  socketId: string;
  totemId: string;
  connectedAt: Date;
  lastActivity: Date;
  isActive: boolean;
}

export interface WebSocketMessage {
  type: string;
  data: any;
  timestamp: string;
}

@WebSocketGateway({
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
    credentials: true,
  },
  namespace: '/totem',
})
export class TotemWebSocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(TotemWebSocketGateway.name);
  private readonly connections = new Map<string, TotemConnection>();

  constructor(
    private readonly notificationService: NotificationService,
    private readonly totemConnectionService: TotemConnectionService,
  ) {}

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const totemId = client.handshake.query.totemId as string;
      
      if (!totemId) {
        this.logger.warn(`Connection rejected: No totemId provided`);
        client.disconnect();
        return;
      }

      // Register connection
      const connection: TotemConnection = {
        socketId: client.id,
        totemId,
        connectedAt: new Date(),
        lastActivity: new Date(),
        isActive: true,
      };

      this.connections.set(client.id, connection);
      await this.totemConnectionService.registerConnection(connection);

      this.logger.log(`Totem connected: ${totemId} (${client.id})`);

      // Send welcome message
      client.emit('totem:registered', {
        type: 'totem:registered',
        data: {
          totemId,
          socketId: client.id,
          connectedAt: connection.connectedAt,
        },
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(`Connection error: ${error.message}`, error.stack);
      client.disconnect();
    }
  }

  async handleDisconnect(client: Socket) {
    try {
      const connection = this.connections.get(client.id);
      
      if (connection) {
        await this.totemConnectionService.unregisterConnection(client.id);
        this.connections.delete(client.id);
        
        this.logger.log(`Totem disconnected: ${connection.totemId} (${client.id})`);
      }
    } catch (error) {
      this.logger.error(`Disconnection error: ${error.message}`, error.stack);
    }
  }

  @SubscribeMessage('totem:ping')
  async handlePing(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: any,
  ) {
    const connection = this.connections.get(client.id);
    if (connection) {
      connection.lastActivity = new Date();
    }

    client.emit('totem:pong', {
      type: 'totem:pong',
      data: { timestamp: new Date().toISOString() },
      timestamp: new Date().toISOString(),
    });
  }

  @SubscribeMessage('session:start')
  async handleSessionStart(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { operationType: string; sessionTimeoutMinutes?: number },
  ) {
    try {
      const connection = this.connections.get(client.id);
      if (!connection) {
        client.emit('error', {
          type: 'error',
          data: { message: 'Connection not found' },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      this.logger.log(`Session start requested: ${connection.totemId}`);

      // Forward to notification service
      const result = await this.notificationService.handleSessionStart(
        connection.totemId,
        data.operationType,
        data.sessionTimeoutMinutes,
      );

      client.emit('session:created', {
        type: 'session:created',
        data: result,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(`Session start error: ${error.message}`, error.stack);
      client.emit('error', {
        type: 'error',
        data: { message: error.message },
        timestamp: new Date().toISOString(),
      });
    }
  }

  @SubscribeMessage('qr:scan')
  async handleQRScan(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { qrData: string; sessionId: string },
  ) {
    try {
      const connection = this.connections.get(client.id);
      if (!connection) {
        client.emit('error', {
          type: 'error',
          data: { message: 'Connection not found' },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      this.logger.log(`QR scan requested: ${connection.totemId}`);

      // Forward to notification service
      const result = await this.notificationService.handleQRScan(
        connection.totemId,
        data.sessionId,
        data.qrData,
      );

      client.emit('qr:validated', {
        type: 'qr:validated',
        data: result,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(`QR scan error: ${error.message}`, error.stack);
      client.emit('error', {
        type: 'error',
        data: { message: error.message },
        timestamp: new Date().toISOString(),
      });
    }
  }

  @SubscribeMessage('facial:scan')
  async handleFacialScan(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { imageData: string; sessionId: string },
  ) {
    try {
      const connection = this.connections.get(client.id);
      if (!connection) {
        client.emit('error', {
          type: 'error',
          data: { message: 'Connection not found' },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      this.logger.log(`Facial scan requested: ${connection.totemId}`);

      // Forward to notification service
      const result = await this.notificationService.handleFacialScan(
        connection.totemId,
        data.sessionId,
        data.imageData,
      );

      client.emit('facial:validated', {
        type: 'facial:validated',
        data: result,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(`Facial scan error: ${error.message}`, error.stack);
      client.emit('error', {
        type: 'error',
        data: { message: error.message },
        timestamp: new Date().toISOString(),
      });
    }
  }

  @SubscribeMessage('session:complete')
  async handleSessionComplete(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { sessionId: string },
  ) {
    try {
      const connection = this.connections.get(client.id);
      if (!connection) {
        client.emit('error', {
          type: 'error',
          data: { message: 'Connection not found' },
          timestamp: new Date().toISOString(),
        });
        return;
      }

      this.logger.log(`Session complete requested: ${connection.totemId}`);

      // Forward to notification service
      const result = await this.notificationService.handleSessionComplete(
        connection.totemId,
        data.sessionId,
      );

      client.emit('session:completed', {
        type: 'session:completed',
        data: result,
        timestamp: new Date().toISOString(),
      });

    } catch (error) {
      this.logger.error(`Session complete error: ${error.message}`, error.stack);
      client.emit('error', {
        type: 'error',
        data: { message: error.message },
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Send notification to specific totem
   */
  async sendToTotem(totemId: string, message: WebSocketMessage): Promise<boolean> {
    try {
      const connection = this.totemConnectionService.getConnectionByTotemId(totemId);
      if (!connection) {
        this.logger.warn(`Totem not connected: ${totemId}`);
        return false;
      }

      const socket = this.server.sockets.sockets.get(connection.socketId);
      if (!socket) {
        this.logger.warn(`Socket not found: ${connection.socketId}`);
        return false;
      }

      socket.emit(message.type, message);
      this.logger.log(`Message sent to totem ${totemId}: ${message.type}`);
      return true;
    } catch (error) {
      this.logger.error(`Failed to send message to totem ${totemId}:`, error);
      return false;
    }
  }

  /**
   * Send notification to all connected totems
   */
  async broadcast(message: WebSocketMessage): Promise<number> {
    try {
      this.server.emit(message.type, message);
      const count = this.connections.size;
      this.logger.log(`Broadcast message sent to ${count} totems: ${message.type}`);
      return count;
    } catch (error) {
      this.logger.error('Failed to broadcast message:', error);
      return 0;
    }
  }

  /**
   * Get connection statistics
   */
  getConnectionStats() {
    return {
      totalConnections: this.connections.size,
      connections: Array.from(this.connections.values()).map(conn => ({
        totemId: conn.totemId,
        connectedAt: conn.connectedAt,
        lastActivity: conn.lastActivity,
        isActive: conn.isActive,
      })),
    };
  }
}
