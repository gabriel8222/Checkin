import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3001',
    credentials: true,
  },
  pingInterval: 10000, // Send ping every 10 seconds
  pingTimeout: 5000,   // Wait 5 seconds for pong response
})
export class HotelWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('WebSocketGateway');
  private connectedClients = new Map<string, { socket: Socket; hotelId?: string; lastActivity: Date }>();

  handleConnection(client: Socket) {
    this.logger.log(`✅ Client connected: ${client.id}`);
    this.logger.log(`   Transport: ${client.conn.transport.name}`);
    this.logger.log(`   IP: ${client.handshake.address}`);
    
    // Track connected client
    this.connectedClients.set(client.id, {
      socket: client,
      lastActivity: new Date(),
    });
    
    // Add client to a specific room if needed
    client.join('hotel-portal');
    
    // Enviar alguns eventos mock para demonstração
    setTimeout(() => {
      if (this.connectedClients.has(client.id)) {
        this.sendMockEvents(client);
      }
    }, 2000);
    
    // Send periodic heartbeat to keep connection alive
    const heartbeatInterval = setInterval(() => {
      if (this.connectedClients.has(client.id) && client.connected) {
        client.emit('heartbeat', { timestamp: new Date().toISOString() });
      } else {
        clearInterval(heartbeatInterval);
      }
    }, 30000); // Every 30 seconds
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`❌ Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('authenticate')
  handleAuthenticate(@MessageBody() data: { hotelId: string; token: string }, @ConnectedSocket() client: Socket) {
    this.logger.log(`🔐 Client ${client.id} authenticated for hotel: ${data.hotelId}`);
    client.join(`hotel-${data.hotelId}`);
  }

  @SubscribeMessage('join-hotel-room')
  handleJoinHotelRoom(@MessageBody() data: { hotelId: string; room: string }, @ConnectedSocket() client: Socket) {
    const roomName = `hotel-${data.hotelId}-${data.room}`;
    client.join(roomName);
    this.logger.log(`🏨 Client ${client.id} joined hotel room: ${roomName}`);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@MessageBody() data: { room: string }, @ConnectedSocket() client: Socket) {
    client.join(data.room);
    this.logger.log(`📍 Client ${client.id} joined room: ${data.room}`);
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(@MessageBody() data: { room: string }, @ConnectedSocket() client: Socket) {
    client.leave(data.room);
    this.logger.log(`🚪 Client ${client.id} left room: ${data.room}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    client.emit('pong', { timestamp: new Date().toISOString() });
  }

  // Método para enviar eventos em tempo real (pode ser chamado por serviços)
  emitEventToHotel(hotelId: string, event: any) {
    this.server.to(`hotel-${hotelId}`).emit('real-time-event', event);
    this.logger.log(`📡 Event emitted to hotel ${hotelId}: ${event.type}`);
  }

  // Método para enviar atualizações do dashboard
  emitDashboardUpdate(hotelId: string, update: any) {
    this.server.to(`hotel-${hotelId}`).emit('dashboard-updated', update);
    this.logger.log(`📊 Dashboard update emitted to hotel ${hotelId}`);
  }

  // Enviar eventos mock para demonstração
  private sendMockEvents(client: Socket) {
    const mockEvents = [
      {
        id: `event-${Date.now()}-1`,
        type: 'checkin',
        title: 'Check-in realizado',
        message: 'Hóspede João Silva fez check-in no quarto 205',
        timestamp: new Date(),
        priority: 'medium',
      },
      {
        id: `event-${Date.now()}-2`,
        type: 'reserva',
        title: 'Nova reserva',
        message: 'Reserva #1234 confirmada para 15/02/2025',
        timestamp: new Date(),
        priority: 'low',
      },
      {
        id: `event-${Date.now()}-3`,
        type: 'pagamento',
        title: 'Pagamento recebido',
        message: 'Pagamento de R$ 450,00 confirmado',
        timestamp: new Date(),
        priority: 'high',
      },
    ];

    // Enviar eventos recentes ao conectar
    client.emit('recent-events', mockEvents);
    this.logger.log(`📋 Sent ${mockEvents.length} recent events to client ${client.id}`);
  }
}
