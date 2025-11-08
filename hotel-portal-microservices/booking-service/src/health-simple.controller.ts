import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('health-simple')
@Controller()
export class HealthSimpleController {
  @Get('health')
  @ApiOperation({ summary: 'Simple health check endpoint' })
  @ApiResponse({ status: 200, description: 'Service is healthy' })
  check() {
    return {
      status: 'ok',
      message: 'Booking Service is running',
      timestamp: new Date().toISOString(),
    };
  }
}



