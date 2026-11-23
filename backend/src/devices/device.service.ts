import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import {
  OVENBIRD_GATEWAY,
  PAIRING_CODE_REPOSITORY,
  PET_REPOSITORY,
} from '../common/constants/injection-tokens';
import { PetRole } from '../common/enums/pet-role.enum';
import { ProblemException } from '../common/errors/problem.exception';
import {
  IOvenbirdGateway,
  OvenbirdDeviceRecord,
} from '../ovenbird/ovenbird.gateway.interface';
import { PetResponseDTO } from '../pets/dto/pet-response.dto';
import { toPetResponse } from '../pets/pet.service';
import { IPetRepository } from '../pets/repositories/pet.repository.interface';
import { SharingService } from '../sharing/sharing.service';
import { CommandAcceptedDTO } from './dto/command-accepted.dto';
import { CreatePairingCodeDTO } from './dto/create-pairing-code.dto';
import { DeviceDTO, PaginatedDevicesResponseDTO } from './dto/device.dto';
import { EmbedTokenRequestDTO } from './dto/embed-token-request.dto';
import { EmbedTokenDTO } from './dto/embed-token.dto';
import { PairingCodeDTO } from './dto/pairing-code.dto';
import { SendCommandDTO } from './dto/send-command.dto';
import { PairingCodeEntity } from './entities/pairing-code.entity';
import { IPairingCodeRepository } from './repositories/pairing-code.repository.interface';

const DEFAULT_EMBED_TTL_S = 900;
const MAX_EMBED_DEVICES = 50;
const PAIRING_CLOCK_SKEW_MS = 30_000;

@Injectable()
export class DeviceService {
  constructor(
    @Inject(PET_REPOSITORY)
    private readonly petRepo: IPetRepository,
    @Inject(PAIRING_CODE_REPOSITORY)
    private readonly pairingRepo: IPairingCodeRepository,
    @Inject(OVENBIRD_GATEWAY)
    private readonly ovenbirdGateway: IOvenbirdGateway,
    private readonly sharingService: SharingService,
  ) {}

  async createPairingCode(
    userId: string,
    dto: CreatePairingCodeDTO,
  ): Promise<PairingCodeDTO> {
    const label = dto.label?.trim() || undefined;
    const result = await this.ovenbirdGateway.createPairingCode(label);

    await this.pairingRepo.create({
      userId,
      code: result.code,
      label: label ?? null,
      expiresAt: result.expiresAt,
    });

    return {
      code: result.code,
      expiresAt: result.expiresAt.toISOString(),
    };
  }

  async listUserDevices(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedDevicesResponseDTO> {
    const now = new Date();
    const [tenantDevices, linkedPets, userActiveCodes] = await Promise.all([
      this.ovenbirdGateway.listTenantDevices(),
      this.petRepo.findAllLinked(),
      this.pairingRepo.findActiveByUser(userId, now),
    ]);

    const linkedByDeviceId = new Map(
      linkedPets
        .filter((pet): pet is typeof pet & { deviceId: string } => pet.deviceId !== null)
        .map((pet) => [pet.deviceId, pet]),
    );

    const visible: DeviceDTO[] = [];
    for (const device of tenantDevices) {
      const linkedPet = linkedByDeviceId.get(device.deviceId);
      if (linkedPet) {
        if (linkedPet.ownerId === userId) {
          visible.push(this.toDeviceDto(device, linkedPet.id));
        }
        continue;
      }

      if (this.appearedWithinPairingWindows(device.createdAt, userActiveCodes)) {
        visible.push(this.toDeviceDto(device, null));
      }
    }

    const total = visible.length;
    const start = (page - 1) * limit;
    const data = visible.slice(start, start + limit);

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async linkToPet(
    petId: string,
    userId: string,
    rawDeviceId: string,
  ): Promise<PetResponseDTO> {
    const now = new Date();
    await this.sharingService.assertPermission(userId, petId, [PetRole.OWNER], now);

    const deviceId = rawDeviceId.trim();
    const pet = await this.petRepo.findById(petId);
    if (!pet) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    if (pet.deviceId === deviceId) {
      return toPetResponse(pet, PetRole.OWNER);
    }

    if (pet.deviceId !== null) {
      throw new ProblemException({
        status: HttpStatus.CONFLICT,
        code: 'PET_ALREADY_HAS_DEVICE',
        detail: 'La mascota ya posee otro dispositivo vinculado.',
      });
    }

    const existingOwnerPet = await this.petRepo.findByDeviceId(deviceId);
    if (existingOwnerPet && existingOwnerPet.id !== petId) {
      throw new ProblemException({
        status: HttpStatus.CONFLICT,
        code: 'DEVICE_ALREADY_LINKED',
        detail: 'El dispositivo indicado ya se encuentra vinculado a otra mascota.',
      });
    }

    const device = await this.ovenbirdGateway.getDevice(deviceId);
    const userActiveCodes = await this.pairingRepo.findActiveByUser(userId, now);
    if (!this.appearedWithinPairingWindows(device.createdAt, userActiveCodes)) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'DEVICE_NOT_FOUND',
        detail: 'El dispositivo indicado no fue encontrado o no está disponible para tu cuenta.',
      });
    }

