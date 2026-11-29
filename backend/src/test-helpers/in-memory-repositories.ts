import { randomUUID } from 'crypto';
import { UserEntity } from '../auth/entities/user.entity';
import { CreateUserInput, IUserRepository } from '../auth/repositories/user.repository.interface';
import { PetRole } from '../common/enums/pet-role.enum';
import { PairingCodeEntity } from '../devices/entities/pairing-code.entity';
import {
  CreatePairingCodeRecordInput,
  IPairingCodeRepository,
} from '../devices/repositories/pairing-code.repository.interface';
import { PetEntity } from '../pets/entities/pet.entity';
import {
  AccessiblePetRecord,
  CreatePetInput,
  IPetRepository,
  UpdatePetInput,
} from '../pets/repositories/pet.repository.interface';
import { PetShareEntity } from '../sharing/entities/pet-share.entity';
import {
  ISharingRepository,
  SavePetShareInput,
  UpdatePetShareInput,
} from '../sharing/repositories/sharing.repository.interface';

export function appSetupTestHelpers() {
  const users = new Map<string, UserEntity>();
  const pets = new Map<string, PetEntity>();
  const shares = new Map<string, PetShareEntity>();
  const pairingCodes: PairingCodeEntity[] = [];

  const userRepo: IUserRepository = {
    async findById(id: string) {
      return users.get(id) ?? null;
    },
    async findByEmail(email: string) {
      const target = email.trim().toLowerCase();
      for (const u of users.values()) {
        if (u.email === target) return u;
      }
      return null;
    },
    async create(input: CreateUserInput) {
      const now = new Date();
      const user: UserEntity = {
        id: randomUUID(),
        email: input.email,
        name: input.name,
        phone: input.phone,
        passwordHash: input.passwordHash,
        active: true,
        createdAt: now,
        updatedAt: now,
      };
      users.set(user.id, user);
      return user;
    },
  };

  const sharingRepo: ISharingRepository = {
    async findById(shareId: string) {
      const found = shares.get(shareId);
      if (!found) return null;
      found.user = users.get(found.userId);
      return found;
    },
    async findActiveByPetAndUser(petId: string, userId: string, now: Date) {
      for (const s of shares.values()) {
        if (s.petId === petId && s.userId === userId && s.isActiveAt(now)) {
          s.user = users.get(s.userId);
          return s;
        }
      }
      return null;
    },
    async findNonRevokedByPetAndUser(petId: string, userId: string) {
      for (const s of shares.values()) {
        if (s.petId === petId && s.userId === userId && !s.revoked) {
          s.user = users.get(s.userId);
          return s;
        }
      }
      return null;
    },
    async findByPet(petId: string) {
      return Array.from(shares.values())
        .filter((s) => s.petId === petId && !s.revoked)
        .map((s) => {
          s.user = users.get(s.userId);
          return s;
        });
    },
    async findActiveForUser(userId: string, now: Date) {
      return Array.from(shares.values())
        .filter((s) => s.userId === userId && s.isActiveAt(now))
        .map((s) => {
          const pet = pets.get(s.petId);
          if (pet) {
            pet.owner = users.get(pet.ownerId);
          }
          s.pet = pet;
          s.user = users.get(s.userId);
          return s;
        });
    },
    async save(input: SavePetShareInput) {
      const now = new Date();
      const existing = input.id ? shares.get(input.id) : undefined;
      const entity = existing ?? new PetShareEntity();
      Object.assign(entity, {
        id: existing?.id ?? randomUUID(),
        petId: input.petId,
        userId: input.userId,
        role: input.role,
        expiresAt: input.expiresAt,
        revoked: input.revoked ?? false,
        revokedAt: input.revokedAt ?? null,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
        user: users.get(input.userId),
      });
      shares.set(entity.id, entity);
      return entity;
    },
    async updateIfNotRevoked(shareId: string, petId: string, input: UpdatePetShareInput) {
      const share = shares.get(shareId);
      if (!share || share.petId !== petId || share.revoked) return null;
      share.role = input.role;
      share.expiresAt = input.expiresAt;
      share.updatedAt = new Date();
      share.user = users.get(share.userId);
      return share;
    },
    async revoke(shareId: string, revokedAt: Date) {
      const s = shares.get(shareId);
      if (s) {
        s.revoked = true;
        s.revokedAt = revokedAt;
      }
    },
  };

  const petRepo: IPetRepository = {
    async findById(id: string) {
      return pets.get(id) ?? null;
    },
    async findByDeviceId(deviceId: string) {
      for (const p of pets.values()) {
        if (p.deviceId === deviceId) return p;
      }
      return null;
    },
    async findAllLinked() {
      return Array.from(pets.values()).filter((p) => p.deviceId !== null);
    },
    async findAccessibleByUser(userId: string, page: number, limit: number, now: Date) {
      const records: AccessiblePetRecord[] = [];
      for (const p of pets.values()) {
        if (p.ownerId === userId) {
          records.push({ pet: p, role: PetRole.OWNER });
          continue;
        }
        const share = await sharingRepo.findActiveByPetAndUser(p.id, userId, now);
        if (share) {
          records.push({ pet: p, role: share.role as unknown as PetRole });
        }
      }
      const start = (page - 1) * limit;
      return {
        items: records.slice(start, start + limit),
        total: records.length,
      };
    },
    async findAccessibleDeviceIds(userId: string, now: Date) {
      const { items } = await petRepo.findAccessibleByUser(userId, 1, 1000, now);
      return Array.from(
        new Set(items.map((item) => item.pet.deviceId).filter((id): id is string => Boolean(id))),
      );
    },
    async create(input: CreatePetInput) {
      const now = new Date();
      const pet: PetEntity = {
        id: randomUUID(),
        ownerId: input.ownerId,
        name: input.name,
        species: input.species,
        breed: input.breed,
        birthDate: input.birthDate,
        photoUrl: input.photoUrl,
        deviceId: null,
        createdAt: now,
        updatedAt: now,
      };
      pets.set(pet.id, pet);
      return pet;
    },
    async update(id: string, data: UpdatePetInput) {
      const existing = pets.get(id);
      if (!existing) return null;
      Object.assign(existing, data, { updatedAt: new Date() });
      return existing;
    },
    async unlinkAndDelete(id: string) {
      const existing = pets.get(id);
      if (existing) {
        existing.deviceId = null;
        pets.delete(id);
      }
    },
  };

  const pairingRepo: IPairingCodeRepository = {
    async create(input: CreatePairingCodeRecordInput) {
      const entity: PairingCodeEntity = {
        id: randomUUID(),
        userId: input.userId,
        code: input.code,
        label: input.label,
        createdAt: new Date(),
        expiresAt: input.expiresAt,
      };
      pairingCodes.push(entity);
      return entity;
    },
    async findActiveByUser(userId: string, now: Date) {
      return pairingCodes.filter(
        (pc) => pc.userId === userId && pc.expiresAt.getTime() >= now.getTime(),
      );
    },
    async findUserIdsCoveringDeviceTime(deviceCreatedAt: Date, skewMs: number) {
      const time = deviceCreatedAt.getTime();
      return [...new Set(pairingCodes
        .filter((pc) => pc.createdAt.getTime() - skewMs <= time && pc.expiresAt.getTime() >= time)
        .map((pc) => pc.userId))];
    },
  };

  return { userRepo, petRepo, sharingRepo, pairingRepo };
}
