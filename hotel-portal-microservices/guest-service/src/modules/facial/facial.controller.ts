/**
 * Facial Validation Controller
 * Endpoints para validação facial integrados com Python service
 */
import {
  Controller,
  Post,
  Body,
  Get,
  HttpStatus,
  HttpException,
  Logger,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { FacialValidationService } from '../../services/facial-validation.service';

// DTOs
class ValidateFacesDto {
  referenceImage: string;  // Base64 da foto de referência
  capturedImage: string;   // Base64 da foto capturada
  guestId?: string;
  bookingId?: string;
}

class DetectFaceDto {
  image: string;  // Base64
}

@ApiTags('facial-validation')
@Controller('api/v1/facial')
export class FacialController {
  private readonly logger = new Logger(FacialController.name);

  constructor(
    private readonly facialValidationService: FacialValidationService,
  ) {}

  @Post('validate')
  @ApiOperation({
    summary: 'Validate two facial images',
    description: 'Compares reference image with captured image using Python facial service',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Validation completed successfully',
  })
  async validateFaces(@Body() dto: ValidateFacesDto) {
    try {
      this.logger.log(
        `Validating faces - Guest: ${dto.guestId}, Booking: ${dto.bookingId}`
      );

      const result = await this.facialValidationService.validateFaces(dto);

      return {
        success: result.status !== 'error',
        data: result,
        message: result.message,
      };
    } catch (error) {
      this.logger.error(`Facial validation failed: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'FacialValidationFailed',
          message: error.message || 'Failed to validate faces',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('detect')
  @ApiOperation({
    summary: 'Detect face in image',
    description: 'Checks if there is a detectable face in the image',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Face detection completed',
  })
  async detectFace(@Body() dto: DetectFaceDto) {
    try {
      const hasFace = await this.facialValidationService.detectFace(dto.image);

      return {
        success: hasFace,
        data: {
          faceDetected: hasFace,
        },
        message: hasFace ? 'Face detected successfully' : 'No face detected',
      };
    } catch (error) {
      this.logger.error(`Face detection failed: ${error.message}`, error.stack);
      throw new HttpException(
        {
          success: false,
          error: 'FaceDetectionFailed',
          message: error.message || 'Failed to detect face',
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('health')
  @ApiOperation({
    summary: 'Check facial service health',
    description: 'Verifies if Python facial validation service is available',
  })
  async healthCheck() {
    try {
      const isHealthy = await this.facialValidationService.isHealthy();

      return {
        success: isHealthy,
        data: {
          service: 'Python Facial Validation Service',
          healthy: isHealthy,
          url: this.facialValidationService['serviceUrl'],
        },
        message: isHealthy ? 'Service is healthy' : 'Service is unavailable',
      };
    } catch (error) {
      return {
        success: false,
        data: {
          healthy: false,
        },
        message: 'Health check failed',
      };
    }
  }

  @Get('metrics')
  @ApiOperation({
    summary: 'Get facial service metrics',
    description: 'Retrieves metrics from Python facial validation service',
  })
  async getMetrics() {
    try {
      const metrics = await this.facialValidationService.getMetrics();

      return {
        success: true,
        data: metrics,
        message: 'Metrics retrieved successfully',
      };
    } catch (error) {
      return {
        success: false,
        data: null,
        message: 'Failed to retrieve metrics',
      };
    }
  }
}


