import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  HealthCheckService,
  HealthCheck,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { ProxyService } from './modules/proxy/proxy.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
    private proxyService: ProxyService,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Gateway health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Gateway and services are healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        info: {
          type: 'object',
          properties: {
            memory_heap: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_rss: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            disk: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            services: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
          },
        },
        error: {},
        details: {
          type: 'object',
          properties: {
            memory_heap: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_rss: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            disk: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            services: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 503, description: 'Gateway or services are unhealthy' })
  check() {
    return this.health.check([
      // Memory health checks
      () => this.memory.checkHeap('memory_heap', 150 * 1024 * 1024), // 150MB
      () => this.memory.checkRSS('memory_rss', 150 * 1024 * 1024), // 150MB
      
      // Disk health check (Windows compatible)
      () => this.disk.checkStorage('disk', { path: process.cwd(), thresholdPercent: 0.9 }),
      
      // Services health check
      async () => {
        try {
          const servicesHealth = await this.proxyService.getAllServicesHealth();
          const allHealthy = Object.values(servicesHealth).every(healthy => healthy);
          
          return {
            services: {
              status: allHealthy ? 'up' : 'down',
            },
          };
        } catch (error) {
          return {
            services: {
              status: 'down',
            },
          };
        }
      },
    ]);
  }

}
