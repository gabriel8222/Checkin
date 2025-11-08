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
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CommandBus, QueryBus } from '@nestjs/cqrs';

// DTOs
import {
  ValidateQRDto,
  ValidateManualDto,
  ValidationResponseDto,
  ValidationStatsDto,
} from '../dto/validation.dto';
import { ApiResponseDto } from '../dto/common.dto';

// Auth
import { ApiKeyGuard } from '../../infrastructure/auth/api-key.guard';
import { HotelId, TotemId } from '../../infrastructure/auth/auth.decorator';

@ApiTags('validations')
@Controller('api/v1/validations')
@UseGuards(ApiKeyGuard)
export class ValidationController {
  private readonly logger = new Logger(ValidationController.name);

  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post('qr')
  @Throttle({ default: { limit: 20, ttl: 60000 } })
  @ApiOperation({
    summary: 'Validate QR Code',
    description: 'Validates a QR code for check-in or check-out operations',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'QR code validated successfully',
    type: ApiResponseDto<ValidationResponseDto>,
  })
  async validateQR(
    @HotelId() hotelId: string,
    @TotemId() totemId: string,
    @Body() validateQRDto: ValidateQRDto,
  ): Promise<ApiResponseDto<ValidationResponseDto>> {
    try {
      this.logger.log(`Validating QR code for hotel: ${hotelId}, session: ${validateQRDto.sessionId}`);

      // Simulate QR validation logic
      const validationResult = {
        validationId: `VAL_${Date.now()}`,
        hotelId,
        sessionId: validateQRDto.sessionId,
        type: 'QR_CODE',
        method: 'SCAN',
        status: 'VALIDATED',
        data: {
          qrData: validateQRDto.qrData,
          reservationCode: `RES_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        },
        result: {
          isValid: true,
          reservationFound: true,
          guestName: 'João Silva',
          roomNumber: '101',
          checkInDate: new Date().toISOString(),
        },
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('QR code validated successfully', validationResult);
    } catch (error) {
      this.logger.error(`Failed to validate QR code: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to validate QR code',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('manual')
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @ApiOperation({
    summary: 'Validate Manual Code',
    description: 'Validates a manual reservation code',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Manual code validated successfully',
    type: ApiResponseDto<ValidationResponseDto>,
  })
  async validateManual(
    @HotelId() hotelId: string,
    @TotemId() totemId: string,
    @Body() validateManualDto: ValidateManualDto,
  ): Promise<ApiResponseDto<ValidationResponseDto>> {
    try {
      this.logger.log(`Validating manual code for hotel: ${hotelId}, session: ${validateManualDto.sessionId}`);

      // Simulate manual validation logic
      const validationResult = {
        validationId: `VAL_${Date.now()}`,
        hotelId,
        sessionId: validateManualDto.sessionId,
        type: 'MANUAL_CODE',
        method: 'MANUAL',
        status: 'VALIDATED',
        data: {
          manualCode: validateManualDto.manualCode,
          reservationCode: `RES_${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
        },
        result: {
          isValid: true,
          reservationFound: true,
          guestName: 'Maria Santos',
          roomNumber: '205',
          checkInDate: new Date().toISOString(),
        },
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Manual code validated successfully', validationResult);
    } catch (error) {
      this.logger.error(`Failed to validate manual code: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to validate manual code',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':validationId')
  @ApiOperation({
    summary: 'Get validation details',
    description: 'Retrieves detailed information about a specific validation',
  })
  @ApiParam({
    name: 'validationId',
    description: 'Validation ID',
    example: 'VAL_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Validation found',
    type: ApiResponseDto<ValidationResponseDto>,
  })
  @ApiResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'Validation not found',
  })
  async getValidation(
    @HotelId() hotelId: string,
    @Param('validationId') validationId: string,
  ): Promise<ApiResponseDto<ValidationResponseDto>> {
    try {
      // Simulate getting validation details (filtrado por hotel)
      const validationData = {
        validationId,
        hotelId,
        sessionId: 'SESSION_123',
        type: 'QR_CODE',
        method: 'SCAN',
        status: 'VALIDATED',
        data: {
          qrData: 'base64...',
          reservationCode: 'RES_123456',
        },
        result: {
          isValid: true,
          reservationFound: true,
          guestName: 'João Silva',
          roomNumber: '101',
        },
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Validation found', validationData);
    } catch (error) {
      if (error.message.includes('not found')) {
        throw new HttpException('Validation not found', HttpStatus.NOT_FOUND);
      }
      
      this.logger.error(`Failed to get validation: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get validation',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('session/:sessionId')
  @ApiOperation({
    summary: 'Get session validations',
    description: 'Retrieves all validations for a specific session',
  })
  @ApiParam({
    name: 'sessionId',
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Session validations found',
    type: ApiResponseDto<ValidationResponseDto[]>,
  })
  async getSessionValidations(
    @HotelId() hotelId: string,
    @Param('sessionId') sessionId: string,
  ): Promise<ApiResponseDto<ValidationResponseDto[]>> {
    try {
      // Simulate getting session validations (filtrado por hotel)
      const validations = [
        {
          validationId: `VAL_${Date.now()}`,
          hotelId,
          sessionId,
          type: 'QR_CODE',
          method: 'SCAN',
          status: 'VALIDATED',
          data: {
            qrData: 'base64...',
            reservationCode: 'RES_123456',
          },
          result: {
            isValid: true,
            reservationFound: true,
            guestName: 'João Silva',
            roomNumber: '101',
          },
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
        },
      ];

      return ApiResponseDto.success('Session validations found', validations);
    } catch (error) {
      this.logger.error(`Failed to get session validations: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get session validations',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get(':validationId/stats')
  @ApiOperation({
    summary: 'Get validation statistics',
    description: 'Retrieves statistics about a specific validation',
  })
  @ApiParam({
    name: 'validationId',
    description: 'Validation ID',
    example: 'VAL_ABC123DEF456',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Validation statistics',
    type: ApiResponseDto<ValidationStatsDto>,
  })
  async getValidationStats(
    @HotelId() hotelId: string,
    @Param('validationId') validationId: string,
  ): Promise<ApiResponseDto<ValidationStatsDto>> {
    try {
      // Simulate getting validation statistics (filtrado por hotel)
      const stats = {
        validationId,
        hotelId,
        totalValidations: 1,
        successfulValidations: 1,
        failedValidations: 0,
        averageProcessingTime: 1500, // milliseconds
        lastValidationAt: new Date().toISOString(),
      };

      return ApiResponseDto.success('Validation statistics', stats);
    } catch (error) {
      this.logger.error(`Failed to get validation stats: ${error.message}`, error.stack);
      throw new HttpException(
        'Failed to get validation statistics',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
