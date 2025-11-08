import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import {
  HealthCheckService,
  HealthCheck,
  PrismaHealthIndicator,
  MemoryHealthIndicator,
  DiskHealthIndicator,
} from '@nestjs/terminus';
import { PrismaService } from './database/prisma.service';
import { RedisService } from './database/redis.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(
    private health: HealthCheckService,
    private prismaHealth: PrismaHealthIndicator,
    private memory: MemoryHealthIndicator,
    private disk: DiskHealthIndicator,
    private prisma: PrismaService,
    private redis: RedisService,
  ) {}

  @Get()
  @HealthCheck()
  @ApiOperation({ summary: 'Health check endpoint' })
  @ApiResponse({
    status: 200,
    description: 'Service is healthy',
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        info: {
          type: 'object',
          properties: {
            database: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_heap: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_rss: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            disk: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            redis: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
          },
        },
        error: {},
        details: {
          type: 'object',
          properties: {
            database: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_heap: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            memory_rss: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            disk: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
            redis: { type: 'object', properties: { status: { type: 'string', example: 'up' } } },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 503, description: 'Service is unhealthy' })
  check() {
    return this.health.check([
      // Database health check
      () => this.prismaHealth.pingCheck('database', this.prisma),
      
      // Memory health checks (adjusted for development)
      () => this.memory.checkHeap('memory_heap', 512 * 1024 * 1024), // 512MB
      () => this.memory.checkRSS('memory_rss', 512 * 1024 * 1024), // 512MB
      
      // Disk health check (Windows compatible)
      () => this.disk.checkStorage('disk', { path: process.cwd(), thresholdPercent: 0.9 }),
      
      // Redis health check
      () => this.checkRedis(),
    ]);
  }

  private async checkRedis() {
    try {
      const client = this.redis.getClient();
      await client.ping();
      return {
        redis: {
          status: 'up',
          message: 'Redis is healthy',
        },
      };
    } catch (error) {
      return {
        redis: {
          status: 'down',
          message: 'Redis is unhealthy',
          error: error.message,
        },
      };
    }
  }
}
