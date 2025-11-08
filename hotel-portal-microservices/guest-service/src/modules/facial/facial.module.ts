/**
 * Facial Validation Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { FacialController } from './facial.controller';
import { FacialValidationService } from '../../services/facial-validation.service';

@Module({
  imports: [ConfigModule],
  controllers: [FacialController],
  providers: [FacialValidationService],
  exports: [FacialValidationService],
})
export class FacialModule {}


