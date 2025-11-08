import { Injectable, NestMiddleware, Logger } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TracingMiddleware implements NestMiddleware {
  private readonly logger = new Logger(TracingMiddleware.name);

  use(req: Request, res: Response, next: NextFunction) {
    try {
      // Generate or extract trace ID
      const traceId = req.headers['traceparent']?.toString().split('-')[1] || uuidv4();
      const requestId = req.headers['x-request-id']?.toString() || uuidv4();

      // Add tracing headers to request
      req.headers['x-request-id'] = requestId;
      req.headers['traceparent'] = `00-${traceId}-${uuidv4().substring(0, 16)}-01`;

      // Add tracing headers to response
      res.setHeader('x-request-id', requestId);
      res.setHeader('traceparent', req.headers['traceparent']);

      // Add tracing context to request object for use in controllers/services
      (req as any).tracingContext = {
        traceId,
        requestId,
        spanId: uuidv4().substring(0, 16),
      };

      // Safe logging with null check
      if (this && this.logger) {
        this.logger.debug(`Tracing context created: ${JSON.stringify((req as any).tracingContext)}`);
      }

      next();
    } catch (error) {
      // If there's an error in tracing, continue with the request
      console.error('Tracing middleware error:', error);
      next();
    }
  }
}
