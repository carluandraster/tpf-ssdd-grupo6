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
  Query,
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
import { PaginationDTO } from '../common/dto/pagination.dto';
import { PetRole } from '../common/enums/pet-role.enum';
import { PetRoleGuard } from '../sharing/guards/pet-role.guard';
import { CreatePetDTO } from './dto/create-pet.dto';
import { PaginatedPetsResponseDTO, PetResponseDTO } from './dto/pet-response.dto';
import { PaginatedSharedPetsResponseDTO } from './dto/shared-pet-response.dto';
import { UpdatePetDTO } from './dto/update-pet.dto';
import { PetService } from './pet.service';

@ApiTags('Pets')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('pets')
export class PetController {
  constructor(private readonly petService: PetService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista paginada de mascotas propias y compartidas vigentes accesibles por el usuario',
  })
  @ApiOkResponse({ type: PaginatedPetsResponseDTO })
  async listPets(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDTO,
  ): Promise<PaginatedPetsResponseDTO> {
    return this.petService.findAccessibleByUser(user.id, query.page, query.limit);
  }

  @Get('shared')
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({
    summary: 'Lista paginada de mascotas compartidas vigentes recibidas por el usuario',
  })
  @ApiOkResponse({ type: PaginatedSharedPetsResponseDTO })
  async listSharedPets(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDTO,
  ): Promise<PaginatedSharedPetsResponseDTO> {
    return this.petService.findSharedWithUser(user.id, query.page, query.limit);
  }

  @Post()
  @ApiOperation({ summary: 'Crea una nueva mascota para el usuario autenticado' })
  @ApiCreatedResponse({ type: PetResponseDTO })
  async createPet(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePetDTO,
  ): Promise<PetResponseDTO> {
    return this.petService.create(user.id, dto);
  }

  @Get(':petId')
  @ApiOperation({ summary: 'Obtiene el detalle de una mascota propia o compartida vigente' })
  @ApiOkResponse({ type: PetResponseDTO })
  async getPet(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<PetResponseDTO> {
    return this.petService.findByIdForUser(petId, user.id);
  }

  @Patch(':petId')
  @UseGuards(JwtAuthGuard, PetRoleGuard)
  @RequirePetRoles(PetRole.OWNER)
  @ApiOperation({ summary: 'Actualiza parcialmente una mascota (solo owner)' })
  @ApiOkResponse({ type: PetResponseDTO })
  async updatePet(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdatePetDTO,
  ): Promise<PetResponseDTO> {
    return this.petService.update(petId, user.id, dto);
  }

  @Delete(':petId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, PetRoleGuard)
  @RequirePetRoles(PetRole.OWNER)
  @ApiOperation({
    summary: 'Elimina una mascota y desvincula su dispositivo si tuviera uno asociado (solo owner)',
  })
  @ApiNoContentResponse()
  async deletePet(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.petService.delete(petId, user.id);
  }
}
