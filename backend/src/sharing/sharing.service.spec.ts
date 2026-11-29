import { HttpStatus } from '@nestjs/common';
import { UserEntity } from '../auth/entities/user.entity';
import { IUserRepository } from '../auth/repositories/user.repository.interface';
import { PetRole, ShareablePetRole } from '../common/enums/pet-role.enum';
import { PetEntity } from '../pets/entities/pet.entity';
import { IPetRepository } from '../pets/repositories/pet.repository.interface';
import { PetShareEntity } from './entities/pet-share.entity';
import { ISharingRepository } from './repositories/sharing.repository.interface';
import { SharingService } from './sharing.service';

describe('SharingService', () => {
  let service: SharingService;
  let sharingRepo: jest.Mocked<ISharingRepository>;
  let petRepo: jest.Mocked<IPetRepository>;
  let userRepo: jest.Mocked<IUserRepository>;

  const ownerId = '11111111-1111-4111-8111-111111111111';
  const guestId = '22222222-2222-4222-8222-222222222222';
  const petId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
  const shareId = '99999999-9999-4999-8999-999999999999';

  const makePet = (): PetEntity => ({
    id: petId,
    ownerId,
    name: 'Luna',
    species: 'dog',
    breed: null,
    birthDate: null,
    photoUrl: null,
    deviceId: 'dev-1',
    createdAt: new Date('2026-11-23T12:00:00.000Z'),
    updatedAt: new Date('2026-11-23T12:00:00.000Z'),
  });

  const makeGuest = (): UserEntity => ({
    id: guestId,
    email: 'paseador@ejemplo.com',
    name: 'Carlos',
    phone: null,
    passwordHash: 'hash',
    active: true,
    createdAt: new Date('2026-11-23T12:00:00.000Z'),
    updatedAt: new Date('2026-11-23T12:00:00.000Z'),
  });

  const makeShare = (overrides: Partial<PetShareEntity> = {}): PetShareEntity => {
    const entity = new PetShareEntity();
    Object.assign(entity, {
      id: shareId,
      petId,
      userId: guestId,
      user: makeGuest(),
      role: ShareablePetRole.CAREGIVER,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      revoked: false,
      revokedAt: null,
      createdAt: new Date('2026-11-23T12:00:00.000Z'),
      updatedAt: new Date('2026-11-23T12:00:00.000Z'),
      ...overrides,
    });
    return entity;
  };

  beforeEach(() => {
    sharingRepo = {
      findById: jest.fn(),
      findActiveByPetAndUser: jest.fn(),
      findNonRevokedByPetAndUser: jest.fn(),
      findByPet: jest.fn(),
      findActiveForUser: jest.fn(),
      save: jest.fn(),
      updateIfNotRevoked: jest.fn(),
      revoke: jest.fn(),
    };
    petRepo = {
      findById: jest.fn(),
      findByDeviceId: jest.fn(),
      findAllLinked: jest.fn(),
      findAccessibleByUser: jest.fn(),
      findAccessibleDeviceIds: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      unlinkAndDelete: jest.fn(),
    };
    userRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };

    service = new SharingService(sharingRepo, petRepo, userRepo);
  });

  it('resuelve rol owner, caregiver/viewer vigente y null si expiró o fue revocado', async () => {
    petRepo.findById.mockResolvedValue(makePet());

    expect(await service.resolveEffectiveRole(ownerId, petId)).toBe(PetRole.OWNER);

    sharingRepo.findActiveByPetAndUser.mockResolvedValueOnce(makeShare());
    expect(await service.resolveEffectiveRole(guestId, petId)).toBe(PetRole.CAREGIVER);

    sharingRepo.findActiveByPetAndUser.mockResolvedValueOnce(
      makeShare({ expiresAt: new Date(Date.now() - 1000) }),
    );
    expect(await service.resolveEffectiveRole(guestId, petId)).toBeNull();

    sharingRepo.findActiveByPetAndUser.mockResolvedValueOnce(makeShare({ revoked: true }));
    expect(await service.resolveEffectiveRole(guestId, petId)).toBeNull();
  });

  it('assertPermission distingue 404 PET_NOT_FOUND (sin acceso) vs 403 FORBIDDEN_ROLE (rol insuficiente)', async () => {
    petRepo.findById.mockResolvedValue(makePet());
    sharingRepo.findActiveByPetAndUser.mockResolvedValueOnce(null);

    await expect(
      service.assertPermission(guestId, petId, [PetRole.OWNER]),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'PET_NOT_FOUND' },
    });

    sharingRepo.findActiveByPetAndUser.mockResolvedValueOnce(
      makeShare({ role: ShareablePetRole.VIEWER }),
    );

    await expect(
      service.assertPermission(guestId, petId, [PetRole.OWNER, PetRole.CAREGIVER]),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_ROLE' },
    });
  });

  it('crea un acceso compartido por email y rechaza auto-compartirse o expiración pasada', async () => {
    petRepo.findById.mockResolvedValue(makePet());
    userRepo.findByEmail.mockResolvedValue(makeGuest());
    sharingRepo.findNonRevokedByPetAndUser.mockResolvedValue(null);
    sharingRepo.save.mockResolvedValue(makeShare());

    const futureIso = new Date(Date.now() + 3600_000).toISOString();
    const created = await service.createShare(petId, ownerId, {
      targetEmail: 'paseador@ejemplo.com',
      role: ShareablePetRole.CAREGIVER,
      expiresAt: futureIso,
    });
    expect(created.userId).toBe(guestId);
    expect(created.role).toBe(ShareablePetRole.CAREGIVER);

    await expect(
      service.createShare(petId, ownerId, {
        targetEmail: 'paseador@ejemplo.com',
        role: ShareablePetRole.VIEWER,
        expiresAt: new Date(Date.now() - 60_000).toISOString(),
      }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.BAD_REQUEST, code: 'INVALID_EXPIRATION' },
    });

    userRepo.findById.mockResolvedValueOnce({ ...makeGuest(), id: ownerId });
    await expect(
      service.createShare(petId, ownerId, {
        targetUserId: ownerId,
        role: ShareablePetRole.CAREGIVER,
      }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.BAD_REQUEST, code: 'CANNOT_SHARE_WITH_OWNER' },
    });
  });

  it('permite reemplazar un share vencido automáticamente y rechaza duplicar uno vigente con 409', async () => {
    petRepo.findById.mockResolvedValue(makePet());
    userRepo.findByEmail.mockResolvedValue(makeGuest());

    sharingRepo.findNonRevokedByPetAndUser.mockResolvedValueOnce(makeShare());
    await expect(
      service.createShare(petId, ownerId, {
        targetEmail: 'paseador@ejemplo.com',
        role: ShareablePetRole.VIEWER,
      }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.CONFLICT, code: 'SHARE_ALREADY_EXISTS' },
    });

    const expiredShare = makeShare({ expiresAt: new Date(Date.now() - 10_000) });
    sharingRepo.findNonRevokedByPetAndUser.mockResolvedValueOnce(expiredShare);
    sharingRepo.save.mockResolvedValueOnce(makeShare({ role: ShareablePetRole.VIEWER, expiresAt: null }));

    const recreated = await service.createShare(petId, ownerId, {
      targetEmail: 'paseador@ejemplo.com',
      role: ShareablePetRole.VIEWER,
    });
    expect(sharingRepo.revoke).toHaveBeenCalledWith(expiredShare.id, expect.any(Date));
    expect(recreated.role).toBe(ShareablePetRole.VIEWER);
    expect(recreated.expiresAt).toBeNull();
  });

  it('actualiza y revoca shares existentes validando pertenencia a la mascota', async () => {
    petRepo.findById.mockResolvedValue(makePet());
    sharingRepo.findById.mockResolvedValue(makeShare());
    sharingRepo.updateIfNotRevoked.mockResolvedValue(
      makeShare({ role: ShareablePetRole.VIEWER, expiresAt: null }),
    );

    const updated = await service.updateShare(petId, shareId, ownerId, {
      role: ShareablePetRole.VIEWER,
      expiresAt: null,
    });
    expect(updated.role).toBe(ShareablePetRole.VIEWER);
    expect(updated.expiresAt).toBeNull();
    expect(sharingRepo.updateIfNotRevoked).toHaveBeenCalledWith(
      shareId,
      petId,
      { role: ShareablePetRole.VIEWER, expiresAt: null },
    );

    await service.revokeShare(petId, shareId, ownerId);
    expect(sharingRepo.revoke).toHaveBeenCalledWith(shareId, expect.any(Date));

    sharingRepo.findById.mockResolvedValueOnce(makeShare({ petId: 'other-pet-id' }));
    await expect(service.revokeShare(petId, shareId, ownerId)).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'SHARE_NOT_FOUND' },
    });
  });

  it('rechaza una edición si el permiso fue revocado después de leerlo', async () => {
    petRepo.findById.mockResolvedValue(makePet());
    sharingRepo.findById.mockResolvedValue(makeShare());
    sharingRepo.updateIfNotRevoked.mockResolvedValue(null);

    await expect(
      service.updateShare(petId, shareId, ownerId, { role: ShareablePetRole.VIEWER }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'SHARE_NOT_FOUND' },
    });
    expect(sharingRepo.save).not.toHaveBeenCalled();
  });
});