    const updated = await this.petRepo.update(petId, { deviceId });
    if (!updated) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    return toPetResponse(updated, PetRole.OWNER);
  }

  async unlinkFromPet(petId: string, userId: string): Promise<void> {
    await this.sharingService.assertPermission(userId, petId, [PetRole.OWNER]);
    await this.petRepo.update(petId, { deviceId: null });
  }

  async issueEmbedToken(
    userId: string,
    dto: EmbedTokenRequestDTO,
  ): Promise<EmbedTokenDTO> {
    const now = new Date();
    let targetDeviceIds: string[];

    if (dto.petId) {
      const role = await this.sharingService.resolveEffectiveRole(userId, dto.petId, now);
      if (!role) {
        throw new ProblemException({
          status: HttpStatus.NOT_FOUND,
          code: 'PET_NOT_FOUND',
          detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
        });
      }

      const pet = await this.petRepo.findById(dto.petId);
      if (!pet) {
        throw new ProblemException({
          status: HttpStatus.NOT_FOUND,
          code: 'PET_NOT_FOUND',
          detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
        });
      }

      if (!pet.deviceId) {
        throw new ProblemException({
          status: HttpStatus.CONFLICT,
          code: 'NO_LINKED_DEVICES',
          detail: 'La mascota indicada no posee un dispositivo vinculado.',
        });
      }

      if (dto.deviceIds && dto.deviceIds.length > 0) {
        const allMatchPet = dto.deviceIds.every((id) => id === pet.deviceId);
        if (!allMatchPet) {
          throw new ProblemException({
            status: HttpStatus.FORBIDDEN,
            code: 'FORBIDDEN_DEVICE',
            detail: 'Alguno de los dispositivos solicitados no pertenece a la mascota autorizada.',
          });
        }
      }

      targetDeviceIds = [pet.deviceId];
    } else {
      const authorizedDeviceIds = await this.petRepo.findAccessibleDeviceIds(userId, now);
      const authorizedSet = new Set(authorizedDeviceIds);

      if (dto.deviceIds && dto.deviceIds.length > 0) {
        const uniqueRequested = Array.from(new Set(dto.deviceIds));
        const hasUnauthorized = uniqueRequested.some((id) => !authorizedSet.has(id));
        if (hasUnauthorized) {
          throw new ProblemException({
            status: HttpStatus.FORBIDDEN,
            code: 'FORBIDDEN_DEVICE',
            detail: 'Alguno de los dispositivos solicitados no está autorizado para tu cuenta.',
          });
        }
        targetDeviceIds = uniqueRequested;
      } else {
        targetDeviceIds = authorizedDeviceIds.slice(0, MAX_EMBED_DEVICES);
      }
    }

    if (targetDeviceIds.length === 0) {
      throw new ProblemException({
        status: HttpStatus.CONFLICT,
        code: 'NO_LINKED_DEVICES',
        detail: 'No tienes mascotas con dispositivos vinculados para mostrar en el mapa.',
      });
    }

    const ttlS = dto.ttlS ?? DEFAULT_EMBED_TTL_S;
    const tokenResult = await this.ovenbirdGateway.createEmbedToken(targetDeviceIds, ttlS);

    return {
      token: tokenResult.token,
      expiresAt: tokenResult.expiresAt.toISOString(),
    };
  }

  async sendCommand(
    petId: string,
    userId: string,
    dto: SendCommandDTO,
  ): Promise<CommandAcceptedDTO> {
    await this.sharingService.assertPermission(userId, petId, [
      PetRole.OWNER,
      PetRole.CAREGIVER,
    ]);

    const pet = await this.petRepo.findById(petId);
    if (!pet) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    if (!pet.deviceId) {
      throw new ProblemException({
        status: HttpStatus.CONFLICT,
        code: 'PET_WITHOUT_DEVICE',
        detail: 'La mascota no tiene un dispositivo vinculado para recibir comandos.',
      });
    }

    const result = await this.ovenbirdGateway.sendCommand(
      pet.deviceId,
      dto.command,
      dto.value,
      dto.ttlS,
    );

    return {
      commandId: result.commandId,
      petId: pet.id,
      deviceId: pet.deviceId,
      command: dto.command,
      value: dto.value,
      status: result.status,
      createdAt: result.createdAt.toISOString(),
      expiresAt: result.expiresAt.toISOString(),
    };
  }

  private appearedWithinPairingWindows(
    deviceCreatedAt: Date,
    codes: PairingCodeEntity[],
  ): boolean {
    return codes.some((code) => this.isTimestampInPairingWindow(deviceCreatedAt, code));
  }

  private isTimestampInPairingWindow(timestamp: Date, code: PairingCodeEntity): boolean {
    const ts = timestamp.getTime();
    const start = code.createdAt.getTime() - PAIRING_CLOCK_SKEW_MS;
    const end = code.expiresAt.getTime();
    return ts >= start && ts <= end;
  }

  private toDeviceDto(device: OvenbirdDeviceRecord, petId: string | null): DeviceDTO {
    return {
      deviceId: device.deviceId,
      name: device.name,
      productId: device.productId,
      online: device.online,
      lastSeenAt: device.lastSeenAt ? device.lastSeenAt.toISOString() : null,
      petId,
    };
  }
}
