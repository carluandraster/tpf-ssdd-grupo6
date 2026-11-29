import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ProblemDetails, ProblemFieldError } from '../errors/problem.exception';

export class ProblemFieldErrorDTO implements ProblemFieldError {
  @ApiProperty({
    example: 'email',
    description: 'Nombre del campo que falló la validación',
  })
  field!: string;

  @ApiProperty({
    example: 'email must be an email',
    description: 'Detalle del error de validación para el campo',
  })
  message!: string;
}

export class ProblemDetailsDTO implements ProblemDetails {
  @ApiProperty({
    example: 'urn:sdtp:problem:validation-error',
    description: 'URI identificadora del tipo de problema (RFC 9457)',
  })
  type!: string;

  @ApiProperty({
    example: 'Bad Request',
    description: 'Resumen legible del estado HTTP del error',
  })
  title!: string;

  @ApiProperty({
    example: 400,
    description: 'Código de estado HTTP',
  })
  status!: number;

  @ApiProperty({
    example: 'La solicitud contiene campos inválidos o faltantes.',
    description: 'Explicación legible orientada al problema ocurrido',
  })
  detail!: string;

  @ApiProperty({
    example: 'VALIDATION_ERROR',
    description: 'Código estable de error de dominio',
  })
  code!: string;

  @ApiPropertyOptional({
    type: [ProblemFieldErrorDTO],
    description: 'Detalle de errores por campo (presente en errores de validación)',
  })
  errors?: ProblemFieldErrorDTO[];
}
