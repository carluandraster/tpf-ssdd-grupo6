import { ShareablePetRole } from '../../common/enums/pet-role.enum';
import { PetShareEntity } from '../entities/pet-share.entity';

export interface SavePetShareInput {
  id?: string;
  petId: string;
  userId: string;
  role: ShareablePetRole;
  expiresAt: Date | null;
  revoked?: boolean;
  revokedAt?: Date | null;
}

export interface UpdatePetShareInput {
  role: ShareablePetRole;
  expiresAt: Date | null;
}

export interface ISharingRepository {
  findById(shareId: string): Promise<PetShareEntity | null>;
  findActiveByPetAndUser(petId: string, userId: string, now: Date): Promise<PetShareEntity | null>;
  findNonRevokedByPetAndUser(petId: string, userId: string): Promise<PetShareEntity | null>;
  findByPet(petId: string): Promise<PetShareEntity[]>;
  findActiveForUser(userId: string, now: Date): Promise<PetShareEntity[]>;
  save(input: SavePetShareInput): Promise<PetShareEntity>;
  updateIfNotRevoked(
    shareId: string,
    petId: string,
    input: UpdatePetShareInput,
  ): Promise<PetShareEntity | null>;
  revoke(shareId: string, revokedAt: Date): Promise<void>;
}
