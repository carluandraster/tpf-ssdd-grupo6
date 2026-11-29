import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { UserEntity } from '../auth/entities/user.entity';
import { IUserRepository } from '../auth/repositories/user.repository.interface';
import {
  PET_REPOSITORY,
  SHARING_REPOSITORY,
  USER_REPOSITORY,
} from '../common/constants/injection-tokens';
import { PetRole } from '../common/enums/pet-role.enum';
import { ProblemException } from '../common/errors/problem.exception';
import { IPetRepository } from '../pets/repositories/pet.repository.interface';
import { CreateShareDTO } from './dto/create-share.dto';
import { PetShareResponseDTO } from './dto/pet-share-response.dto';
import { UpdateShareDTO } from './dto/update-share.dto';
import { PetShareEntity } from './entities/pet-share.entity';
import { ISharingRepository } from './repositories/sharing.repository.interface';

@Injectable()
export class SharingService {
  constructor(
    @Inject(SHARING_REPOSITORY)
    private readonly sharingRepo: ISharingRepository,
    @Inject(PET_REPOSITORY)
    private readonly petRepo: IPetRepository,
    @Inject(USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
  ) {}

  async resolveEffectiveAccess(
    userId: string,
    petId: string,
    now: Date = new Date(),
  ): Promise<{ role: PetRole; expiresAt: Date | null } | null> {
    const pet = await this.petRepo.findById(petId);
    if (!pet) {
      return null;
    }

    if (pet.ownerId === userId) {
      return { role: PetRole.OWNER, expiresAt: null };
    }

    const share = await this.sharingRepo.findActiveByPetAndUser(petId, userId, now);
    if (!share || !share.isActiveAt(now)) {
      return null;
    }

    return { role: share.role as unknown as PetRole, expiresAt: share.expiresAt };
  }

  async resolveEffectiveRole(
    userId: string,
    petId: string,
    now: Date = new Date(),
  ): Promise<PetRole | null> {
    const access = await this.resolveEffectiveAccess(userId, petId, now);
    return access?.role ?? null;
  }

  async assertPermission(
    userId: string,
    petId: string,
    allowedRoles: PetRole[],
    now: Date = new Date(),
  ): Promise<PetRole> {
    const role = await this.resolveEffectiveRole(userId, petId, now);
    if (!role) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    if (!allowedRoles.includes(role)) {
      throw new ProblemException({
        status: HttpStatus.FORBIDDEN,
        code: 'FORBIDDEN_ROLE',
        detail: 'Tu rol actual sobre esta mascota no habilita la operación solicitada.',
      });
    }

    return role;
  }

  async listShares(petId: string, ownerId: string): Promise<PetShareResponseDTO[]> {
    await this.assertPermission(ownerId, petId, [PetRole.OWNER]);
    const shares = await this.sharingRepo.findByPet(petId);
    return shares.map((share) => this.toShareResponse(share));
  }

  async createShare(
    petId: string,
    ownerId: string,
    dto: CreateShareDTO,
  ): Promise<PetShareResponseDTO> {
    const now = new Date();
    await this.assertPermission(ownerId, petId, [PetRole.OWNER], now);

    if (!dto.targetEmail && !dto.targetUserId) {
      throw new ProblemException({
        status: HttpStatus.BAD_REQUEST,
        code: 'VALIDATION_ERROR',
        detail: 'Debes indicar targetEmail o targetUserId para compartir la mascota.',
        errors: [
          {
            field: 'targetEmail',
            message: 'Se requiere targetEmail o targetUserId',
          },
        ],
      });
    }

    const expiresAt = this.parseFutureExpiration(dto.expiresAt, now);
    const targetUser = await this.resolveTargetUser(dto);

    if (targetUser.id === ownerId) {
      throw new ProblemException({
        status: HttpStatus.BAD_REQUEST,
        code: 'CANNOT_SHARE_WITH_OWNER',
        detail: 'No es posible crear un acceso compartido para el propio dueño de la mascota.',
      });
    }

    const existing = await this.sharingRepo.findNonRevokedByPetAndUser(petId, targetUser.id);
    if (existing) {
      if (existing.isActiveAt(now)) {
        throw new ProblemException({
          status: HttpStatus.CONFLICT,
          code: 'SHARE_ALREADY_EXISTS',
          detail: 'La mascota ya se encuentra compartida de forma vigente con ese usuario.',
        });
      }
      await this.sharingRepo.revoke(existing.id, now);
    }

    const saved = await this.sharingRepo.save({
      petId,
      userId: targetUser.id,
      role: dto.role,
      expiresAt,
      revoked: false,
      revokedAt: null,
    });

    return this.toShareResponse(saved, targetUser);
  }

  async updateShare(
    petId: string,
    shareId: string,
    ownerId: string,
    dto: UpdateShareDTO,
  ): Promise<PetShareResponseDTO> {
    const now = new Date();
    await this.assertPermission(ownerId, petId, [PetRole.OWNER], now);

    const existing = await this.sharingRepo.findById(shareId);
    if (!existing || existing.petId !== petId || existing.revoked) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'SHARE_NOT_FOUND',
        detail: 'El acceso compartido solicitado no existe o ya fue revocado.',
      });
    }

    const nextExpiresAt =
      dto.expiresAt !== undefined
        ? this.parseFutureExpiration(dto.expiresAt, now)
        : existing.expiresAt;

    const updated = await this.sharingRepo.updateIfNotRevoked(existing.id, petId, {
      role: dto.role ?? existing.role,
      expiresAt: nextExpiresAt,
    });
    if (!updated) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'SHARE_NOT_FOUND',
        detail: 'El acceso compartido solicitado no existe o ya fue revocado.',
      });
    }

    return this.toShareResponse(updated);
  }

  async revokeShare(petId: string, shareId: string, ownerId: string): Promise<void> {
    const now = new Date();
    await this.assertPermission(ownerId, petId, [PetRole.OWNER], now);

    const existing = await this.sharingRepo.findById(shareId);
    if (!existing || existing.petId !== petId || existing.revoked) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'SHARE_NOT_FOUND',
        detail: 'El acceso compartido solicitado no existe o ya fue revocado.',
      });
    }

    await this.sharingRepo.revoke(existing.id, now);
  }

  private async resolveTargetUser(dto: CreateShareDTO): Promise<UserEntity> {
    let userByEmail: UserEntity | null = null;
    let userById: UserEntity | null = null;

    if (dto.targetEmail) {
      userByEmail = await this.userRepo.findByEmail(dto.targetEmail.trim().toLowerCase());
    }
    if (dto.targetUserId) {
      userById = await this.userRepo.findById(dto.targetUserId.trim());
    }

    if (dto.targetEmail && dto.targetUserId) {
      if (!userByEmail || !userById || userByEmail.id !== userById.id) {
        throw new ProblemException({
          status: HttpStatus.BAD_REQUEST,
          code: 'VALIDATION_ERROR',
          detail: 'targetEmail y targetUserId no corresponden al mismo usuario.',
        });
      }
      return userById;
    }

    const target = userByEmail ?? userById;
    if (!target || !target.active) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'USER_NOT_FOUND',
        detail: 'El usuario destinatario indicado no se encuentra registrado.',
      });
    }
    return target;
  }

  private parseFutureExpiration(raw: string | null | undefined, now: Date): Date | null {
    if (raw === undefined || raw === null) {
      return null;
    }

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime()) || parsed.getTime() <= now.getTime()) {
      throw new ProblemException({
        status: HttpStatus.BAD_REQUEST,
        code: 'INVALID_EXPIRATION',
        detail: 'La fecha de expiración (expiresAt) debe ser una fecha ISO 8601 futura.',
        errors: [
          {
            field: 'expiresAt',
            message: 'Debe ser una fecha posterior a la hora actual',
          },
        ],
      });
    }

    return parsed;
  }

  private toShareResponse(share: PetShareEntity, fallbackUser?: UserEntity): PetShareResponseDTO {
    const user = share.user ?? fallbackUser;
    return {
      id: share.id,
      petId: share.petId,
      userId: share.userId,
      userEmail: user?.email ?? '',
      ...(user?.name ? { userName: user.name } : {}),
      role: share.role,
      expiresAt: share.expiresAt ? share.expiresAt.toISOString() : null,
      createdAt: share.createdAt.toISOString(),
    };
  }
}
