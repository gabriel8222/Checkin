/**
 * Facial Domain Module
 */
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

// Services
import { FacialRecognitionService } from './services/facial-recognition.service';

// Infrastructure dependencies
import { AzureFaceModule } from '../infrastructure/azure-face/azure-face.module';
import { PythonFacialModule } from '../infrastructure/python-facial/python-facial.module';
import { MobileAppIntegrationModule } from '../infrastructure/external/mobile-app-integration.module';

@Module({
  imports: [
    ConfigModule,
    AzureFaceModule,
    PythonFacialModule,
    MobileAppIntegrationModule,
  ],
  providers: [FacialRecognitionService],
  exports: [FacialRecognitionService],
})
export class FacialModule {}


