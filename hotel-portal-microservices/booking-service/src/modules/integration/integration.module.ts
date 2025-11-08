import { Module } from '@nestjs/common';
import { IntegrationController } from './integration.controller';
import { NFCCardService } from './nfc-card.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [IntegrationController],
  providers: [NFCCardService],
  exports: [NFCCardService],
})
export class IntegrationModule {}
