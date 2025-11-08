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
})
export class CommunicationWebSocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private logger: Logger = new Logger('CommunicationWebSocketGateway');

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    
    // Add client to a specific room if needed
    client.join('communication-service');
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  handleJoinRoom(@MessageBody() data: { room: string }, @ConnectedSocket() client: Socket) {
    client.join(data.room);
    this.logger.log(`Client ${client.id} joined room: ${data.room}`);
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(@MessageBody() data: { room: string }, @ConnectedSocket() client: Socket) {
    client.leave(data.room);
    this.logger.log(`Client ${client.id} left room: ${data.room}`);
  }

  @SubscribeMessage('join-ticket')
  handleJoinTicket(@MessageBody() data: { ticketId: string }, @ConnectedSocket() client: Socket) {
    client.join(`ticket-${data.ticketId}`);
    this.logger.log(`Client ${client.id} joined ticket room: ${data.ticketId}`);
  }

  @SubscribeMessage('leave-ticket')
  handleLeaveTicket(@MessageBody() data: { ticketId: string }, @ConnectedSocket() client: Socket) {
    client.leave(`ticket-${data.ticketId}`);
    this.logger.log(`Client ${client.id} left ticket room: ${data.ticketId}`);
  }

  @SubscribeMessage('ping')
  handlePing(@ConnectedSocket() client: Socket) {
    client.emit('pong', { timestamp: new Date().toISOString() });
  }
}
