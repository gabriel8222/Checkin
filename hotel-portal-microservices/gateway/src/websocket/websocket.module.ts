import { Module } from '@nestjs/common';
import { HotelWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [HotelWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
