import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request } from 'express';
import { MetricsService } from '../metrics/metrics.service';

@Injectable()
export class MetricsInterceptor implements NestInterceptor {
  constructor(private readonly metricsService: MetricsService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<Request>();
    const { method, route } = request;
    
    const startTime = Date.now();

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        const statusCode = 200; // Assumindo sucesso se chegou aqui
        
        this.metricsService.recordHttpRequest(method, route?.path || 'unknown', statusCode, duration);
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const statusCode = error.status || 500;
        const errorType = error.name || 'UnknownError';
        
        this.metricsService.recordHttpRequest(method, route?.path || 'unknown', statusCode, duration);
        this.metricsService.recordHttpError(method, route?.path || 'unknown', errorType);
        
        throw error;
      }),
    );
  }
}
