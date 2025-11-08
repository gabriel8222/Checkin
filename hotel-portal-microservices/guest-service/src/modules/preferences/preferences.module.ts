import { Module } from '@nestjs/common';
import { PreferencesController } from './controllers/preferences.controller';
import { PreferencesService } from './services/preferences.service';
import { PrismaService } from './prisma.service';

@Module({
  controllers: [PreferencesController],
  providers: [PreferencesService, PrismaService],
  exports: [PreferencesService],
})
export class PreferencesModule {}
