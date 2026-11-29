import { INestApplication } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { Test } from '@nestjs/testing';
import { randomUUID } from 'crypto';
import * as request from 'supertest';
import { DataSource } from 'typeorm';
import { appSetupTestHelpers } from './test-helpers/in-memory-repositories';
import { configureApp } from './app.setup';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { PasswordHasher } from './auth/password.hasher';
import { CapabilitiesController } from './capabilities/capabilities.controller';
import {
  OVENBIRD_GATEWAY,
  PAIRING_CODE_REPOSITORY,
  PET_REPOSITORY,
  SHARING_REPOSITORY,
  USER_REPOSITORY,
} from './common/constants/injection-tokens';
import { DeviceController } from './devices/device.controller';
import { DeviceService } from './devices/device.service';
import { HealthController } from './health/health.controller';
import { IOvenbirdGateway } from './ovenbird/ovenbird.gateway.interface';
import { PetController } from './pets/pet.controller';
import { PetService } from './pets/pet.service';
import { PetRoleGuard } from './sharing/guards/pet-role.guard';
import { SharingController } from './sharing/sharing.controller';
import { SharingService } from './sharing/sharing.service';

describe('API Contract & Variante sharing-roles (HTTP)', () => {
  let app: INestApplication;
  let ovenbirdMock: jest.Mocked<IOvenbirdGateway>;
  let stores: ReturnType<typeof appSetupTestHelpers>;

  beforeEach(async () => {
    stores = appSetupTestHelpers();
    const now = Date.now();
    ovenbirdMock = {
      createPairingCode: jest.fn(async () => ({
        code: 'PAIR-1234',
        expiresAt: new Date(now + 10 * 60_000),
      })),
      listTenantDevices: jest.fn(async () => [
        {
          deviceId: 'dev_collar_1',
          productId: 'ob.lora.unit',
          name: 'Collar Grupo 6',
          online: true,
          lastSeenAt: new Date(now - 5_000),
          createdAt: new Date(now + 1_000),
        },
      ]),
      getDevice: jest.fn(async (deviceId: string) => ({
        deviceId,
        productId: 'ob.lora.unit',
        name: 'Collar Grupo 6',
        online: true,
        lastSeenAt: new Date(now - 5_000),
        createdAt: new Date(now + 1_000),
      })),
      createEmbedToken: jest.fn(async (_deviceIds: string[], ttlS: number) => ({
        token: 'ob_embed_signed_token',
        expiresAt: new Date(Date.now() + ttlS * 1000),
      })),
      sendCommand: jest.fn(async (deviceId: string, dp: string, value: number) => ({
        commandId: `cmd_${randomUUID().slice(0, 8)}`,
        deviceId,
        dps: { [dp]: value },
        status: 'pending',
        createdAt: new Date(now),
        expiresAt: new Date(now + 60_000),
      })),
    };

    const moduleRef = await Test.createTestingModule({
      imports: [
        JwtModule.register({
          secret: 'contract-test-secret-key-min-32-chars',
          signOptions: { expiresIn: 3600 },
        }),
      ],
      controllers: [
        HealthController,
        CapabilitiesController,
        AuthController,
        PetController,
        SharingController,
        DeviceController,
      ],
      providers: [
        PasswordHasher,
        AuthService,
        JwtAuthGuard,
        PetService,
        SharingService,
        PetRoleGuard,
        DeviceService,
        { provide: USER_REPOSITORY, useValue: stores.userRepo },
        { provide: PET_REPOSITORY, useValue: stores.petRepo },
        { provide: SHARING_REPOSITORY, useValue: stores.sharingRepo },
        { provide: PAIRING_CODE_REPOSITORY, useValue: stores.pairingRepo },
        { provide: OVENBIRD_GATEWAY, useValue: ovenbirdMock },
        {
          provide: DataSource,
          useValue: { query: jest.fn(async () => [{ '?column?': 1 }]) },
        },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  it('aplica la vigencia y el alcance de embed-token para cada selector HTTP', async () => {
    const http = request(app.getHttpServer());
    async function register(name: string) {
      const email = `${name}@example.test`;
      const res = await http.post('/api/v1/auth/register')
        .send({ email, name, password: 'Password123' })
        .expect(201);
      return { email, auth: `Bearer ${res.body.accessToken}` };
    }
    async function createLinkedPet(auth: string, deviceId: string) {
      const res = await http.post('/api/v1/pets')
        .set('Authorization', auth)
        .send({ name: deviceId, species: 'dog' })
        .expect(201);
      const petId: string = res.body.id;
      await stores.petRepo.update(petId, { deviceId });
      return petId;
    }
    function embed(auth: string, body: object) {
      return http.post('/api/v1/embed-token').set('Authorization', auth).send(body);
    }

    const owner = await register('propietario');
    const guest = await register('invitado');
    const outsider = await register('ajeno');
    const sharedPet = await createLinkedPet(owner.auth, 'dev_shared');
    const privatePet = await createLinkedPet(owner.auth, 'dev_private');
    await createLinkedPet(guest.auth, 'dev_own');
    const secondSharedPet = await createLinkedPet(owner.auth, 'dev_second');
    const expiresAt = new Date(Date.now() + 55_000).toISOString();
    const share = await http.post(`/api/v1/pets/${sharedPet}/shares`)
      .set('Authorization', owner.auth)
      .send({ targetEmail: guest.email, role: 'caregiver', expiresAt })
      .expect(201);
    const sharePath = `/api/v1/pets/${sharedPet}/shares/${share.body.id}`;
    await http.post(`/api/v1/pets/${secondSharedPet}/shares`)
      .set('Authorization', owner.auth)
      .send({ targetEmail: guest.email, role: 'viewer' })
      .expect(201);

    await embed(owner.auth, { petId: sharedPet, ttlS: 3600 }).expect(200);
    expect(ovenbirdMock.createEmbedToken).toHaveBeenLastCalledWith(['dev_shared'], 3600);
    const short = await embed(guest.auth, { petId: sharedPet, ttlS: 3600 }).expect(200);
    expect(short.headers['cache-control']).toBe('no-store');
    expect(Date.parse(short.body.expiresAt)).toBeLessThanOrEqual(Date.parse(expiresAt));
    const shortTtl = ovenbirdMock.createEmbedToken.mock.lastCall![1];
    expect(shortTtl).toBeGreaterThanOrEqual(30);
    expect(shortTtl).toBeLessThan(60);

    await embed(guest.auth, { deviceIds: ['dev_second'], ttlS: 3600 }).expect(200);
    expect(ovenbirdMock.createEmbedToken).toHaveBeenLastCalledWith(['dev_second'], 60);
    const mixed = await embed(guest.auth, {
      deviceIds: ['dev_own', 'dev_shared', 'dev_second', 'dev_own'], ttlS: 3600,
    }).expect(200);
    expect(ovenbirdMock.createEmbedToken.mock.lastCall![0]).toEqual([
      'dev_own', 'dev_shared', 'dev_second',
    ]);
    expect(Date.parse(mixed.body.expiresAt)).toBeLessThanOrEqual(Date.parse(expiresAt));
    const all = await embed(guest.auth, {}).expect(200);
    expect(ovenbirdMock.createEmbedToken.mock.lastCall![0].sort()).toEqual([
      'dev_own', 'dev_second', 'dev_shared',
    ]);
    expect(Date.parse(all.body.expiresAt)).toBeLessThanOrEqual(Date.parse(expiresAt));

    ovenbirdMock.createEmbedToken.mockClear();
    const foreign = await embed(guest.auth, { deviceIds: ['dev_own', 'dev_private'] }).expect(403);
    expect(foreign.body.code).toBe('FORBIDDEN_DEVICE');
    const mismatched = await embed(owner.auth, {
      petId: sharedPet, deviceIds: ['dev_private'],
    }).expect(403);
    expect(mismatched.body.code).toBe('FORBIDDEN_DEVICE');
    const hidden = await embed(guest.auth, { petId: privatePet }).expect(404);
    expect(hidden.body.code).toBe('PET_NOT_FOUND');
    const none = await embed(outsider.auth, {}).expect(409);
    expect(none.body.code).toBe('NO_LINKED_DEVICES');

    await http.patch(sharePath).set('Authorization', owner.auth)
      .send({ expiresAt: new Date(Date.now() + 20_000).toISOString() })
      .expect(200);
    const tooShort = await embed(guest.auth, { petId: sharedPet }).expect(403);
    expect(tooShort.body.code).toBe('FORBIDDEN_DEVICE');
    const storedShare = await stores.sharingRepo.findById(share.body.id);
    storedShare!.expiresAt = new Date(Date.now() - 1);
    const expired = await embed(guest.auth, { petId: sharedPet }).expect(404);
    expect(expired.body.code).toBe('PET_NOT_FOUND');
    expect(ovenbirdMock.createEmbedToken).not.toHaveBeenCalled();
  });

  afterEach(async () => {
    await app.close();
  });

  it('expone /api/health, /api/v1/capabilities y /api/docs-json con x-variant', async () => {
    const health = await request(app.getHttpServer()).get('/api/health').expect(200);
    expect(health.body).toEqual({ status: 'ok', database: 'ok' });

    const caps = await request(app.getHttpServer()).get('/api/v1/capabilities').expect(200);
    expect(caps.body).toEqual({ apiVersion: '1', variants: ['sharing-roles'] });

    const swagger = await request(app.getHttpServer()).get('/api/docs-json').expect(200);
    expect(swagger.body.paths['/api/v1/pets/shared'].get['x-variant']).toBe('sharing-roles');
    expect(swagger.body.paths['/api/v1/pets/{petId}/shares'].post['x-variant']).toBe(
      'sharing-roles',
    );
    expect(swagger.body.paths['/api/v1/pets/{petId}/commands'].post['x-variant']).toBe(
      'sharing-roles',
    );
    expect(swagger.body.components.schemas.ProblemDetailsDTO).toBeDefined();
    expect(
      swagger.body.paths['/api/v1/auth/register'].post.responses['409'].content[
        'application/problem+json'
      ].schema.$ref,
    ).toBe('#/components/schemas/ProblemDetailsDTO');
    expect(
      swagger.body.paths['/api/v1/pets/{petId}/commands'].post.responses['403'].content[
        'application/problem+json'
      ].schema.$ref,
    ).toBe('#/components/schemas/ProblemDetailsDTO');
    expect(
      swagger.body.paths['/api/v1/pets/{petId}/commands'].post.responses['429'].headers[
        'Retry-After'
      ],
    ).toBeDefined();
    expect(
      swagger.body.paths['/api/health'].get.responses['503'].content['application/problem+json']
        .schema.$ref,
    ).toBe('#/components/schemas/ProblemDetailsDTO');
  });

  it('ejecuta flujo completo interoperable y de variante sharing-roles con RFC 9457', async () => {
    const http = request(app.getHttpServer());

    // Registro tolerante a campos extra de frontends ajenos
    const ownerReg = await http
      .post('/api/v1/auth/register')
      .send({
        email: 'owner@grupo6.ar',
        password: 'Password123',
        name: 'Dueño',
        extraFieldFromOtherGroup: 'ignored',
      })
      .expect(201);
    const ownerToken = ownerReg.body.accessToken as string;

    const caregiverReg = await http
      .post('/api/v1/auth/register')
      .send({ email: 'caregiver@grupo6.ar', password: 'Password123', name: 'Familiar' })
      .expect(201);
    const caregiverToken = caregiverReg.body.accessToken as string;

    const viewerReg = await http
      .post('/api/v1/auth/register')
      .send({ email: 'viewer@grupo6.ar', password: 'Password123', name: 'Paseador' })
      .expect(201);
    const viewerToken = viewerReg.body.accessToken as string;

    // Login y /auth/me
    await http
      .post('/api/v1/auth/login')
      .send({ email: 'owner@grupo6.ar', password: 'Password123' })
      .expect(200);
    const me = await http
      .get('/api/v1/auth/me')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect(me.body.email).toBe('owner@grupo6.ar');

    // Crear mascota: rechaza fechas imposibles y acepta fecha bisiesta real
    const invalidFeb30 = await http
      .post('/api/v1/pets')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Toby', species: 'dog', birthDate: '2026-02-30' })
      .expect(400);
    expect(invalidFeb30.headers['content-type']).toContain('application/problem+json');
    expect(invalidFeb30.body.code).toBe('VALIDATION_ERROR');

    const invalidNonLeap = await http
      .post('/api/v1/pets')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Toby', species: 'dog', birthDate: '2025-02-29' })
      .expect(400);
    expect(invalidNonLeap.body.code).toBe('VALIDATION_ERROR');

    const petRes = await http
      .post('/api/v1/pets')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Toby', species: 'dog', birthDate: '2024-02-29', unknownExtra: true })
      .expect(201);
    const petId = petRes.body.id as string;
    expect(petRes.body.birthDate).toBe('2024-02-29');

    for (const { body, field } of [
      { body: { name: '   ', species: 'dog' }, field: 'name' },
      { body: { name: 'Toby', species: '   ' }, field: 'species' },
      { body: { name: 'Toby', species: 'dog', photoUrl: 'javascript:alert(1)' }, field: 'photoUrl' },
    ]) {
      const invalid = await http
        .post('/api/v1/pets')
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(body)
        .expect(400);
      expect(invalid.body.code).toBe('VALIDATION_ERROR');
      expect(invalid.body.errors).toEqual(expect.arrayContaining([
        expect.objectContaining({ field }),
      ]));
    }

    for (const { body, field } of [
      { body: { name: null }, field: 'name' },
      { body: { species: null }, field: 'species' },
      { body: { name: '   ' }, field: 'name' },
      { body: { species: '   ' }, field: 'species' },
      { body: { photoUrl: 'ftp://ejemplo.com/foto.jpg' }, field: 'photoUrl' },
    ]) {
      const invalid = await http
        .patch(`/api/v1/pets/${petId}`)
        .set('Authorization', `Bearer ${ownerToken}`)
        .send(body)
        .expect(400);
      expect(invalid.body.code).toBe('VALIDATION_ERROR');
      expect(invalid.body.errors).toEqual(expect.arrayContaining([
        expect.objectContaining({ field }),
      ]));
    }

    const normalized = await http
      .patch(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: '  Toby  ', photoUrl: 'https://ejemplo.com/foto.jpg' })
      .expect(200);
    expect(normalized.body.name).toBe('Toby');
    expect(normalized.body.photoUrl).toBe('https://ejemplo.com/foto.jpg');

    const cleared = await http
      .patch(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ breed: null, birthDate: null, photoUrl: null })
      .expect(200);
    expect(cleared.body.breed).toBeNull();
    expect(cleared.body.birthDate).toBeNull();
    expect(cleared.body.photoUrl).toBeNull();

    // PATCH también rechaza fechas imposibles
    await http
      .patch(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ birthDate: '2025-02-29' })
      .expect(400);

    // Intentar vincular un dispositivo libre sin código de emparejamiento vigente -> 404 DEVICE_NOT_FOUND
    const unlinkedWithoutPairing = await http
      .put(`/api/v1/pets/${petId}/device`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ deviceId: 'dev_collar_1' })
      .expect(404);
    expect(unlinkedWithoutPairing.headers['content-type']).toContain('application/problem+json');
    expect(unlinkedWithoutPairing.body.code).toBe('DEVICE_NOT_FOUND');

    // Pairing code + listar dispositivos + vincular
    await http
      .post('/api/v1/pairing-codes')
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ label: 'Collar Toby' })
      .expect(201);

    const devList = await http
      .get('/api/v1/devices?page=1&limit=20')
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(200);
    expect(devList.body.data).toHaveLength(1);
    expect(devList.body.data[0].deviceId).toBe('dev_collar_1');

    const linked = await http
      .put(`/api/v1/pets/${petId}/device`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ deviceId: 'dev_collar_1' })
      .expect(200);
    expect(linked.body.deviceId).toBe('dev_collar_1');

    // Compartir mascota con caregiver y viewer
    const futureIso = new Date(Date.now() + 3_600_000).toISOString();
    await http
      .post(`/api/v1/pets/${petId}/shares`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ targetEmail: 'caregiver@grupo6.ar', role: 'caregiver', expiresAt: futureIso })
      .expect(201);

    const viewerShareRes = await http
      .post(`/api/v1/pets/${petId}/shares`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ targetEmail: 'viewer@grupo6.ar', role: 'viewer' })
      .expect(201);
    const viewerShareId = viewerShareRes.body.id as string;

    // Caregiver ve mascota en /pets y /pets/shared
    const cgPets = await http
      .get('/api/v1/pets')
      .set('Authorization', `Bearer ${caregiverToken}`)
      .expect(200);
    expect(cgPets.body.data).toHaveLength(1);
    expect(cgPets.body.data[0].role).toBe('caregiver');

    const cgShared = await http
      .get('/api/v1/pets/shared')
      .set('Authorization', `Bearer ${caregiverToken}`)
      .expect(200);
    expect(cgShared.body.data).toHaveLength(1);
    expect(cgShared.body.data[0].expiresAt).toBe(futureIso);

    // Viewer puede pedir embed-token pero NO editar ni enviar comandos
    await http
      .post('/api/v1/embed-token')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ petId })
      .expect(200);

    const viewerPatch = await http
      .patch(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ name: 'Hack' })
      .expect(403);
    expect(viewerPatch.headers['content-type']).toContain('application/problem+json');
    expect(viewerPatch.body.code).toBe('FORBIDDEN_ROLE');

    const viewerCmd = await http
      .post(`/api/v1/pets/${petId}/commands`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ command: 'find_me', value: 10 })
      .expect(403);
    expect(viewerCmd.body.code).toBe('FORBIDDEN_ROLE');

    // Caregiver SI puede enviar comando (202), pero valor fuera de rango da 400 RFC 9457
    const cgCmd = await http
      .post(`/api/v1/pets/${petId}/commands`)
      .set('Authorization', `Bearer ${caregiverToken}`)
      .send({ command: 'find_me', value: 10 })
      .expect(202);
    expect(cgCmd.body.command).toBe('find_me');
    expect(cgCmd.body.status).toBe('pending');

    const badCmd = await http
      .post(`/api/v1/pets/${petId}/commands`)
      .set('Authorization', `Bearer ${caregiverToken}`)
      .send({ command: 'find_me', value: 99 })
      .expect(400);
    expect(badCmd.headers['content-type']).toContain('application/problem+json');
    expect(badCmd.body.code).toBe('VALIDATION_ERROR');
    expect(badCmd.body.errors.length).toBeGreaterThan(0);

    // Dueño revoca acceso del viewer -> viewer recibe 404 PET_NOT_FOUND (anti-enumeración)
    await http
      .delete(`/api/v1/pets/${petId}/shares/${viewerShareId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(204);

    const afterRevoke = await http
      .get(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .expect(404);
    expect(afterRevoke.body.code).toBe('PET_NOT_FOUND');

    const embedAfterRevoke = await http
      .post('/api/v1/embed-token')
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({ petId })
      .expect(404);
    expect(embedAfterRevoke.body.code).toBe('PET_NOT_FOUND');

    // Dueño borra mascota -> 204
    await http
      .delete(`/api/v1/pets/${petId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .expect(204);
  });
});
