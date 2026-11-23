import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { PET_REPOSITORY, SHARING_REPOSITORY } from '../common/constants/injection-tokens';
import { PetRole } from '../common/enums/pet-role.enum';
import { ProblemException } from '../common/errors/problem.exception';
import { ISharingRepository } from '../sharing/repositories/sharing.repository.interface';
import { SharingService } from '../sharing/sharing.service';
import { CreatePetDTO } from './dto/create-pet.dto';
import { PaginatedPetsResponseDTO, PetResponseDTO } from './dto/pet-response.dto';
import {
  PaginatedSharedPetsResponseDTO,
  SharedPetResponseDTO,
} from './dto/shared-pet-response.dto';
import { UpdatePetDTO } from './dto/update-pet.dto';
import { PetEntity } from './entities/pet.entity';
import { IPetRepository, UpdatePetInput } from './repositories/pet.repository.interface';

export function toPetResponse(pet: PetEntity, role: PetRole): PetResponseDTO {
  return {
    id: pet.id,
    name: pet.name,
    species: pet.species,
    breed: pet.breed ?? null,
    birthDate: pet.birthDate ?? null,
    photoUrl: pet.photoUrl ?? null,
    deviceId: pet.deviceId ?? null,
    createdAt: pet.createdAt.toISOString(),
    updatedAt: pet.updatedAt.toISOString(),
    role,
  };
}

@Injectable()
export class PetService {
  constructor(
    @Inject(PET_REPOSITORY)
    private readonly petRepo: IPetRepository,
    @Inject(SHARING_REPOSITORY)
    private readonly sharingRepo: ISharingRepository,
    private readonly sharingService: SharingService,
  ) {}

  async findAccessibleByUser(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedPetsResponseDTO> {
    const now = new Date();
    const { items, total } = await this.petRepo.findAccessibleByUser(userId, page, limit, now);

    return {
      data: items.map(({ pet, role }) => toPetResponse(pet, role)),
      meta: { page, limit, total },
    };
  }

  async findSharedWithUser(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedSharedPetsResponseDTO> {
    const now = new Date();
    const activeShares = await this.sharingRepo.findActiveForUser(userId, now);
    const total = activeShares.length;
    const start = (page - 1) * limit;
    const paged = activeShares.slice(start, start + limit);

    const data: SharedPetResponseDTO[] = [];
    for (const share of paged) {
      const pet = share.pet ?? (await this.petRepo.findById(share.petId));
      if (!pet) {
        continue;
      }
      data.push({
        ...toPetResponse(pet, share.role as unknown as PetRole),
        shareId: share.id,
        expiresAt: share.expiresAt ? share.expiresAt.toISOString() : null,
        ownerName: pet.owner?.name,
        ownerEmail: pet.owner?.email,
      });
    }

    return {
      data,
      meta: { page, limit, total },
    };
  }

  async findByIdForUser(petId: string, userId: string): Promise<PetResponseDTO> {
    const role = await this.sharingService.resolveEffectiveRole(userId, petId, new Date());
    if (!role) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    const pet = await this.petRepo.findById(petId);
    if (!pet) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    return toPetResponse(pet, role);
  }

  async create(ownerId: string, dto: CreatePetDTO): Promise<PetResponseDTO> {
    const pet = await this.petRepo.create({
      ownerId,
      name: dto.name.trim(),
      species: dto.species.trim(),
      breed: this.normalizeOptionalString(dto.breed),
      birthDate: this.normalizeOptionalString(dto.birthDate),
      photoUrl: this.normalizeOptionalString(dto.photoUrl),
    });

    return toPetResponse(pet, PetRole.OWNER);
  }

  async update(petId: string, userId: string, dto: UpdatePetDTO): Promise<PetResponseDTO> {
    await this.sharingService.assertPermission(userId, petId, [PetRole.OWNER]);

    const patch: UpdatePetInput = {};
    if (dto.name !== undefined) {
      patch.name = dto.name.trim();
    }
    if (dto.species !== undefined) {
      patch.species = dto.species.trim();
    }
    if (dto.breed !== undefined) {
      patch.breed = this.normalizeOptionalString(dto.breed);
    }
    if (dto.birthDate !== undefined) {
      patch.birthDate = this.normalizeOptionalString(dto.birthDate);
    }
    if (dto.photoUrl !== undefined) {
      patch.photoUrl = this.normalizeOptionalString(dto.photoUrl);
    }

    const updated = await this.petRepo.update(petId, patch);
    if (!updated) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    return toPetResponse(updated, PetRole.OWNER);
  }

  async delete(petId: string, userId: string): Promise<void> {
    await this.sharingService.assertPermission(userId, petId, [PetRole.OWNER]);
    await this.petRepo.unlinkAndDelete(petId);
  }

  private normalizeOptionalString(value?: string | null): string | null {
    if (value === undefined || value === null) {
      return null;
    }
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
  }
}
