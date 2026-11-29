import {
  HttpStatus,
  INestApplication,
  RequestMethod,
  ValidationError,
  ValidationPipe,
} from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ProblemDetailsDTO, ProblemFieldErrorDTO } from './common/dto/problem-details.dto';
import { ProblemException, ProblemFieldError } from './common/errors/problem.exception';
import { ProblemDetailsExceptionFilter } from './common/filters/problem-details.filter';

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): ProblemFieldError[] {
  const result: ProblemFieldError[] = [];
  for (const error of errors) {
    const field = parentPath ? `${parentPath}.${error.property}` : error.property;
    if (error.constraints) {
      for (const message of Object.values(error.constraints)) {
        result.push({ field, message });
      }
    }
    if (error.children && error.children.length > 0) {
      result.push(...flattenValidationErrors(error.children, field));
    }
  }
  return result;
}

export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1', {
    exclude: [{ path: 'api/health', method: RequestMethod.GET }],
  });

  const configuredOrigins = process.env.CORS_ORIGINS?.trim();
  const corsOrigin =
    configuredOrigins && configuredOrigins !== '*'
      ? configuredOrigins
          .split(',')
          .map((origin) => origin.trim())
          .filter(Boolean)
      : true;

  app.enableCors({
    origin: corsOrigin,
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Correlation-Id'],
    exposedHeaders: ['X-Correlation-Id', 'Retry-After'],
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: false,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) =>
        new ProblemException({
          status: HttpStatus.BAD_REQUEST,
          code: 'VALIDATION_ERROR',
          detail: 'La solicitud contiene campos inválidos o faltantes.',
          errors: flattenValidationErrors(errors),
        }),
    }),
  );

  app.useGlobalFilters(new ProblemDetailsExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('SDTP Pet Tracking API — Grupo 6 (sharing-roles)')
    .setDescription(
      'API REST interoperable (/api/v1) del sistema IoT de seguimiento de mascotas con variante Compartir mascota y roles (sharing-roles).',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig, {
    extraModels: [ProblemDetailsDTO, ProblemFieldErrorDTO],
  });
  SwaggerModule.setup('api/docs', app, document, {
    jsonDocumentUrl: 'api/docs-json',
  });
}
