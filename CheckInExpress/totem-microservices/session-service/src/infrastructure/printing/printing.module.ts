/**
 * Printing Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrintingService } from './printing.service';

@Module({
  imports: [ConfigModule],
  providers: [PrintingService],
  exports: [PrintingService],
})
export class PrintingModule {}


