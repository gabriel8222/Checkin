import { Module } from '@nestjs/common';
import { HotelManagementWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [HotelManagementWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
