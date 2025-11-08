import { Module } from '@nestjs/common';
import { CommunicationWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [CommunicationWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
