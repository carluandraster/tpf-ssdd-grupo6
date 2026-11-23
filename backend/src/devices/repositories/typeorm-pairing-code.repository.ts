import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MoreThanOrEqual, Repository } from 'typeorm';
import { isUuid } from '../../common/utils/uuid.util';
import { PairingCodeEntity } from '../entities/pairing-code.entity';
import {
  CreatePairingCodeRecordInput,
  IPairingCodeRepository,
} from './pairing-code.repository.interface';

@Injectable()
export class TypeOrmPairingCodeRepository implements IPairingCodeRepository {
  constructor(
    @InjectRepository(PairingCodeEntity)
    private readonly repo: Repository<PairingCodeEntity>,
  ) {}

  async create(input: CreatePairingCodeRecordInput): Promise<PairingCodeEntity> {
    const entity = this.repo.create({
      userId: input.userId,
      code: input.code,
      label: input.label,
      expiresAt: input.expiresAt,
    });
    return this.repo.save(entity);
  }

  async findActiveByUser(userId: string, now: Date): Promise<PairingCodeEntity[]> {
    if (!isUuid(userId)) {
      return [];
    }
    return this.repo.find({
      where: {
        userId,
        expiresAt: MoreThanOrEqual(now),
      },
      order: { createdAt: 'DESC' },
    });
  }
}
