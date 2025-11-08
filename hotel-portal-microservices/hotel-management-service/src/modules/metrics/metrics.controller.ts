import { Controller, Get, Query, HttpCode, HttpStatus, Logger } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiQuery } from '@nestjs/swagger';
import { MetricsService } from './metrics.service';

@ApiTags('metrics')
@Controller('metrics')
export class MetricsController {
  private readonly logger = new Logger(MetricsController.name);

  constructor(private readonly metricsService: MetricsService) {}

  @Get('summary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get metrics summary' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved metrics summary.',
  })
  async getSummary(): Promise<any> {
    this.logger.log('Getting metrics summary');
    return this.metricsService.getSummary();
  }

  @Get('growth')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get growth metrics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved growth metrics.',
  })
  async getGrowth(): Promise<any> {
    this.logger.log('Getting growth metrics');
    return this.metricsService.getGrowth();
  }

  @Get('activity')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get activity metrics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved activity metrics.',
  })
  async getActivity(): Promise<any> {
    this.logger.log('Getting activity metrics');
    return this.metricsService.getActivity();
  }

  @Get('usage/detailed')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get detailed usage metrics' })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved detailed usage metrics.',
  })
  async getDetailedUsage(): Promise<any> {
    this.logger.log('Getting detailed usage metrics');
    return this.metricsService.getDetailedUsage();
  }

  @Get('period/:period')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get metrics by period' })
  @ApiQuery({
    name: 'period',
    required: true,
    enum: ['day', 'week', 'month', 'year'],
    description: 'Time period for metrics',
  })
  @ApiResponse({
    status: HttpStatus.OK,
    description: 'Successfully retrieved period metrics.',
  })
  async getByPeriod(@Query('period') period: 'day' | 'week' | 'month' | 'year'): Promise<any> {
    this.logger.log(`Getting metrics for period: ${period}`);
    return this.metricsService.getByPeriod(period);
  }
}


