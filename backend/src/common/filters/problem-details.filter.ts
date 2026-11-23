import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import {
  OvenbirdAuthError,
  OvenbirdError,
  OvenbirdNotFoundError,
  OvenbirdRateLimitError,
  OvenbirdValidationError,
} from '@ovenbird/node';
import { Response } from 'express';
import { QueryFailedError } from 'typeorm';
import { AuthenticatedRequest } from '../decorators/current-user.decorator';
import {
  buildProblemType,
  defaultTitleForStatus,
  ProblemDetails,
  ProblemException,
} from '../errors/problem.exception';

const STATUS_TO_CODE: Record<number, string> = {
  400: 'BAD_REQUEST',
  401: 'UNAUTHORIZED',
  403: 'FORBIDDEN',
  404: 'NOT_FOUND',
  405: 'METHOD_NOT_ALLOWED',
  409: 'CONFLICT',
  422: 'UNPROCESSABLE_ENTITY',
  429: 'TOO_MANY_REQUESTS',
  500: 'INTERNAL_SERVER_ERROR',
  502: 'BAD_GATEWAY',
  503: 'SERVICE_UNAVAILABLE',
};

@Catch()
export class ProblemDetailsExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(ProblemDetailsExceptionFilter.name);

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<AuthenticatedRequest>();
    const correlationId = request?.correlationId ?? 'n/a';

    const { problem, headers } = this.translate(exception, correlationId);

    if (headers) {
      for (const [key, value] of Object.entries(headers)) {
        response.setHeader(key, value);
      }
    }

    response
      .status(problem.status)
      .setHeader('Content-Type', 'application/problem+json')
      .json(problem);
  }

  private translate(
    exception: unknown,
    correlationId: string,
  ): { problem: ProblemDetails; headers?: Record<string, string> } {
    if (exception instanceof ProblemException) {
      return { problem: exception.problem, headers: exception.headers };
    }

    if (exception instanceof OvenbirdNotFoundError) {
      return {
        problem: this.buildProblem(
          HttpStatus.NOT_FOUND,
          'DEVICE_NOT_FOUND',
          'El recurso solicitado no fue encontrado en la plataforma IoT.',
        ),
      };
    }

    if (exception instanceof OvenbirdValidationError) {
      return {
        problem: this.buildProblem(
          HttpStatus.UNPROCESSABLE_ENTITY,
          'OVENBIRD_VALIDATION_ERROR',
          'La plataforma IoT rechazó los parámetros enviados.',
        ),
      };
    }

    if (exception instanceof OvenbirdRateLimitError) {
      const retryAfterSeconds = Math.max(1, Math.ceil((exception.retryAfterMs || 1000) / 1000));
      return {
        problem: this.buildProblem(
          HttpStatus.TOO_MANY_REQUESTS,
          'OVENBIRD_RATE_LIMIT',
          'Se superó el límite de solicitudes hacia la plataforma IoT. Intenta nuevamente más tarde.',
        ),
        headers: { 'Retry-After': String(retryAfterSeconds) },
      };
    }

    if (exception instanceof OvenbirdAuthError) {
      this.logger.error(
        `Ovenbird authentication error [cid=${correlationId}] status=${exception.status} code=${exception.code}`,
      );
      return {
        problem: this.buildProblem(
          HttpStatus.BAD_GATEWAY,
          'OVENBIRD_AUTH_ERROR',
          'No se pudo autenticar la comunicación con la plataforma IoT.',
        ),
      };
    }

    if (exception instanceof OvenbirdError) {
      this.logger.error(
        `Ovenbird gateway error [cid=${correlationId}] status=${exception.status} code=${exception.code}`,
      );
      const status =
        exception.status >= 500 || exception.status === 0
          ? HttpStatus.SERVICE_UNAVAILABLE
          : HttpStatus.BAD_GATEWAY;
      return {
        problem: this.buildProblem(
          status,
          'OVENBIRD_UNAVAILABLE',
          'La plataforma IoT no se encuentra disponible temporalmente.',
        ),
      };
    }

    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const raw = exception.getResponse();
      const code = STATUS_TO_CODE[status] ?? 'HTTP_ERROR';
      let detail = defaultTitleForStatus(status);

      if (typeof raw === 'string') {
        detail = raw;
      } else if (raw && typeof raw === 'object') {
        const record = raw as Record<string, unknown>;
        if (typeof record.detail === 'string') {
          detail = record.detail;
        } else if (typeof record.message === 'string') {
          detail = record.message;
        } else if (Array.isArray(record.message)) {
          detail = record.message.join('; ');
        }
      }

      return {
        problem: this.buildProblem(status, code, detail),
      };
    }

    if (exception instanceof QueryFailedError) {
      const driverError = exception.driverError as { code?: string } | undefined;
      if (driverError?.code === '23505') {
        return {
          problem: this.buildProblem(
            HttpStatus.CONFLICT,
            'CONFLICT',
            'El recurso ya existe o entra en conflicto con un registro vigente.',
          ),
        };
      }
      if (driverError?.code === '22P02') {
        return {
          problem: this.buildProblem(
            HttpStatus.BAD_REQUEST,
            'INVALID_IDENTIFIER',
            'El identificador proporcionado no tiene un formato válido.',
          ),
        };
      }
    }

    this.logger.error(
      `Unhandled exception [cid=${correlationId}]`,
      exception instanceof Error ? exception.stack : String(exception),
    );

    return {
      problem: this.buildProblem(
        HttpStatus.INTERNAL_SERVER_ERROR,
        'INTERNAL_SERVER_ERROR',
        'Ocurrió un error interno inesperado.',
      ),
    };
  }

  private buildProblem(status: number, code: string, detail: string): ProblemDetails {
    return {
      type: buildProblemType(code),
      title: defaultTitleForStatus(status),
      status,
      detail,
      code,
    };
  }
}
