import { Module } from '@nestjs/common';
import { ConsumptionWebSocketGateway } from './websocket.gateway';
import { WebSocketService } from './websocket.service';

@Module({
  providers: [ConsumptionWebSocketGateway, WebSocketService],
  exports: [WebSocketService],
})
export class WebSocketModule {}
