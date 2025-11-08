import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  HttpException,
  Logger,
  UseGuards,
  UseInterceptors,
  UploadedFile,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
  ApiConsumes,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

// DTOs
import {
  ValidateFacialDto,
  ProcessImageDto,
  FacialValidationResponseDto,
  FacialTemplateDto,
  FacialStatsDto,
} from '../dto/facial.dto';
import { ApiResponseDto } from '../dto/common.dto';

// Auth
import { ApiKeyGuard } from '../../infrastructure/auth/api-key.guard';
import { HotelId, TotemId } from '../../infrastructure/auth/auth.decorator';

// Services
import { FacialRecognitionService } from '../../domain/services/facial-recognition.service';

@ApiTags('facial')
@Controller('api/v1/facial')
@UseGuards(ApiKeyGuard)
export class FacialController {
  private readonly logger = new Logger(FacialController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
    private readonly facialRecognitionService: FacialRecognitionService,
  ) {}

  @Post('validate')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Validate facial recognition',
    description: 'Validates facial recognition for check-in or check-out operations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Facial validation completed successfully',
    type: ApiResponseDto<FacialValidationResponseDto>,
  })
  async validateFacial(
    @HotelId() hotelId: string,
    @TotemId() totemId: string,
    @Body() validateFacialDto: ValidateFacialDto,
  ): Promise<ApiResponseDto<FacialValidationResponseDto>> {
    const startTime = Date.now();
    
    try {
      this.logger.log(
        `Validating facial recognition - Hotel: ${hotelId}, ` +
        `Session: ${validateFacialDto.sessionId}, ` +
        `Reservation: ${validateFacialDto.reservationCode}`
      );

      // Validação facial real usando Python Service
      const comparisonResult = await this.facialRecognitionService.validateFacialWithMobileApp(
        hotelId,
        validateFacialDto.sessionId,
        validateFacialDto.reservationCode,
        validateFacialDto.imageData,
      );

      const processingTime = Date.now() - startTime;

      // Montar resposta
      const validationResult = {
        validationId: `FACIAL_${Date.now()}`,
        hotelId,
        sessionId: validateFacialDto.sessionId,
        faceId: comparisonResult.faceId || `FACE_${Date.now()}`,
        confidenceScore: comparisonResult.confidence,
        validated: comparisonResult.isMatch,
        validatedAt: new Date().toISOString(),
        data: {
          imageData: validateFacialDto.imageData,
          templateId: null,
        },
        result: {
          isMatch: comparisonResult.isMatch,
          confidence: comparisonResult.confidence,
          similarityScore: comparisonResult.similarityScore || comparisonResult.confidence,
          guestName: null, // Será preenchido posteriormente com dados reais do guest
          roomNumber: null, // Será preenchido posteriormente com dados da reserva
        },
        metadata: comparisonResult.metadata,
        startedAt: new Date(Date.now() - processingTime).toISOString(),
        completedAt: new Date().toISOString(),
      };

      this.logger.log(
        `Facial validation completed - Match: ${comparisonResult.isMatch}, ` +
        `Confidence: ${comparisonResult.confidence}, ` +
        `Time: ${processingTime}ms`
      );

      return ApiResponseDto.success(
        `Facial validation completed - ${comparisonResult.isMatch ? 'Match' : 'No match'}`,
        validationResult
      );
      
    } catch (error) {
      const processingTime = Date.now() - startTime;
      this.logger.error(
        `Failed to validate facial recognition after ${processingTime}ms: ${error.message}`,
        error.stack
      );
      
      throw new HttpException(
        {
          error: 'FacialValidationFailed',
          message: error.message || 'Failed to validate facial recognition',
          processingTime,
        },
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('process')
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UseInterceptors(FileInterceptor('image'))
  @ApiOperation({
    summary: 'Process facial image',
    description: 'Processes a facial image and extracts facial features',
  })
  @ApiConsumes('multipart/form-data')
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Image processed successfully',
    type: ApiResponseDto<FacialTemplateDto>,
  })
  async processImage(
    @HotelId() hotelId: string,
    @TotemId() totemId: string,
    @Body() processImageDto: ProcessImageDto,
    @UploadedFile() image: Express.Multer.File,
  ): Promise<ApiResponseDto<FacialTemplateDto>> {
    try {
      this.logger.log(`Processing facial image for hotel: ${hotelId}, session: ${processImageDto.sessionId}`);

      // Simulate image processing logic
      const templateResult = {
        templateId: `TEMPLATE_${Date.now()}`,
        hotelId,
        sessionId: processImageDto.sessionId,
        faceId: `FACE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        confidenceScore: 0.92,
        features: {
          landmarks: [
            { x: 100, y: 150 },
            { x: 200, y: 160 },
            { x: 150, y: 200 },
          ],
          encoding: 'base64_encoded_facial_features...',
        },
        metadata: {
          imageSize: '1920x1080',
          faceCount: 1,
          quality: 'high',
          processingTime: 1500,
        },
        createdAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Image processed successfully', templateResult);
    } catch (error) {
      this.logger.error(`Failed to process image: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to process image',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('templates/:templateId')
  @ApiOperation({
    summary: 'Get facial template',
    description: 'Retrieves a specific facial template by ID',
  })
  @ApiParam({
    name: 'templateId',
    description: 'Template ID',
    example: 'TEMPLATE_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Template found',
    type: ApiResponseDto<FacialTemplateDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Template not found',
  })
  async getTemplate(
    @HotelId() hotelId: string,
    @Param('templateId') templateId: string,
  ): Promise<ApiResponseDto<FacialTemplateDto>> {
    try {
      // Simulate getting template details (filtrado por hotel)
      const templateData = {
        templateId,
        hotelId,
        sessionId: 'SESSION_123',
        faceId: 'FACE_123',
        confidenceScore: 0.92,
        features: {
          landmarks: [
            { x: 100, y: 150 },
            { x: 200, y: 160 },
            { x: 150, y: 200 },
          ],
          encoding: 'base64_encoded_facial_features...',
        },
        metadata: {
          imageSize: '1920x1080',
          faceCount: 1,
          quality: 'high',
          processingTime: 1500,
        },
        createdAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Template found', templateData);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Template not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to get template: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get template',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('session/:sessionId/validations')
  @ApiOperation({
    summary: 'Get session facial validations',
    description: 'Retrieves all facial validations for a specific session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session facial validations found',
    type: ApiResponseDto<FacialValidationResponseDto[]>,
  })
  async getSessionFacialValidations(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto<FacialValidationResponseDto[]>> {
    try {
      // Simulate getting session facial validations (filtrado por hotel)
      const validations = [
        {
          validationId: `FACIAL_${Date.now()}`,
          hotelId,
          sessionId,
          faceId: `FACE_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
          confidenceScore: 0.95,
          validated: true,
          validatedAt: new Date().toISOString(),
          data: {
            imageData: 'base64...',
            templateId: 'TEMPLATE_123',
          },
          result: {
            isMatch: true,
            confidence: 0.95,
            guestName: 'João Silva',
            roomNumber: '101',
            similarityScore: 0.95,
          },
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        },
      ];

      return ApiResponseDto.success('Session facial validations found', validations);
    } catch (error) {
      this.logger.error(`Failed to get session facial validations: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get session facial validations',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('stats')
  @ApiOperation({
    summary: 'Get facial recognition statistics',
    description: 'Retrieves statistics about facial recognition operations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Facial recognition statistics',
    type: ApiResponseDto<FacialStatsDto>,
  })
  async getFacialStats(
    @HotelId() hotelId: string,
  ): Promise<ApiResponseDto<FacialStatsDto>> {
    try {
      // Simulate getting facial statistics (filtrado por hotel)
      const stats = {
        hotelId,
        totalValidations: 150,
        successfulValidations: 142,
        failedValidations: 8,
        averageConfidenceScore: 0.89,
        averageProcessingTime: 2500, // milliseconds
        templatesCount: 45,
        lastValidationAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Facial recognition statistics', stats);
    } catch (error) {
      this.logger.error(`Failed to get facial stats: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get facial recognition statistics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
