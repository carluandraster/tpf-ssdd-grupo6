import { PetRole } from '../../common/enums/pet-role.enum';
import { PetEntity } from '../entities/pet.entity';

export interface CreatePetInput {
  ownerId: string;
  name: string;
  species: string;
  breed: string | null;
  birthDate: string | null;
  photoUrl: string | null;
}

export interface UpdatePetInput {
  name?: string;
  species?: string;
  breed?: string | null;
  birthDate?: string | null;
  photoUrl?: string | null;
  deviceId?: string | null;
}

export interface AccessiblePetRecord {
  pet: PetEntity;
  role: PetRole;
}

export interface IPetRepository {
  findById(id: string): Promise<PetEntity | null>;
  findByDeviceId(deviceId: string): Promise<PetEntity | null>;
  findAllLinked(): Promise<PetEntity[]>;
  findAccessibleByUser(
    userId: string,
    page: number,
    limit: number,
    now: Date,
  ): Promise<{ items: AccessiblePetRecord[]; total: number }>;
  findAccessibleDeviceIds(userId: string, now: Date): Promise<string[]>;
  create(input: CreatePetInput): Promise<PetEntity>;
  update(id: string, data: UpdatePetInput): Promise<PetEntity | null>;
  unlinkAndDelete(id: string): Promise<void>;
}
