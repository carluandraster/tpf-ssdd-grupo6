import { HttpStatus } from '@nestjs/common';
import { PetRole, ShareablePetRole } from '../common/enums/pet-role.enum';
import { ProblemException } from '../common/errors/problem.exception';
import { PetShareEntity } from '../sharing/entities/pet-share.entity';
import { ISharingRepository } from '../sharing/repositories/sharing.repository.interface';
import { SharingService } from '../sharing/sharing.service';
import { PetEntity } from './entities/pet.entity';
import { PetService } from './pet.service';
import { IPetRepository } from './repositories/pet.repository.interface';

describe('PetService', () => {
  let service: PetService;
  let petRepo: jest.Mocked<IPetRepository>;
  let sharingRepo: jest.Mocked<ISharingRepository>;
  let sharingService: jest.Mocked<Pick<SharingService, 'resolveEffectiveRole' | 'assertPermission'>>;

  const ownerId = '11111111-1111-4111-8111-111111111111';
  const caregiverId = '22222222-2222-4222-8222-222222222222';
  const strangerId = '33333333-3333-4333-8333-333333333333';
  const petId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

  const makePet = (overrides: Partial<PetEntity> = {}): PetEntity => ({
    id: petId,
    ownerId,
    name: 'Luna',
    species: 'dog',
    breed: 'Mestizo',
    birthDate: '2022-05-14',
    photoUrl: null,
    deviceId: null,
    createdAt: new Date('2026-11-23T12:00:00.000Z'),
    updatedAt: new Date('2026-11-23T12:00:00.000Z'),
    ...overrides,
  });

  beforeEach(() => {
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
    sharingRepo = {
      findById: jest.fn(),
      findActiveByPetAndUser: jest.fn(),
      findNonRevokedByPetAndUser: jest.fn(),
      findByPet: jest.fn(),
      findActiveForUser: jest.fn(),
      updateIfNotRevoked: jest.fn(),
      save: jest.fn(),
      revoke: jest.fn(),
    };
    sharingService = {
      resolveEffectiveRole: jest.fn(),
      assertPermission: jest.fn(),
    };

    service = new PetService(
      petRepo,
      sharingRepo,
      sharingService as unknown as SharingService,
    );
  });

  it('crea una mascota asignando al usuario como owner y deviceId en null', async () => {
    petRepo.create.mockResolvedValue(makePet());

    const created = await service.create(ownerId, {
      name: ' Luna ',
      species: 'dog',
      breed: 'Mestizo',
      birthDate: '2022-05-14',
    });

    expect(petRepo.create).toHaveBeenCalledWith({
      ownerId,
      name: 'Luna',
      species: 'dog',
      breed: 'Mestizo',
      birthDate: '2022-05-14',
      photoUrl: null,
    });
    expect(created.role).toBe(PetRole.OWNER);
    expect(created.deviceId).toBeNull();
  });

  it('lista mascotas accesibles paginadas incluyendo propias y compartidas vigentes', async () => {
    petRepo.findAccessibleByUser.mockResolvedValue({
      items: [
        { pet: makePet(), role: PetRole.OWNER },
        { pet: makePet({ id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', name: 'Milo' }), role: PetRole.CAREGIVER },
      ],
      total: 2,
    });

    const page = await service.findAccessibleByUser(ownerId, 1, 20);
    expect(page.meta).toEqual({ page: 1, limit: 20, total: 2 });
    expect(page.data).toHaveLength(2);
    expect(page.data[0].role).toBe(PetRole.OWNER);
    expect(page.data[1].role).toBe(PetRole.CAREGIVER);
  });

  it('lista solo mascotas compartidas vigentes en findSharedWithUser', async () => {
    const share = new PetShareEntity();
    Object.assign(share, {
      id: '99999999-9999-4999-8999-999999999999',
      petId,
      userId: caregiverId,
      role: ShareablePetRole.CAREGIVER,
      expiresAt: new Date('2026-12-01T00:00:00.000Z'),
      revoked: false,
      createdAt: new Date('2026-11-23T12:00:00.000Z'),
      updatedAt: new Date('2026-11-23T12:00:00.000Z'),
      pet: makePet(),
    });
    sharingRepo.findActiveForUser.mockResolvedValue([share]);

    const result = await service.findSharedWithUser(caregiverId, 1, 10);
    expect(result.meta).toEqual({ page: 1, limit: 10, total: 1 });
    expect(result.data[0]).toMatchObject({
      id: petId,
      shareId: share.id,
      role: ShareablePetRole.CAREGIVER,
      expiresAt: '2026-12-01T00:00:00.000Z',
    });
  });

  it('responde 404 PET_NOT_FOUND ante mascota ajena o sin acceso vigente', async () => {
    sharingService.resolveEffectiveRole.mockResolvedValue(null);

    await expect(service.findByIdForUser(petId, strangerId)).rejects.toMatchObject({
      problem: {
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
      },
    });
  });

  it('bloquea edición a un invitado vigente con 403 FORBIDDEN_ROLE', async () => {
    sharingService.assertPermission.mockRejectedValue(
      new ProblemException({
        status: HttpStatus.FORBIDDEN,
        code: 'FORBIDDEN_ROLE',
        detail: 'No permitido',
      }),
    );

    await expect(
      service.update(petId, caregiverId, { name: 'Nuevo Nombre' }),
    ).rejects.toMatchObject({
      problem: {
        status: HttpStatus.FORBIDDEN,
        code: 'FORBIDDEN_ROLE',
      },
    });
    expect(petRepo.update).not.toHaveBeenCalled();
  });

  it('desvincula dispositivo antes de eliminar mascota en delete()', async () => {
    sharingService.assertPermission.mockResolvedValue(PetRole.OWNER);
    petRepo.unlinkAndDelete.mockResolvedValue(undefined);

    await service.delete(petId, ownerId);

    expect(sharingService.assertPermission).toHaveBeenCalledWith(ownerId, petId, [PetRole.OWNER]);
    expect(petRepo.unlinkAndDelete).toHaveBeenCalledWith(petId);
  });
});
