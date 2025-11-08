import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  BadRequestException,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { RedisService } from '../../database/redis.service';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  private readonly logger = new Logger(IdempotencyInterceptor.name);

  constructor(
    private readonly redis: RedisService,
    private readonly prisma: PrismaService,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const request = context.switchToHttp().getRequest();
    const idempotencyKey = request.headers['x-idempotency-key'];

    // Only apply idempotency to POST, PUT, PATCH requests
    if (!idempotencyKey || !['POST', 'PUT', 'PATCH'].includes(request.method)) {
      return next.handle();
    }

    const cacheKey = `idempotency:${idempotencyKey}`;

    try {
      // Check Redis first for fast lookup
      const cachedResult = await this.redis.get(cacheKey);
      if (cachedResult) {
        this.logger.log(`Idempotency hit in Redis for key: ${idempotencyKey}`);
        return of(JSON.parse(cachedResult));
      }

      // Check database for persistent storage
      const existingKey = await this.prisma.idempotencyKey.findUnique({
        where: { key: idempotencyKey },
      });

      if (existingKey) {
        // Check if expired
        if (existingKey.expiresAt < new Date()) {
          await this.prisma.idempotencyKey.delete({
            where: { key: idempotencyKey },
          });
        } else {
          this.logger.log(`Idempotency hit in database for key: ${idempotencyKey}`);
          // Cache in Redis for future requests
          await this.redis.set(cacheKey, JSON.stringify(existingKey.result), 3600);
          return of(existingKey.result);
        }
      }

      // Process request and store result
      return next.handle().pipe(
        tap(async (result) => {
          try {
            const expiresAt = new Date();
            expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours

            // Store in database
            await this.prisma.idempotencyKey.create({
              data: {
                key: idempotencyKey,
                result: result,
                expiresAt,
              },
            });

            // Cache in Redis
            await this.redis.set(cacheKey, JSON.stringify(result), 3600);

            this.logger.log(`Idempotency key stored: ${idempotencyKey}`);
          } catch (error) {
            this.logger.error(`Failed to store idempotency key: ${idempotencyKey}`, error);
          }
        }),
      );
    } catch (error) {
      this.logger.error(`Idempotency check failed for key: ${idempotencyKey}`, error);
      // Continue with request if idempotency check fails
      return next.handle();
    }
  }
}
