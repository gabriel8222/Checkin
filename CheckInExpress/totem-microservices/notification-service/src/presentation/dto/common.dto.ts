import { ApiProperty } from '@nestjs/swagger';

export class ApiResponseDto<T = any> {
  @ApiProperty({
    description: 'Response status',
    example: 'success',
  })
  status: 'success' | 'error';

  @ApiProperty({
    description: 'Response message',
    example: 'Operation completed successfully',
  })
  message: string;

  @ApiProperty({
    description: 'Response data',
    required: false,
  })
  data?: T;

  @ApiProperty({
    description: 'Response timestamp',
    example: '2024-01-15T10:00:00Z',
  })
  timestamp: string;

  constructor(status: 'success' | 'error', message: string, data?: T) {
    this.status = status;
    this.message = message;
    this.data = data;
    this.timestamp = new Date().toISOString();
  }

  static success<T>(message: string, data?: T): ApiResponseDto<T> {
    return new ApiResponseDto<T>('success', message, data);
  }

  static error(message: string, data?: any): ApiResponseDto {
    return new ApiResponseDto('error', message, data);
  }
}
