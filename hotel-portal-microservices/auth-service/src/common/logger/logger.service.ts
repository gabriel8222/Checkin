import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import pino from 'pino';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly logger: pino.Logger;

  constructor(private configService: ConfigService) {
    const isDevelopment = this.configService.get('NODE_ENV') === 'development';
    
    this.logger = pino({
      level: this.configService.get('LOG_LEVEL', 'info'),
      transport: isDevelopment ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:standard',
          ignore: 'pid,hostname',
        },
      } : undefined,
      formatters: {
        level: (label) => {
          return { level: label };
        },
      },
      timestamp: pino.stdTimeFunctions.isoTime,
    });
  }

  log(message: string, context?: string, meta?: any) {
    this.logger.info({
      service: 'auth-service',
      context,
      ...meta,
    }, message);
  }

  error(message: string, trace?: string, context?: string, meta?: any) {
    this.logger.error({
      service: 'auth-service',
      context,
      trace,
      ...meta,
    }, message);
  }

  warn(message: string, context?: string, meta?: any) {
    this.logger.warn({
      service: 'auth-service',
      context,
      ...meta,
    }, message);
  }

  debug(message: string, context?: string, meta?: any) {
    this.logger.debug({
      service: 'auth-service',
      context,
      ...meta,
    }, message);
  }

  verbose(message: string, context?: string, meta?: any) {
    this.logger.trace({
      service: 'auth-service',
      context,
      ...meta,
    }, message);
  }

  // Métodos específicos para observabilidade
  logRequest(method: string, url: string, requestId: string, traceId?: string, meta?: any) {
    this.logger.info({
      service: 'auth-service',
      type: 'request',
      method,
      url,
      requestId,
      traceId,
      ...meta,
    }, `Incoming request: ${method} ${url}`);
  }

  logResponse(method: string, url: string, statusCode: number, requestId: string, traceId?: string, duration?: number, meta?: any) {
    this.logger.info({
      service: 'auth-service',
      type: 'response',
      method,
      url,
      statusCode,
      requestId,
      traceId,
      duration,
      ...meta,
    }, `Response: ${method} ${url} - ${statusCode}`);
  }

  logError(error: Error, context?: string, requestId?: string, traceId?: string, meta?: any) {
    this.logger.error({
      service: 'auth-service',
      type: 'error',
      context,
      requestId,
      traceId,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack,
      },
      ...meta,
    }, `Error in ${context}: ${error.message}`);
  }

  logBusinessEvent(event: string, data: any, context?: string, requestId?: string, traceId?: string) {
    this.logger.info({
      service: 'auth-service',
      type: 'business_event',
      event,
      context,
      requestId,
      traceId,
      data,
    }, `Business event: ${event}`);
  }

  logSecurityEvent(event: string, data: any, context?: string, requestId?: string, traceId?: string) {
    this.logger.warn({
      service: 'auth-service',
      type: 'security_event',
      event,
      context,
      requestId,
      traceId,
      data,
    }, `Security event: ${event}`);
  }
}
