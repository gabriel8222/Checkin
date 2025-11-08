import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { TerminusModule, HealthCheckService, HealthCheck } from '@nestjs/terminus';
import { ApiResponseDto } from '../dto/common.dto';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly health: HealthCheckService) {}

  @Get()
  @ApiOperation({
    summary: 'Health check',
    description: 'Returns the health status of the service',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Service is healthy',
    type: ApiResponseDto,
  })
  @HealthCheck()
  async check() {
    const healthCheck = await this.health.check([
      // Add health checks here
    ]);

    return ApiResponseDto.success('Service is healthy', healthCheck);
  }
}
