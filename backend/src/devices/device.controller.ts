import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiAcceptedResponse,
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
  ApiOvenbirdProblemResponses,
  ApiProblemResponse,
  ApiUnauthorizedProblemResponse,
  ApiValidationProblemResponse,
} from '../common/decorators/api-problem-response.decorator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePetRoles } from '../common/decorators/require-pet-roles.decorator';
import { PaginationDTO } from '../common/dto/pagination.dto';
import { PetRole } from '../common/enums/pet-role.enum';
import { PetResponseDTO } from '../pets/dto/pet-response.dto';
import { PetRoleGuard } from '../sharing/guards/pet-role.guard';
import { DeviceService } from './device.service';
import { CommandAcceptedDTO } from './dto/command-accepted.dto';
import { CreatePairingCodeDTO } from './dto/create-pairing-code.dto';
import { PaginatedDevicesResponseDTO } from './dto/device.dto';
import { EmbedTokenRequestDTO } from './dto/embed-token-request.dto';
import { EmbedTokenDTO } from './dto/embed-token.dto';
import { LinkDeviceDTO } from './dto/link-device.dto';
import { PairingCodeDTO } from './dto/pairing-code.dto';
import { SendCommandDTO } from './dto/send-command.dto';

@ApiTags('Devices')
@ApiBearerAuth()
@ApiUnauthorizedProblemResponse()
@UseGuards(JwtAuthGuard)
@Controller()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post('pairing-codes')
  @ApiOperation({
    summary: 'Genera un código de emparejamiento en Ovenbird IoT Cloud para vincular una unidad BLE',
  })
  @ApiCreatedResponse({ type: PairingCodeDTO })
  @ApiValidationProblemResponse('Parámetros de emparejamiento inválidos', [
    { field: 'label', message: 'label must be shorter than or equal to 80 characters' },
  ])
  @ApiOvenbirdProblemResponses({ includeValidation: true })
  async createPairingCode(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreatePairingCodeDTO,
  ): Promise<PairingCodeDTO> {
    return this.deviceService.createPairingCode(user.id, dto ?? {});
  }

  @Get('devices')
  @ApiOperation({
    summary:
      'Lista paginada de dispositivos vinculados al usuario y dispositivos libres aparecidos dentro de la vigencia de sus códigos de emparejamiento',
  })
  @ApiOkResponse({ type: PaginatedDevicesResponseDTO })
  @ApiValidationProblemResponse('Parámetros de paginación inválidos', [
    { field: 'limit', message: 'limit must not be greater than 100' },
  ])
  @ApiOvenbirdProblemResponses()
  async listDevices(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: PaginationDTO,
  ): Promise<PaginatedDevicesResponseDTO> {
    return this.deviceService.listUserDevices(user.id, query.page, query.limit);
  }

  @Put('pets/:petId/device')
  @UseGuards(JwtAuthGuard, PetRoleGuard)
  @RequirePetRoles(PetRole.OWNER)
  @ApiOperation({ summary: 'Vincula un dispositivo a una mascota (solo owner)' })
  @ApiOkResponse({ type: PetResponseDTO })
  @ApiValidationProblemResponse('Campo deviceId faltante/inválido o formato de petId inválido', [
    { field: 'deviceId', message: 'deviceId should not be empty' },
  ])
  @ApiProblemResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'El usuario tiene acceso compartido pero no es owner de la mascota',
    code: 'FORBIDDEN_ROLE',
    detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Mascota no encontrada (PET_NOT_FOUND) o dispositivo inexistente/no atribuible a la cuenta (DEVICE_NOT_FOUND)',
    code: 'DEVICE_NOT_FOUND',
    detail: 'El dispositivo indicado no fue encontrado o no está disponible para tu cuenta.',
  })
  @ApiProblemResponse({
    status: HttpStatus.CONFLICT,
    description:
      'La mascota ya posee otro dispositivo (PET_ALREADY_HAS_DEVICE) o el dispositivo ya está vinculado a otra mascota (DEVICE_ALREADY_LINKED)',
    code: 'DEVICE_ALREADY_LINKED',
    detail: 'El dispositivo indicado ya se encuentra vinculado a otra mascota.',
  })
  @ApiOvenbirdProblemResponses()
  async linkDevice(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: LinkDeviceDTO,
  ): Promise<PetResponseDTO> {
    return this.deviceService.linkToPet(petId, user.id, dto.deviceId);
  }

  @Delete('pets/:petId/device')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, PetRoleGuard)
  @RequirePetRoles(PetRole.OWNER)
  @ApiOperation({ summary: 'Desvincula el dispositivo de una mascota (solo owner)' })
  @ApiNoContentResponse({ description: 'Dispositivo desvinculado correctamente' })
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
  async unlinkDevice(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<void> {
    await this.deviceService.unlinkFromPet(petId, user.id);
  }

  @Post('embed-token')
  @HttpCode(HttpStatus.OK)
  @Header('Cache-Control', 'no-store')
  @ApiOperation({
    summary:
      'Emite un token de embebido corto de Ovenbird autorizado únicamente para los dispositivos accesibles del usuario (propios y compartidos vigentes)',
  })
  @ApiOkResponse({ type: EmbedTokenDTO })
  @ApiValidationProblemResponse('Parámetros de solicitud de embed-token inválidos', [
    { field: 'ttlS', message: 'ttlS must not be less than 30' },
  ])
  @ApiProblemResponse({
    status: HttpStatus.FORBIDDEN,
    description:
      'Alguno de los dispositivos no está autorizado para el usuario o la vigencia restante del acceso compartido es insuficiente',
    code: 'FORBIDDEN_DEVICE',
    detail: 'Alguno de los dispositivos solicitados no está autorizado para tu cuenta.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description: 'La mascota indicada en petId no existe o el usuario no tiene acceso vigente',
    code: 'PET_NOT_FOUND',
    detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  })
  @ApiProblemResponse({
    status: HttpStatus.CONFLICT,
    description: 'La mascota o la cuenta no poseen dispositivos vinculados para mostrar en el mapa',
    code: 'NO_LINKED_DEVICES',
    detail: 'No tienes mascotas con dispositivos vinculados para mostrar en el mapa.',
  })
  @ApiOvenbirdProblemResponses({
    includeValidation: true,
    badGatewayCode: 'OVENBIRD_INVALID_EMBED_TOKEN',
    badGatewayDetail: 'Ovenbird devolvió un token sin una vigencia válida.',
  })
  async createEmbedToken(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: EmbedTokenRequestDTO,
  ): Promise<EmbedTokenDTO> {
    return this.deviceService.issueEmbedToken(user.id, dto ?? {});
  }

  @Post('pets/:petId/commands')
  @HttpCode(HttpStatus.ACCEPTED)
  @UseGuards(JwtAuthGuard, PetRoleGuard)
  @RequirePetRoles(PetRole.OWNER, PetRole.CAREGIVER)
  @ApiExtension('x-variant', 'sharing-roles')
  @ApiOperation({
    summary:
      'Envía un comando (find_me o report_interval_s) al collar vinculado validando rol owner o caregiver vigente',
  })
  @ApiAcceptedResponse({ type: CommandAcceptedDTO })
  @ApiValidationProblemResponse('Comando, valor, ttlS o identificador petId inválidos', [
    { field: 'command', message: 'command must be one of the following values: find_me, report_interval_s' },
  ])
  @ApiProblemResponse({
    status: HttpStatus.FORBIDDEN,
    description: 'El rol actual (por ejemplo, viewer) no habilita el envío de comandos',
    code: 'FORBIDDEN_ROLE',
    detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
  })
  @ApiProblemResponse({
    status: HttpStatus.NOT_FOUND,
    description:
      'Mascota inexistente/sin acceso vigente (PET_NOT_FOUND) o dispositivo no encontrado en Ovenbird (DEVICE_NOT_FOUND)',
    code: 'PET_NOT_FOUND',
    detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
  })
  @ApiProblemResponse({
    status: HttpStatus.CONFLICT,
    description: 'La mascota no tiene un dispositivo vinculado para recibir comandos',
    code: 'PET_WITHOUT_DEVICE',
    detail: 'La mascota no tiene un dispositivo vinculado para recibir comandos.',
  })
  @ApiOvenbirdProblemResponses({ includeValidation: true })
  async sendCommand(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SendCommandDTO,
  ): Promise<CommandAcceptedDTO> {
    return this.deviceService.sendCommand(petId, user.id, dto);
  }
}
