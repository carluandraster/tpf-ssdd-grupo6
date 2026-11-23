import 'reflect-metadata';
import { DataSource } from 'typeorm';
import { UserEntity } from '../auth/entities/user.entity';
import { PairingCodeEntity } from '../devices/entities/pairing-code.entity';
import { PetEntity } from '../pets/entities/pet.entity';
import { PetShareEntity } from '../sharing/entities/pet-share.entity';
import { InitialSchema1700000000000 } from './migrations/1700000000000-InitialSchema';

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [UserEntity, PetEntity, PetShareEntity, PairingCodeEntity],
  migrations: [InitialSchema1700000000000],
  synchronize: false,
});
