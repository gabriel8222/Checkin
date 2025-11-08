import { Module } from '@nestjs/common';
import { ConsumptionsController } from './controllers/consumptions.controller';
import { ConsumptionsService } from './services/consumptions.service';
import { PrismaService } from '@/database/prisma.service';

@Module({
  controllers: [ConsumptionsController],
  providers: [ConsumptionsService, PrismaService],
  exports: [ConsumptionsService],
})
export class ConsumptionsModule {}
