import { HttpStatus } from '@nestjs/common';
import { OvenbirdNotFoundError } from '@ovenbird/node';
import { PetRole } from '../common/enums/pet-role.enum';
import { ProblemException } from '../common/errors/problem.exception';
import {
  IOvenbirdGateway,
  OvenbirdDeviceRecord,
} from '../ovenbird/ovenbird.gateway.interface';
import { PetEntity } from '../pets/entities/pet.entity';
import { IPetRepository } from '../pets/repositories/pet.repository.interface';
import { SharingService } from '../sharing/sharing.service';
import { DeviceService } from './device.service';
import { CollarCommandName } from './dto/send-command.dto';
import { PairingCodeEntity } from './entities/pairing-code.entity';
import { IPairingCodeRepository } from './repositories/pairing-code.repository.interface';

describe('DeviceService', () => {
  let service: DeviceService;
  let petRepo: jest.Mocked<IPetRepository>;
  let pairingRepo: jest.Mocked<IPairingCodeRepository>;
  let ovenbirdGateway: jest.Mocked<IOvenbirdGateway>;
  let sharingService: jest.Mocked<
    Pick<SharingService, 'resolveEffectiveAccess' | 'assertPermission'>
  >;
  const ownerId = '11111111-1111-4111-8111-111111111111';
  const otherUserId = '22222222-2222-4222-8222-222222222222';
  const petId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

  const makePet = (overrides: Partial<PetEntity> = {}): PetEntity => ({
    id: petId,
    ownerId,
    name: 'Luna',
    species: 'dog',
    breed: null,
    birthDate: null,
    photoUrl: null,
    deviceId: null,
    createdAt: new Date('2026-11-23T12:00:00.000Z'),
    updatedAt: new Date('2026-11-23T12:00:00.000Z'),
    ...overrides,
  });

  const makeDevice = (overrides: Partial<OvenbirdDeviceRecord> = {}): OvenbirdDeviceRecord => ({
    deviceId: 'dev_01',
    productId: 'ob.lora.unit',
    name: 'Collar 1',
    online: true,
    lastSeenAt: new Date('2026-11-23T12:05:00.000Z'),
    createdAt: new Date('2026-11-23T12:01:00.000Z'),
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
    pairingRepo = {
      create: jest.fn(),
      findActiveByUser: jest.fn(),
      findUserIdsCoveringDeviceTime: jest.fn().mockResolvedValue([ownerId]),
    };
    ovenbirdGateway = {
      createPairingCode: jest.fn(),
      listTenantDevices: jest.fn(),
      getDevice: jest.fn(),
      createEmbedToken: jest.fn(),
      sendCommand: jest.fn(),
    };
    sharingService = {
      resolveEffectiveAccess: jest.fn(),
      assertPermission: jest.fn(),
    };

    service = new DeviceService(
      petRepo,
      pairingRepo,
      ovenbirdGateway,
      sharingService as unknown as SharingService,
    );
  });

  it('crea y persiste código de emparejamiento mediante Ovenbird SDK', async () => {
    const expiresAt = new Date(Date.now() + 10 * 60_000);
    ovenbirdGateway.createPairingCode.mockResolvedValue({ code: 'ABCD-1234', expiresAt });
    pairingRepo.create.mockResolvedValue({} as PairingCodeEntity);

    const res = await service.createPairingCode(ownerId, { label: 'Collar Luna' });

    expect(ovenbirdGateway.createPairingCode).toHaveBeenCalledWith('Collar Luna');
    expect(pairingRepo.create).toHaveBeenCalledWith({
      userId: ownerId,
      code: 'ABCD-1234',
      label: 'Collar Luna',
      expiresAt,
    });
    expect(res).toEqual({ code: 'ABCD-1234', expiresAt: expiresAt.toISOString() });
  });

  it('filtra GET /devices por propiedad y ventana activa de 10 minutos de pairing codes', async () => {
    const now = Date.now();
    const userCode: PairingCodeEntity = {
      id: 'pc-1',
      userId: ownerId,
      code: 'CODE-1',
      label: null,
      createdAt: new Date(now - 2 * 60_000),
      expiresAt: new Date(now + 8 * 60_000),
    };

    ovenbirdGateway.listTenantDevices.mockResolvedValue([
      makeDevice({ deviceId: 'dev_owned', createdAt: new Date(now - 3_600_000) }),
      makeDevice({ deviceId: 'dev_other_user_linked', createdAt: new Date(now - 3_600_000) }),
      makeDevice({ deviceId: 'dev_newly_paired', createdAt: new Date(now - 60_000) }),
      makeDevice({ deviceId: 'dev_unlinked_old', createdAt: new Date(now - 3_600_000) }),
    ]);

    petRepo.findAllLinked.mockResolvedValue([
      makePet({ id: 'pet-owned', ownerId, deviceId: 'dev_owned' }),
      makePet({ id: 'pet-other', ownerId: otherUserId, deviceId: 'dev_other_user_linked' }),
    ]);
    pairingRepo.findActiveByUser.mockResolvedValue([userCode]);

    const result = await service.listUserDevices(ownerId, 1, 20);
    expect(result.meta).toEqual({ page: 1, limit: 20, total: 2 });
    expect(result.data.map((d) => ({ id: d.deviceId, petId: d.petId }))).toEqual([
      { id: 'dev_owned', petId: 'pet-owned' },
      { id: 'dev_newly_paired', petId: null },
    ]);
  });

  it('oculta un dispositivo libre si dos usuarios tenían códigos vigentes al aparecer', async () => {
    const now = Date.now();
    const createdAt = new Date(now - 60_000);
    ovenbirdGateway.listTenantDevices.mockResolvedValue([
      makeDevice({ deviceId: 'dev_ambiguous', createdAt }),
    ]);
    petRepo.findAllLinked.mockResolvedValue([]);
    pairingRepo.findActiveByUser.mockResolvedValue([{
      id: 'pc-owner', userId: ownerId, code: 'CODE-1', label: null,
      createdAt: new Date(now - 120_000), expiresAt: new Date(now + 480_000),
    }]);
    pairingRepo.findUserIdsCoveringDeviceTime.mockResolvedValue([ownerId, otherUserId]);

    const result = await service.listUserDevices(ownerId, 1, 20);
    expect(result.data).toEqual([]);
    expect(result.meta.total).toBe(0);
    expect(pairingRepo.findUserIdsCoveringDeviceTime).toHaveBeenCalledWith(createdAt, 30_000);
  });

  it('rechaza vincular un dispositivo con ventanas de emparejamiento de dos usuarios', async () => {
    const now = Date.now();
    const createdAt = new Date(now - 60_000);
    sharingService.assertPermission.mockResolvedValue(PetRole.OWNER);
    petRepo.findById.mockResolvedValue(makePet());
    petRepo.findByDeviceId.mockResolvedValue(null);
    ovenbirdGateway.getDevice.mockResolvedValue(makeDevice({ deviceId: 'dev_ambiguous', createdAt }));
    pairingRepo.findActiveByUser.mockResolvedValue([{
      id: 'pc-owner', userId: ownerId, code: 'CODE-1', label: null,
      createdAt: new Date(now - 120_000), expiresAt: new Date(now + 480_000),
    }]);
    pairingRepo.findUserIdsCoveringDeviceTime.mockResolvedValue([ownerId, otherUserId]);

    await expect(service.linkToPet(petId, ownerId, 'dev_ambiguous')).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'DEVICE_NOT_FOUND' },
    });
    expect(petRepo.update).not.toHaveBeenCalled();
  });

  it('vincula dispositivo verificando idempotencia y conflictos 409', async () => {
    sharingService.assertPermission.mockResolvedValue(PetRole.OWNER);

    // Idempotente si ya tiene el mismo deviceId
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: 'dev_01' }));
    const same = await service.linkToPet(petId, ownerId, 'dev_01');
    expect(same.deviceId).toBe('dev_01');
    expect(ovenbirdGateway.getDevice).not.toHaveBeenCalled();

    // Conflicto si mascota ya tiene otro dispositivo
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: 'dev_old' }));
    await expect(service.linkToPet(petId, ownerId, 'dev_new')).rejects.toMatchObject({
      problem: { status: HttpStatus.CONFLICT, code: 'PET_ALREADY_HAS_DEVICE' },
    });

    // Conflicto si dispositivo ya pertenece a otra mascota
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: null }));
    petRepo.findByDeviceId.mockResolvedValueOnce(
      makePet({ id: 'other-pet', deviceId: 'dev_01' }),
    );
    await expect(service.linkToPet(petId, ownerId, 'dev_01')).rejects.toMatchObject({
      problem: { status: HttpStatus.CONFLICT, code: 'DEVICE_ALREADY_LINKED' },
    });

    // Vinculación exitosa dentro de la ventana activa de emparejamiento del usuario
    const now = Date.now();
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: null }));
    petRepo.findByDeviceId.mockResolvedValueOnce(null);
    ovenbirdGateway.getDevice.mockResolvedValueOnce(
      makeDevice({ deviceId: 'dev_01', createdAt: new Date(now - 60_000) }),
    );
    pairingRepo.findActiveByUser.mockResolvedValueOnce([
      {
        id: 'pc-valid',
        userId: ownerId,
        code: 'CODE-1',
        label: null,
        createdAt: new Date(now - 120_000),
        expiresAt: new Date(now + 480_000),
      },
    ]);
    petRepo.update.mockResolvedValueOnce(makePet({ deviceId: 'dev_01' }));

    const linked = await service.linkToPet(petId, ownerId, 'dev_01');
    expect(linked.deviceId).toBe('dev_01');
  });

  it('rechaza con 404 DEVICE_NOT_FOUND un dispositivo libre fuera de las ventanas activas del usuario', async () => {
    const now = Date.now();
    sharingService.assertPermission.mockResolvedValue(PetRole.OWNER);

    // Caso 1: usuario sin ningún código de emparejamiento activo
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: null }));
    petRepo.findByDeviceId.mockResolvedValueOnce(null);
    ovenbirdGateway.getDevice.mockResolvedValueOnce(
      makeDevice({ deviceId: 'dev_orphan', createdAt: new Date(now - 3_600_000) }),
    );
    pairingRepo.findActiveByUser.mockResolvedValueOnce([]);

    await expect(service.linkToPet(petId, ownerId, 'dev_orphan')).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'DEVICE_NOT_FOUND' },
    });
    expect(petRepo.update).not.toHaveBeenCalled();

    // Caso 2: usuario tiene código activo, pero el dispositivo fue creado fuera de esa ventana
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: null }));
    petRepo.findByDeviceId.mockResolvedValueOnce(null);
    ovenbirdGateway.getDevice.mockResolvedValueOnce(
      makeDevice({ deviceId: 'dev_old', createdAt: new Date(now - 3_600_000) }),
    );
    pairingRepo.findActiveByUser.mockResolvedValueOnce([
      {
        id: 'pc-recent',
        userId: ownerId,
        code: 'CODE-2',
        label: null,
        createdAt: new Date(now - 60_000),
        expiresAt: new Date(now + 540_000),
      },
    ]);

    await expect(service.linkToPet(petId, ownerId, 'dev_old')).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'DEVICE_NOT_FOUND' },
    });
    expect(petRepo.update).not.toHaveBeenCalled();
  });

  it('propaga OvenbirdNotFoundError si el dispositivo no existe en la nube', async () => {
    sharingService.assertPermission.mockResolvedValue(PetRole.OWNER);
    petRepo.findById.mockResolvedValue(makePet({ deviceId: null }));
    petRepo.findByDeviceId.mockResolvedValue(null);
    ovenbirdGateway.getDevice.mockRejectedValue(
      new OvenbirdNotFoundError(404, 'not_found', 'device not found'),
    );

    await expect(service.linkToPet(petId, ownerId, 'dev_missing')).rejects.toBeInstanceOf(
      OvenbirdNotFoundError,
    );
  });

  it('emite embed-token solo para dispositivos autorizados y rechaza 409 / 403 / 404', async () => {
    const expiresAt = new Date(Date.now() + 60_000);
    ovenbirdGateway.createEmbedToken.mockResolvedValue({ token: 'emb-tok', expiresAt });

    // Sin dispositivos vinculados -> 409 NO_LINKED_DEVICES
    petRepo.findAccessibleDeviceIds.mockResolvedValueOnce([]);
    await expect(service.issueEmbedToken(ownerId, {})).rejects.toMatchObject({
      problem: { status: HttpStatus.CONFLICT, code: 'NO_LINKED_DEVICES' },
    });

    // Solicita deviceId ajeno -> 403 FORBIDDEN_DEVICE
    petRepo.findByDeviceId.mockResolvedValueOnce(makePet({ deviceId: 'dev_01' }));
    petRepo.findByDeviceId.mockResolvedValueOnce(null);
    sharingService.resolveEffectiveAccess.mockResolvedValueOnce({
      role: PetRole.OWNER,
      expiresAt: null,
    });
    await expect(
      service.issueEmbedToken(ownerId, { deviceIds: ['dev_01', 'dev_ajeno'] }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_DEVICE' },
    });

    // Con petId sin acceso vigente -> 404 PET_NOT_FOUND
    petRepo.findById.mockResolvedValueOnce(null);
    await expect(service.issueEmbedToken(ownerId, { petId })).rejects.toMatchObject({
      problem: { status: HttpStatus.NOT_FOUND, code: 'PET_NOT_FOUND' },
    });

    // Con petId válido (ej. viewer con acceso compartido) -> 200
    sharingService.resolveEffectiveAccess.mockResolvedValue({
      role: PetRole.VIEWER,
      expiresAt: null,
    });

    petRepo.findById.mockResolvedValueOnce(
      makePet({ deviceId: 'dev_shared' }),
    );

    petRepo.findByDeviceId.mockResolvedValueOnce(
      makePet({ deviceId: 'dev_shared' }),
    );

    const res = await service.issueEmbedToken(otherUserId, {
      petId,
      ttlS: 600,
    });

    expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledWith(
      ['dev_shared'],
      60,
    );

    expect(res).toEqual({
      token: 'emb-tok',
      expiresAt: expiresAt.toISOString(),
    });
  });

  it('permite enviar comandos a owner/caregiver y rechaza viewer o mascota sin dispositivo', async () => {
    // Viewer rechazado
    sharingService.assertPermission.mockRejectedValueOnce(
      new ProblemException({
        status: HttpStatus.FORBIDDEN,
        code: 'FORBIDDEN_ROLE',
        detail: 'Viewer no puede enviar comandos',
      }),
    );
    await expect(
      service.sendCommand(petId, otherUserId, {
        command: CollarCommandName.FIND_ME,
        value: 10,
      }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_ROLE' },
    });

    // Sin dispositivo -> 409 PET_WITHOUT_DEVICE
    sharingService.assertPermission.mockResolvedValueOnce(PetRole.CAREGIVER);
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: null }));
    await expect(
      service.sendCommand(petId, otherUserId, {
        command: CollarCommandName.FIND_ME,
        value: 10,
      }),
    ).rejects.toMatchObject({
      problem: { status: HttpStatus.CONFLICT, code: 'PET_WITHOUT_DEVICE' },
    });

    // Caregiver válido -> 202 payload
    sharingService.assertPermission.mockResolvedValueOnce(PetRole.CAREGIVER);
    petRepo.findById.mockResolvedValueOnce(makePet({ deviceId: 'dev_01' }));
    const createdAt = new Date('2026-11-23T14:00:00.000Z');
    const expiresAt = new Date('2026-11-23T14:01:00.000Z');
    ovenbirdGateway.sendCommand.mockResolvedValueOnce({
      commandId: 'cmd_123',
      deviceId: 'dev_01',
      dps: { find_me: 10 },
      status: 'pending',
      createdAt,
      expiresAt,
    });

    const cmd = await service.sendCommand(petId, otherUserId, {
      command: CollarCommandName.FIND_ME,
      value: 10,
    });
    expect(ovenbirdGateway.sendCommand).toHaveBeenCalledWith('dev_01', 'find_me', 10, undefined);
    expect(cmd).toEqual({
      commandId: 'cmd_123',
      petId,
      deviceId: 'dev_01',
      command: CollarCommandName.FIND_ME,
      value: 10,
      status: 'pending',
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
  });

  it('conserva el TTL solicitado por el propietario', async () => {
    const expiresAt = new Date(Date.now() + 3600_000);
    sharingService.resolveEffectiveAccess.mockResolvedValue({
      role: PetRole.OWNER,
      expiresAt: null,
    });
    petRepo.findById.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    petRepo.findByDeviceId.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    ovenbirdGateway.createEmbedToken.mockResolvedValue({
      token: 'test-token',
      expiresAt,
    });
    const result = await service.issueEmbedToken(ownerId, { petId, ttlS: 3600 });
    expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledWith(['dev_01'], 3600);
    expect(result).toEqual({ token: 'test-token', expiresAt: expiresAt.toISOString() });
  });

  it('limita a 60 segundos el token del cuidador', async () => {
    const expiresAt = new Date(Date.now() + 60_000);
    sharingService.resolveEffectiveAccess.mockResolvedValue({
      role: PetRole.CAREGIVER,
      expiresAt: null,
    });
    petRepo.findById.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    petRepo.findByDeviceId.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    ovenbirdGateway.createEmbedToken.mockResolvedValue({
      token: 'test-token',
      expiresAt,
    });
    const result = await service.issueEmbedToken(otherUserId, { petId, ttlS: 3600 });
    expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledWith(['dev_01'], 60);
    expect(result).toEqual({ token: 'test-token', expiresAt: expiresAt.toISOString() });
  });

  it('rechaza el token cuando quedan menos de 30 segundos de permiso', async () => {
    sharingService.resolveEffectiveAccess.mockResolvedValue({
      role: PetRole.CAREGIVER,
      expiresAt: new Date(Date.now() + 15_000),
    });
    petRepo.findById.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    petRepo.findByDeviceId.mockResolvedValue(makePet({ deviceId: 'dev_01' }));
    await expect(service.issueEmbedToken(otherUserId, { petId, ttlS: 3600 }))
      .rejects.toMatchObject({
        problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_DEVICE' },
      });
    expect(ovenbirdGateway.createEmbedToken).not.toHaveBeenCalled();
  });

  describe('revalidación de tokens compartidos', () => {
    beforeEach(() => {
      const pet = makePet({ deviceId: 'dev_01' });
      petRepo.findById.mockResolvedValue(pet);
      petRepo.findByDeviceId.mockResolvedValue(pet);
      sharingService.resolveEffectiveAccess.mockResolvedValue({
        role: PetRole.VIEWER,
        expiresAt: null,
      });
      ovenbirdGateway.createEmbedToken.mockImplementation(async (_deviceIds, ttlS) => ({
        token: 'test-token',
        expiresAt: new Date(Date.now() + ttlS * 1000),
      }));
    });

    it('descarta el token si el acceso se revoca durante la emisión', async () => {
      sharingService.resolveEffectiveAccess
        .mockResolvedValueOnce({ role: PetRole.VIEWER, expiresAt: null })
        .mockResolvedValueOnce(null);

      await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
        problem: { status: HttpStatus.NOT_FOUND, code: 'PET_NOT_FOUND' },
      });
      expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledTimes(1);
    });

    it('descarta el token si el dispositivo pasa a otra mascota durante la emisión', async () => {
      petRepo.findByDeviceId.mockResolvedValueOnce(
        makePet({ id: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb', deviceId: 'dev_01' }),
      );

      await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
        problem: { status: HttpStatus.NOT_FOUND, code: 'PET_NOT_FOUND' },
      });
      expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledTimes(1);
    });

    it('descarta el token si el propietario acorta el permiso durante la emisión', async () => {
      sharingService.resolveEffectiveAccess
        .mockResolvedValueOnce({ role: PetRole.VIEWER, expiresAt: null })
        .mockResolvedValueOnce({ role: PetRole.VIEWER, expiresAt: new Date(Date.now() + 40_000) });

      await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
        problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_DEVICE' },
      });
    });

    it('descarta un vencimiento posterior al permiso inicial aunque el TTL pedido esté acotado', async () => {
      let now = Date.now();
      const clock = jest.spyOn(Date, 'now').mockImplementation(() => now);
      const expiresAt = new Date(now + 45_000);
      sharingService.resolveEffectiveAccess.mockResolvedValue({ role: PetRole.VIEWER, expiresAt });
      ovenbirdGateway.createEmbedToken.mockImplementation(async (_deviceIds, ttlS) => {
        now += 2000;
        return { token: 'test-token', expiresAt: new Date(now + ttlS * 1000) };
      });
      try {
        await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
          problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_DEVICE' },
        });
        expect(ovenbirdGateway.createEmbedToken).toHaveBeenCalledWith(['dev_01'], 44);
      } finally {
        clock.mockRestore();
      }
    });

    it('descarta una duración superior a la solicitada incluso con permiso indefinido', async () => {
      ovenbirdGateway.createEmbedToken.mockResolvedValue({
        token: 'test-token',
        expiresAt: new Date(Date.now() + 90_000),
      });
      await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
        problem: { status: HttpStatus.FORBIDDEN, code: 'FORBIDDEN_DEVICE' },
      });
    });

    it('devuelve 502 si Ovenbird informa un vencimiento inválido', async () => {
      ovenbirdGateway.createEmbedToken.mockResolvedValue({
        token: 'test-token',
        expiresAt: new Date(NaN),
      });
      await expect(service.issueEmbedToken(otherUserId, { petId })).rejects.toMatchObject({
        problem: { status: HttpStatus.BAD_GATEWAY, code: 'OVENBIRD_INVALID_EMBED_TOKEN' },
      });
    });
  });
});
