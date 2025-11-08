import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class TracingMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    try {
      // Simply generate request ID and continue
      const requestId = req.headers['x-request-id']?.toString() || uuidv4();
      const traceId = uuidv4().substring(0, 16);

      // Add basic headers
      res.setHeader('x-request-id', requestId);

      // Add basic tracing context
      (req as any).tracingContext = {
        traceId,
        requestId,
        spanId: uuidv4().substring(0, 16),
      };

      next();
    } catch (error) {
      // If anything fails, just continue
      next();
    }
  }
}
