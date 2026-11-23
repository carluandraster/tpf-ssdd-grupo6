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
@UseGuards(JwtAuthGuard, PetRoleGuard)
@RequirePetRoles(PetRole.OWNER)
@Controller('pets/:petId/shares')
export class SharingController {
  constructor(private readonly sharingService: SharingService) {}

  @Get()
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({ summary: 'Lista los accesos compartidos vigentes/configurados de una mascota' })
  @ApiOkResponse({ type: [PetShareResponseDTO] })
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
  @ApiNoContentResponse()
  async revokeShare(
    @Param('petId') petId: string,
    @Param('shareId') shareId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.sharingService.revokeShare(petId, shareId, user.id);
  }
}
