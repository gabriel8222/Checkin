import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class FacialRecognitionDto {
  @ApiProperty({
    description: 'ID único do reconhecimento facial',
    example: 'facial-recognition-123',
  })
  @IsString()
  @IsNotEmpty()
  facialRecognitionId: string;

  @ApiProperty({
    description: 'Dados do reconhecimento facial',
    example: { confidence: 0.95, faceId: 'face-123' },
    required: false,
  })
  @IsObject()
  @IsOptional()
  facialRecognitionData?: any;

  @ApiProperty({
    description: 'Tipo de operação (checkin ou checkout)',
    example: 'checkin',
  })
  @IsString()
  @IsNotEmpty()
  operation: 'checkin' | 'checkout';
}
