import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { isUuid } from '../../common/utils/uuid.util';
import { UserEntity } from '../entities/user.entity';
import { CreateUserInput, IUserRepository } from './user.repository.interface';

@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private readonly repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    if (!isUuid(id)) {
      return null;
    }
    return this.repo.findOne({ where: { id } });
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    return this.repo.findOne({ where: { email: email.trim().toLowerCase() } });
  }

  async create(input: CreateUserInput): Promise<UserEntity> {
    const entity = this.repo.create({
      email: input.email.trim().toLowerCase(),
      name: input.name.trim(),
      phone: input.phone,
      passwordHash: input.passwordHash,
      active: true,
    });
    return this.repo.save(entity);
  }
}
