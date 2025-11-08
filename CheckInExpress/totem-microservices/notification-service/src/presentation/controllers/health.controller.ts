import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthCheck, HealthCheckService, HttpHealthIndicator } from '@nestjs/terminus';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private http: HttpHealthIndicator,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the notification service',
  })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'OK' },
        service: { type: 'string', example: 'notification-service' },
        port: { type: 'string', example: '3004' },
        timestamp: { type: 'string', example: '2024-01-15T10:00:00Z' },
      },
    },
  })
  check() {
    return {
      status: 'OK',
      service: 'notification-service',
      port: '3004',
      timestamp: new Date().toISOString(),
    };
  }
}
