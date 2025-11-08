import { Module } from '@nestjs/common';
import { BookingWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [BookingWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
