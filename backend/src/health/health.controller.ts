import { Controller, Get, HttpStatus } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { ApiProblemResponse } from '../common/decorators/api-problem-response.decorator';
import { ProblemException } from '../common/errors/problem.exception';

@ApiTags('Health')
@Controller('api/health')
export class HealthController {
  constructor(@InjectDataSource() private readonly database: DataSource) {}

  @Get()
  @ApiOperation({ summary: 'Verifica estado del backend y conectividad con PostgreSQL' })
  @ApiOkResponse({
    schema: {
      type: 'object',
      properties: {
        status: { type: 'string', example: 'ok' },
        database: { type: 'string', example: 'ok' },
      },
    },
  })
  @ApiProblemResponse({
    status: HttpStatus.SERVICE_UNAVAILABLE,
    description: 'No se pudo establecer conexión con PostgreSQL',
    code: 'DATABASE_UNAVAILABLE',
    detail: 'No se pudo establecer conexión con PostgreSQL.',
  })
  async check(): Promise<{ status: string; database: string }> {
    try {
      await this.database.query('SELECT 1');
      return { status: 'ok', database: 'ok' };
    } catch {
      throw new ProblemException({
        status: HttpStatus.SERVICE_UNAVAILABLE,
        code: 'DATABASE_UNAVAILABLE',
        detail: 'No se pudo establecer conexión con PostgreSQL.',
      });
    }
  }
}
