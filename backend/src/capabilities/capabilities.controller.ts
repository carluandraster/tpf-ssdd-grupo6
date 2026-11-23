import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CapabilitiesResponseDTO } from './dto/capabilities-response.dto';

@ApiTags('Capabilities')
@Controller('capabilities')
export class CapabilitiesController {
  @Get()
  @ApiOperation({ summary: 'Retorna la versión de API y las variantes soportadas por el backend' })
  @ApiOkResponse({ type: CapabilitiesResponseDTO })
  getCapabilities(): CapabilitiesResponseDTO {
    return {
      apiVersion: '1',
      variants: ['sharing-roles'],
    };
  }
}
