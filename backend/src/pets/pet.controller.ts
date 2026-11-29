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
import {
  ApiProblemResponse,
  ApiUnauthorizedProblemResponse,
  ApiValidationProblemResponse,
} from '../common/decorators/api-problem-response.decorator';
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
@ApiUnauthorizedProblemResponse()
@UseGuards(JwtAuthGuard)
@Controller('pets')
export class PetController {
  constructor(private readonly petService: PetService) {}

  @Get()
  @ApiOperation({
    summary: 'Lista paginada de mascotas propias y compartidas vigentes accesibles por el usuario',
  })
  @ApiOkResponse({ type: PaginatedPetsResponseDTO })
  @ApiValidationProblemResponse('Parámetros de paginación inválidos', [
    { field: 'limit', message: 'limit must not be greater than 100' },
  ])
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
  @ApiValidationProblemResponse('Parámetros de paginación inválidos', [
    { field: 'limit', message: 'limit must not be greater than 100' },
  ])
  async listSharedPets(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDTO,
  ): Promise<PaginatedSharedPetsResponseDTO> {
    return this.petService.findSharedWithUser(user.id, query.page, query.limit);
  }

  @Post()
  @ApiOperation({ summary: 'Crea una nueva mascota para el usuario autenticado' })
  @ApiCreatedResponse({ type: PetResponseDTO })
  @ApiValidationProblemResponse('Datos de la mascota inválidos o faltantes', [
    { field: 'name', message: 'name should not be empty' },
  ])
  async createPet(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePetDTO,
  ): Promise<PetResponseDTO> {
    return this.petService.create(user.id, dto);
  }

  @Get(':petId')
  @ApiOperation({ summary: 'Obtiene el detalle de una mascota propia o compartida vigente' })
  @ApiOkResponse({ type: PetResponseDTO })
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
  @ApiValidationProblemResponse('Campos de actualización o identificador petId inválidos', [
    { field: 'birthDate', message: 'birthDate must be a valid ISO 8601 date string' },
  ])
  @ApiProblemResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'El usuario tiene acceso compartido pero no es owner de la mascota',
    code: 'FORBIDDEN_ROLE',
    detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'La mascota no existe o el usuario no tiene acceso vigente',
    code: 'PET_NOT_FOUND',
    detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  })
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
  @ApiNoContentResponse({ description: 'Mascota eliminada correctamente' })
  @ApiProblemResponse({
    status: HttpStatus.BAD_REQUEST,
    description: 'El identificador petId no tiene un formato UUID válido',
    code: 'INVALID_IDENTIFIER',
    detail: 'El identificador proporcionado no tiene un formato válido.',
  })
  @ApiProblemResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'El usuario tiene acceso compartido pero no es owner de la mascota',
    code: 'FORBIDDEN_ROLE',
    detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'La mascota no existe o el usuario no tiene acceso vigente',
    code: 'PET_NOT_FOUND',
    detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  })
  async deletePet(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.petService.delete(petId, user.id);
  }
}
