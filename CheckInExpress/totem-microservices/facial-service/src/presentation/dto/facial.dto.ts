import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional, IsNumber, Min, Max } from 'class-validator';

export class ValidateFacialDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({
    description: 'Facial image data (base64 encoded)',
    example: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  })
  @IsString()
  @IsNotEmpty()
  imageData: string;

  @ApiProperty({
    description: 'Template ID for comparison',
    example: 'TEMPLATE_ABC123DEF456',
    required: false,
  })
  @IsString()
  @IsOptional()
  templateId?: string;

  @ApiProperty({
    description: 'Minimum confidence score required',
    example: 0.8,
    required: false,
  })
  @IsNumber()
  @Min(0)
  @Max(1)
  @IsOptional()
  minConfidence?: number;
}

export class ProcessImageDto {
  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  @IsString()
  @IsNotEmpty()
  sessionId: string;

  @ApiProperty({
    description: 'Image quality preference',
    example: 'high',
    required: false,
  })
  @IsString()
  @IsOptional()
  quality?: string;
}

export class FacialValidationResponseDto {
  @ApiProperty({
    description: 'Validation ID',
    example: 'FACIAL_ABC123DEF456',
  })
  validationId: string;

  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Face ID',
    example: 'FACE_ABC123DEF456',
  })
  faceId: string;

  @ApiProperty({
    description: 'Confidence score',
    example: 0.95,
  })
  confidenceScore: number;

  @ApiProperty({
    description: 'Validation status',
    example: true,
  })
  validated: boolean;

  @ApiProperty({
    description: 'Validation timestamp',
    example: '2024-01-15T10:00:00Z',
  })
  validatedAt: string;

  @ApiProperty({
    description: 'Validation data',
    example: {
      imageData: 'base64...',
      templateId: 'TEMPLATE_123',
    },
  })
  data: any;

  @ApiProperty({
    description: 'Validation result',
    example: {
      isMatch: true,
      confidence: 0.95,
      guestName: 'João Silva',
      roomNumber: '101',
      similarityScore: 0.95,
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

export class FacialTemplateDto {
  @ApiProperty({
    description: 'Template ID',
    example: 'TEMPLATE_ABC123DEF456',
  })
  templateId: string;

  @ApiProperty({
    description: 'Session ID',
    example: 'SESSION_ABC123DEF456',
  })
  sessionId: string;

  @ApiProperty({
    description: 'Face ID',
    example: 'FACE_ABC123DEF456',
  })
  faceId: string;

  @ApiProperty({
    description: 'Confidence score',
    example: 0.92,
  })
  confidenceScore: number;

  @ApiProperty({
    description: 'Facial features',
    example: {
      landmarks: [
        { x: 100, y: 150 },
        { x: 200, y: 160 },
        { x: 150, y: 200 },
      ],
      encoding: 'base64_encoded_facial_features...',
    },
  })
  features: any;

  @ApiProperty({
    description: 'Template metadata',
    example: {
      imageSize: '1920x1080',
      faceCount: 1,
      quality: 'high',
      processingTime: 1500,
    },
  })
  metadata: any;

  @ApiProperty({
    description: 'Template creation time',
    example: '2024-01-15T10:00:00Z',
  })
  createdAt: string;
}

export class FacialStatsDto {
  @ApiProperty({
    description: 'Total validations',
    example: 150,
  })
  totalValidations: number;

  @ApiProperty({
    description: 'Successful validations',
    example: 142,
  })
  successfulValidations: number;

  @ApiProperty({
    description: 'Failed validations',
    example: 8,
  })
  failedValidations: number;

  @ApiProperty({
    description: 'Average confidence score',
    example: 0.89,
  })
  averageConfidenceScore: number;

  @ApiProperty({
    description: 'Average processing time in milliseconds',
    example: 2500,
  })
  averageProcessingTime: number;

  @ApiProperty({
    description: 'Templates count',
    example: 45,
  })
  templatesCount: number;

  @ApiProperty({
    description: 'Last validation time',
    example: '2024-01-15T10:00:00Z',
  })
  lastValidationAt: string;
}
