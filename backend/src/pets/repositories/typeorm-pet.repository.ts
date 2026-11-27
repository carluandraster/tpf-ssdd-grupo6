import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Not, Repository } from 'typeorm';
import { PetRole } from '../../common/enums/pet-role.enum';
import { isUuid } from '../../common/utils/uuid.util';
import { PetShareEntity } from '../../sharing/entities/pet-share.entity';
import { PetEntity } from '../entities/pet.entity';
import {
  AccessiblePetRecord,
  CreatePetInput,
  IPetRepository,
  UpdatePetInput,
} from './pet.repository.interface';

@Injectable()
export class TypeOrmPetRepository implements IPetRepository {
  constructor(
    @InjectRepository(PetEntity)
    private readonly repo: Repository<PetEntity>,
  ) {}

  async findById(id: string): Promise<PetEntity | null> {
    if (!isUuid(id)) {
      return null;
    }
    return this.repo.findOne({ where: { id } });
  }

  async findByDeviceId(deviceId: string): Promise<PetEntity | null> {
    return this.repo.findOne({ where: { deviceId } });
  }

  async findAllLinked(): Promise<PetEntity[]> {
    return this.repo.find({ where: { deviceId: Not(IsNull()) } });
  }

  async findAccessibleByUser(
    userId: string,
    page: number,
    limit: number,
    now: Date,
  ): Promise<{ items: AccessiblePetRecord[]; total: number }> {
    if (!isUuid(userId)) {
      return { items: [], total: 0 };
    }

    const baseQb = this.repo
      .createQueryBuilder('pet')
      .leftJoin(
        PetShareEntity,
        'share',
        'share.pet_id = pet.id AND share.user_id = :userId AND share.revoked = false AND (share.expires_at IS NULL OR share.expires_at > :now)',
        { userId, now },
      )
      .where('pet.owner_id = :userId OR share.id IS NOT NULL', { userId });

    const total = await baseQb.getCount();
    if (total === 0) {
      return { items: [], total: 0 };
    }

    const offset = (page - 1) * limit;
    const rawAndEntities = await baseQb
      .addSelect('share.role', 'share_role')
      // La paginación con joins resuelve los metadatos por propiedad de entidad.
      .orderBy('pet.createdAt', 'DESC')
      .addOrderBy('pet.id', 'DESC')
      .skip(offset)
      .take(limit)
      .getRawAndEntities();

    const items: AccessiblePetRecord[] = rawAndEntities.entities.map((pet, index) => {
      const rawRow = rawAndEntities.raw[index] as { share_role?: string | null } | undefined;
      const role: PetRole =
        pet.ownerId === userId
          ? PetRole.OWNER
          : ((rawRow?.share_role as PetRole | undefined) ?? PetRole.VIEWER);
      return { pet, role };
    });

    return { items, total };
  }

  async findAccessibleDeviceIds(userId: string, now: Date): Promise<string[]> {
    if (!isUuid(userId)) {
      return [];
    }

    const rows = await this.repo
      .createQueryBuilder('pet')
      .select('DISTINCT pet.device_id', 'deviceId')
      .leftJoin(
        PetShareEntity,
        'share',
        'share.pet_id = pet.id AND share.user_id = :userId AND share.revoked = false AND (share.expires_at IS NULL OR share.expires_at > :now)',
        { userId, now },
      )
      .where('pet.device_id IS NOT NULL')
      .andWhere('(pet.owner_id = :userId OR share.id IS NOT NULL)', { userId })
      .getRawMany<{ deviceId: string }>();

    return rows.map((row) => row.deviceId).filter((id): id is string => Boolean(id));
  }

  async create(input: CreatePetInput): Promise<PetEntity> {
    const entity = this.repo.create({
      ownerId: input.ownerId,
      name: input.name,
      species: input.species,
      breed: input.breed,
      birthDate: input.birthDate,
      photoUrl: input.photoUrl,
      deviceId: null,
    });
    return this.repo.save(entity);
  }

  async update(id: string, data: UpdatePetInput): Promise<PetEntity | null> {
    if (!isUuid(id)) {
      return null;
    }
    const existing = await this.repo.findOne({ where: { id } });
    if (!existing) {
      return null;
    }
    Object.assign(existing, data);
    return this.repo.save(existing);
  }

  async unlinkAndDelete(id: string): Promise<void> {
    if (!isUuid(id)) {
      return;
    }
    await this.repo.manager.transaction(async (manager) => {
      const petRepo = manager.getRepository(PetEntity);
      const pet = await petRepo.findOne({ where: { id } });
      if (!pet) {
        return;
      }
      if (pet.deviceId !== null) {
        pet.deviceId = null;
        await petRepo.save(pet);
      }
      await petRepo.delete({ id });
    });
  }
}
