import { Module } from '@nestjs/common';
import { GuestWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [GuestWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
