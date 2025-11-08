import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';

export enum ValidationType {
  QR_CODE = 'QR_CODE',
  MANUAL_CODE = 'MANUAL_CODE',
}

export enum ValidationMethod {
  SCAN = 'SCAN',
  MANUAL = 'MANUAL',
}

export enum ValidationStatus {
  PENDING = 'PENDING',
  VALIDATING = 'VALIDATING',
  VALIDATED = 'VALIDATED',
  FAILED = 'FAILED',
  EXPIRED = 'EXPIRED',
}

export class ValidateQRDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({
    description: 'QR Code data (base64 encoded)',
    example: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  })
  @IsString()
  @IsNotEmpty()
  qrData: string;

  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_01',
    required: false,
  })
  @IsString()
  @IsOptional()
  totemId?: string;
}

export class ValidateManualDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({
    description: 'Manual reservation code',
    example: 'RES123456',
  })
  @IsString()
  @IsNotEmpty()
  manualCode: string;

  @ApiProperty({
    description: 'Totem ID',
    example: 'TOTEM_01',
    required: false,
  })
  @IsString()
  @IsOptional()
  totemId?: string;
}

export class ValidationResponseDto {
  @ApiProperty({
    description: 'Validation ID',
    example: 'VAL_ABC123DEF456',
  })
  validationId: string;

  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Validation type',
    enum: ValidationType,
    example: ValidationType.QR_CODE,
  })
  type: ValidationType;

  @ApiProperty({
    description: 'Validation method',
    enum: ValidationMethod,
    example: ValidationMethod.SCAN,
  })
  method: ValidationMethod;

  @ApiProperty({
    description: 'Validation status',
    enum: ValidationStatus,
    example: ValidationStatus.VALIDATED,
  })
  status: ValidationStatus;

  @ApiProperty({
    description: 'Validation data',
    example: {
      qrData: 'base64...',
      reservationCode: 'RES_123456',
    },
  })
  data: any;

  @ApiProperty({
    description: 'Validation result',
    example: {
      isValid: true,
      reservationFound: true,
      guestName: 'João Silva',
      roomNumber: '101',
    },
  })
  result: any;

  @ApiProperty({
    description: 'Validation start time',
    example: '2024-01-15T10:00:00Z',
  })
  startedAt: string;

  @ApiProperty({
    description: 'Validation completion time',
    example: '2024-01-15T10:00:05Z',
  })
  completedAt: string;
}

export class ValidationStatsDto {
  @ApiProperty({
    description: 'Validation ID',
    example: 'VAL_ABC123DEF456',
  })
  validationId: string;

  @ApiProperty({
    description: 'Total validations',
    example: 100,
  })
  totalValidations: number;

  @ApiProperty({
    description: 'Successful validations',
    example: 95,
  })
  successfulValidations: number;

  @ApiProperty({
    description: 'Failed validations',
    example: 5,
  })
  failedValidations: number;

  @ApiProperty({
    description: 'Average processing time in milliseconds',
    example: 1500,
  })
  averageProcessingTime: number;

  @ApiProperty({
    description: 'Last validation time',
    example: '2024-01-15T10:00:00Z',
  })
  lastValidationAt: string;
}
