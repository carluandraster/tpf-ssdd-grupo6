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
@UseGuards(JwtAuthGuard)
@Controller()
export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  @Post('pairing-codes')
  @ApiOperation({
    summary: 'Genera un código de emparejamiento en Ovenbird IoT Cloud para vincular una unidad BLE',
  })
  @ApiCreatedResponse({ type: PairingCodeDTO })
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
  @ApiNoContentResponse()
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
  async sendCommand(
    @Param('petId') petId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: SendCommandDTO,
  ): Promise<CommandAcceptedDTO> {
    return this.deviceService.sendCommand(petId, user.id, dto);
  }
}
