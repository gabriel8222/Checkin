import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';
import { Request, Response } from 'express';

interface RequestWithIds extends Request {
  requestId?: string;
  traceId?: string;
}
import { LoggerService } from '../logger/logger.service';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: LoggerService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest<RequestWithIds>();
    const response = context.switchToHttp().getResponse<Response>();
    
    const requestId = request.headers['x-request-id'] as string || uuidv4();
    const traceId = request.headers['traceparent'] as string || uuidv4();
    
    // Adicionar IDs ao request para propagação
    request.requestId = requestId;
    request.traceId = traceId;
    response.setHeader('x-request-id', requestId);
    response.setHeader('traceparent', traceId);

    const startTime = Date.now();
    const { method, url, ip, headers } = request;
    
    // Log da requisição
    this.logger.logRequest(method, url, requestId, traceId, {
      ip,
      userAgent: headers['user-agent'],
      contentLength: headers['content-length'],
    });

    return next.handle().pipe(
      tap((data) => {
        const duration = Date.now() - startTime;
        const { statusCode } = response;
        
        // Log da resposta
        this.logger.logResponse(method, url, statusCode, requestId, traceId, duration, {
          responseSize: JSON.stringify(data).length,
        });
      }),
      catchError((error) => {
        const duration = Date.now() - startTime;
        const { statusCode } = response;
        
        // Log do erro
        this.logger.logError(error, 'HTTP_REQUEST', requestId, traceId, {
          method,
          url,
          statusCode,
          duration,
        });
        
        throw error;
      }),
    );
  }
}