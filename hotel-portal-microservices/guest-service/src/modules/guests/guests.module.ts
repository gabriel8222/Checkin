import { Module } from '@nestjs/common';
import { GuestsController } from './controllers/guests.controller';
import { GuestsService } from './services/guests.service';
import { PrismaService } from './prisma.service';

@Module({
  controllers: [GuestsController],
  providers: [GuestsService, PrismaService],
  exports: [GuestsService],
})
export class GuestsModule {}
