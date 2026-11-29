import { applyDecorators, HttpStatus } from '@nestjs/common';
import { ApiResponse, getSchemaPath } from '@nestjs/swagger';
import { HeadersObject } from '@nestjs/swagger/dist/interfaces/open-api-spec.interface';
import { ProblemDetailsDTO } from '../dto/problem-details.dto';
import {
  buildProblemType,
  defaultTitleForStatus,
  ProblemDetails,
  ProblemFieldError,
} from '../errors/problem.exception';

export interface ApiProblemResponseOptions {
  status: HttpStatus | number;
  description: string;
  code: string;
  detail: string;
  errors?: ProblemFieldError[];
  headers?: HeadersObject;
}

export function ApiProblemResponse(options: ApiProblemResponseOptions) {
  const example: ProblemDetails = {
    type: buildProblemType(options.code),
    title: defaultTitleForStatus(options.status),
    status: options.status,
    detail: options.detail,
    code: options.code,
    ...(options.errors && options.errors.length > 0 ? { errors: options.errors } : {}),
  };

  return ApiResponse({
    status: options.status,
    description: options.description,
    ...(options.headers ? { headers: options.headers } : {}),
    content: {
      'application/problem+json': {
        schema: { $ref: getSchemaPath(ProblemDetailsDTO) },
        example,
      },
    },
  });
}

export function ApiUnauthorizedProblemResponse(
  description = 'Token Bearer ausente, inválido o expirado',
  code = 'UNAUTHORIZED',
  detail = 'Se requiere un token Bearer válido en el encabezado Authorization.',
) {
  return ApiProblemResponse({
    status: HttpStatus.UNAUTHORIZED,
    description,
    code,
    detail,
  });
}

export function ApiValidationProblemResponse(
  description = 'Datos de entrada inválidos o faltantes',
  errors: ProblemFieldError[] = [
    { field: 'name', message: 'name should not be empty' },
  ],
) {
  return ApiProblemResponse({
    status: HttpStatus.BAD_REQUEST,
    description,
    code: 'VALIDATION_ERROR',
    detail: 'La solicitud contiene campos inválidos o faltantes.',
    errors,
  });
}

export function ApiOvenbirdProblemResponses(options?: {
  includeValidation?: boolean;
  badGatewayCode?: string;
  badGatewayDetail?: string;
}) {
  const decorators = [
    ApiProblemResponse({
      status: HttpStatus.TOO_MANY_REQUESTS,
      description: 'Límite de solicitudes de Ovenbird IoT Cloud excedido',
      code: 'OVENBIRD_RATE_LIMIT',
      detail:
        'Se superó el límite de solicitudes hacia la plataforma IoT. Intenta nuevamente más tarde.',
      headers: {
        'Retry-After': {
          description: 'Segundos recomendados antes de reintentar la solicitud',
          schema: { type: 'string', example: '5' },
        },
      },
    }),
    ApiProblemResponse({
      status: HttpStatus.BAD_GATEWAY,
      description: 'Error de autenticación o respuesta inválida desde Ovenbird IoT Cloud',
      code: options?.badGatewayCode ?? 'OVENBIRD_AUTH_ERROR',
      detail:
        options?.badGatewayDetail ??
        'No se pudo autenticar la comunicación con la plataforma IoT.',
    }),
    ApiProblemResponse({
      status: HttpStatus.SERVICE_UNAVAILABLE,
      description: 'Ovenbird IoT Cloud no disponible temporalmente',
      code: 'OVENBIRD_UNAVAILABLE',
      detail: 'La plataforma IoT no se encuentra disponible temporalmente.',
    }),
  ];

  if (options?.includeValidation) {
    decorators.unshift(
      ApiProblemResponse({
        status: HttpStatus.UNPROCESSABLE_ENTITY,
        description: 'Ovenbird IoT Cloud rechazó los parámetros enviados',
        code: 'OVENBIRD_VALIDATION_ERROR',
        detail: 'La plataforma IoT rechazó los parámetros enviados.',
      }),
    );
  }

  return applyDecorators(...decorators);
}
