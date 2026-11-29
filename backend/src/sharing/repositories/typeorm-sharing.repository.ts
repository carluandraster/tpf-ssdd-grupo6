import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUuid } from '../../common/utils/uuid.util';
import { PetShareEntity } from '../entities/pet-share.entity';
import {
  ISharingRepository,
  SavePetShareInput,
  UpdatePetShareInput,
} from './sharing.repository.interface';

@Injectable()
export class TypeOrmSharingRepository implements ISharingRepository {
  constructor(
    @InjectRepository(PetShareEntity)
    private readonly repo: Repository<PetShareEntity>,
  ) {}

  async findById(shareId: string): Promise<PetShareEntity | null> {
    if (!isUuid(shareId)) {
      return null;
    }
    return this.repo.findOne({
      where: { id: shareId },
      relations: { user: true },
    });
  }

  async findActiveByPetAndUser(
    petId: string,
    userId: string,
    now: Date,
  ): Promise<PetShareEntity | null> {
    if (!isUuid(petId) || !isUuid(userId)) {
      return null;
    }

    return this.repo
      .createQueryBuilder('share')
      .where('share.pet_id = :petId', { petId })
      .andWhere('share.user_id = :userId', { userId })
      .andWhere('share.revoked = false')
      .andWhere('(share.expires_at IS NULL OR share.expires_at > :now)', { now })
      .getOne();
  }

  async findNonRevokedByPetAndUser(petId: string, userId: string): Promise<PetShareEntity | null> {
    if (!isUuid(petId) || !isUuid(userId)) {
      return null;
    }
    return this.repo.findOne({
      where: { petId, userId, revoked: false },
      relations: { user: true },
    });
  }

  async findByPet(petId: string): Promise<PetShareEntity[]> {
    if (!isUuid(petId)) {
      return [];
    }
    return this.repo.find({
      where: { petId, revoked: false },
      relations: { user: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findActiveForUser(userId: string, now: Date): Promise<PetShareEntity[]> {
    if (!isUuid(userId)) {
      return [];
    }

    return this.repo
      .createQueryBuilder('share')
      .innerJoinAndSelect('share.pet', 'pet')
      .leftJoinAndSelect('pet.owner', 'owner')
      .where('share.user_id = :userId', { userId })
      .andWhere('share.revoked = false')
      .andWhere('(share.expires_at IS NULL OR share.expires_at > :now)', { now })
      .orderBy('share.created_at', 'DESC')
      .getMany();
  }

  async save(input: SavePetShareInput): Promise<PetShareEntity> {
    const entity = input.id
      ? Object.assign(
          (await this.repo.findOne({ where: { id: input.id }, relations: { user: true } })) ??
            this.repo.create(),
          input,
        )
      : this.repo.create({
          petId: input.petId,
          userId: input.userId,
          role: input.role,
          expiresAt: input.expiresAt,
          revoked: input.revoked ?? false,
          revokedAt: input.revokedAt ?? null,
        });

    const saved = await this.repo.save(entity);
    const hydrated = await this.repo.findOne({
      where: { id: saved.id },
      relations: { user: true },
    });
    return hydrated ?? saved;
  }

  async updateIfNotRevoked(
    shareId: string,
    petId: string,
    input: UpdatePetShareInput,
  ): Promise<PetShareEntity | null> {
    if (!isUuid(shareId) || !isUuid(petId)) {
      return null;
    }

    const result = await this.repo.update(
      { id: shareId, petId, revoked: false },
      { role: input.role, expiresAt: input.expiresAt },
    );
    if (result.affected !== 1) {
      return null;
    }

    return this.findById(shareId);
  }

  async revoke(shareId: string, revokedAt: Date): Promise<void> {
    if (!isUuid(shareId)) {
      return;
    }
    await this.repo.update({ id: shareId }, { revoked: true, revokedAt });
  }
}
