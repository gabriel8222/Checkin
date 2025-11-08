import { Module } from '@nestjs/common';
import { FNRHController } from './controllers/fnrh.controller';
import { FNRHService } from './services/fnrh.service';
import { DatabaseModule } from '../../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [FNRHController],
  providers: [FNRHService],
  exports: [FNRHService],
})
export class FNRHModule {}



