import { Injectable, Logger, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { NextFunction, Response } from 'express';
import { AuthenticatedRequest } from '../decorators/current-user.decorator';

@Injectable()
export class CorrelationLoggerMiddleware implements NestMiddleware {
  private readonly logger = new Logger('HTTP');

  use(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
    const incomingId = req.header('x-correlation-id');
    const correlationId =
      incomingId && incomingId.trim().length > 0 && incomingId.length <= 128
        ? incomingId.trim()
        : randomUUID();

    req.correlationId = correlationId;
    res.setHeader('x-correlation-id', correlationId);

    const startTime = Date.now();
    res.on('finish', () => {
      const durationMs = Date.now() - startTime;
      const pathOnly = req.originalUrl.split('?')[0];
      this.logger.log(
        `${req.method} ${pathOnly} ${res.statusCode} ${durationMs}ms [cid=${correlationId}]`,
      );
    });

    next();
  }
}
