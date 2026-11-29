import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiExtension,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import {
  ApiProblemResponse,
  ApiUnauthorizedProblemResponse,
  ApiValidationProblemResponse,
} from '../common/decorators/api-problem-response.decorator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePetRoles } from '../common/decorators/require-pet-roles.decorator';
import { PetRole } from '../common/enums/pet-role.enum';
import { CreateShareDTO } from './dto/create-share.dto';
import { PetShareResponseDTO } from './dto/pet-share-response.dto';
import { UpdateShareDTO } from './dto/update-share.dto';
import { PetRoleGuard } from './guards/pet-role.guard';
import { SharingService } from './sharing.service';

@ApiTags('Sharing (sharing-roles)')
@ApiBearerAuth()
@ApiUnauthorizedProblemResponse()
@ApiProblemResponse({
  status: HttpStatus.FORBIDDEN,
  description: 'Solo el owner de la mascota puede gestionar accesos compartidos',
  code: 'FORBIDDEN_ROLE',
  detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
})
@UseGuards(JwtAuthGuard, PetRoleGuard)
@RequirePetRoles(PetRole.OWNER)
@Controller('pets/:petId/shares')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  @Get()
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({ summary: 'Lista los accesos compartidos vigentes/configurados de una mascota' })
  @ApiOkResponse({ type: [PetShareResponseDTO] })
  @ApiProblemResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'El identificador petId no tiene un formato UUID válido',
    code: 'INVALID_IDENTIFIER',
    detail: 'El identificador proporcionado no tiene un formato válido.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'La mascota no existe o el usuario no tiene acceso vigente',
    code: 'PET_NOT_FOUND',
    detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  })
  async listShares(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<PetShareResponseDTO[]> {
    return this.sharingService.listShares(petId, user.id);
  }

  @Post()
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({ summary: 'Comparte una mascota con otro usuario asignando rol y vigencia' })
  @ApiCreatedResponse({ type: PetShareResponseDTO })
  @ApiValidationProblemResponse(
    'Datos inválidos (VALIDATION_ERROR), expiración no futura (INVALID_EXPIRATION) o intento de compartir con el propio dueño (CANNOT_SHARE_WITH_OWNER)',
    [{ field: 'targetEmail', message: 'Se requiere targetEmail o targetUserId' }],
  )
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Mascota no encontrada (PET_NOT_FOUND) o usuario destinatario inexistente/inactivo (USER_NOT_FOUND)',
    code: 'USER_NOT_FOUND',
    detail: 'El usuario destinatario indicado no se encuentra registrado.',
  })
  @ApiProblemResponse({
    status: HttpStatus.CONFLICT,
    description: 'La mascota ya se encuentra compartida de forma vigente con ese usuario',
    code: 'SHARE_ALREADY_EXISTS',
    detail: 'La mascota ya se encuentra compartida de forma vigente con ese usuario.',
  })
  async createShare(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateShareDTO,
  ): Promise<PetShareResponseDTO> {
    return this.sharingService.createShare(petId, user.id, dto);
  }

  @Patch(':shareId')
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({ summary: 'Actualiza el rol y/o la vigencia de un acceso compartido' })
  @ApiOkResponse({ type: PetShareResponseDTO })
  @ApiValidationProblemResponse(
    'Datos inválidos (VALIDATION_ERROR), expiración no futura (INVALID_EXPIRATION) o identificador inválido (INVALID_IDENTIFIER)',
    [{ field: 'expiresAt', message: 'Debe ser una fecha posterior a la hora actual' }],
  )
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Mascota no encontrada (PET_NOT_FOUND) o acceso compartido inexistente/ya revocado (SHARE_NOT_FOUND)',
    code: 'SHARE_NOT_FOUND',
    detail: 'El acceso compartido solicitado no existe o ya fue revocado.',
  })
  async updateShare(
    @Param('petId') petId: string,
    @Param('shareId') shareId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateShareDTO,
  ): Promise<PetShareResponseDTO> {
    return this.sharingService.updateShare(petId, shareId, user.id, dto);
  }

  @Delete(':shareId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({ summary: 'Revoca inmediatamente un acceso compartido' })
  @ApiNoContentResponse({ description: 'Acceso compartido revocado correctamente' })
  @ApiProblemResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'El identificador petId o shareId no tiene un formato UUID válido',
    code: 'INVALID_IDENTIFIER',
    detail: 'El identificador proporcionado no tiene un formato válido.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Mascota no encontrada (PET_NOT_FOUND) o acceso compartido inexistente/ya revocado (SHARE_NOT_FOUND)',
    code: 'SHARE_NOT_FOUND',
    detail: 'El acceso compartido solicitado no existe o ya fue revocado.',
  })
  async revokeShare(
    @Param('petId') petId: string,
    @Param('shareId') shareId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.sharingService.revokeShare(petId, shareId, user.id);
  }
}
