import { HttpStatus } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ProblemException } from '../common/errors/problem.exception';
import { AuthService } from './auth.service';
import { UserEntity } from './entities/user.entity';
import { PasswordHasher } from './password.hasher';
import { IUserRepository } from './repositories/user.repository.interface';

describe('AuthService', () => {
  let service: AuthService;
  let userRepo: jest.Mocked<IUserRepository>;
  let jwtService: JwtService;
  let passwordHasher: PasswordHasher;

  const makeUser = (overrides: Partial<UserEntity> = {}): UserEntity => ({
    id: '11111111-1111-4111-8111-111111111111',
    email: 'ana@ejemplo.com',
    name: 'Ana García',
    phone: '+54 11 5555-1234',
    passwordHash: '',
    active: true,
    createdAt: new Date('2026-11-23T12:00:00.000Z'),
    updatedAt: new Date('2026-11-23T12:00:00.000Z'),
    ...overrides,
  });

  beforeEach(() => {
    userRepo = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      create: jest.fn(),
    };
    jwtService = new JwtService({ secret: 'test-jwt-secret-key-for-unit-tests' });
    passwordHasher = new PasswordHasher();
    service = new AuthService(userRepo, jwtService, passwordHasher);
  });

  it('registra un usuario normalizando email, hasheando contraseña y devolviendo AuthToken', async () => {
    userRepo.findByEmail.mockResolvedValue(null);
    userRepo.create.mockImplementation(async (input) =>
      makeUser({
        email: input.email,
        name: input.name,
        phone: input.phone,
        passwordHash: input.passwordHash,
      }),
    );

    const result = await service.register({
      email: '  ANA@Ejemplo.com ',
      password: 'PasswordSegura123',
      name: '  Ana García ',
      phone: ' +54 11 5555-1234 ',
    });

    expect(userRepo.create).toHaveBeenCalledTimes(1);
    const createdInput = userRepo.create.mock.calls[0][0];
    expect(createdInput.email).toBe('ana@ejemplo.com');
    expect(createdInput.passwordHash).not.toBe('PasswordSegura123');
    expect(createdInput.passwordHash.startsWith('scrypt$')).toBe(true);

    expect(result.tokenType).toBe('Bearer');
    expect(result.expiresIn).toBeGreaterThanOrEqual(60);
    expect(result.accessToken).toBeTruthy();
    expect(result.user).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'ana@ejemplo.com',
      name: 'Ana García',
      phone: '+54 11 5555-1234',
    });

    const decoded = await jwtService.verifyAsync<{ sub: string; email: string }>(
      result.accessToken,
    );
    expect(decoded.sub).toBe('11111111-1111-4111-8111-111111111111');
    expect(decoded.email).toBe('ana@ejemplo.com');
  });

  it('rechaza registro duplicado con 409 EMAIL_ALREADY_EXISTS', async () => {
    userRepo.findByEmail.mockResolvedValue(makeUser());

    await expect(
      service.register({
        email: 'ana@ejemplo.com',
        password: 'PasswordSegura123',
        name: 'Ana',
      }),
    ).rejects.toMatchObject({
      problem: {
        status: HttpStatus.CONFLICT,
        code: 'EMAIL_ALREADY_EXISTS',
      },
    });
  });

  it('permite login con credenciales válidas y rechaza contraseña incorrecta con 401', async () => {
    const hash = await passwordHasher.hash('PasswordSegura123');
    userRepo.findByEmail.mockResolvedValue(makeUser({ passwordHash: hash }));

    const token = await service.login({
      email: 'ANA@ejemplo.com',
      password: 'PasswordSegura123',
    });
    expect(token.tokenType).toBe('Bearer');
    expect(token.accessToken).toBeTruthy();

    await expect(
      service.login({
        email: 'ana@ejemplo.com',
        password: 'ClaveIncorrecta',
      }),
    ).rejects.toBeInstanceOf(ProblemException);

    await expect(
      service.login({
        email: 'ana@ejemplo.com',
        password: 'ClaveIncorrecta',
      }),
    ).rejects.toMatchObject({
      problem: {
        status: HttpStatus.UNAUTHORIZED,
        code: 'INVALID_CREDENTIALS',
      },
    });
  });

  it('devuelve perfil en getProfile y rechaza usuario inexistente con 401', async () => {
    userRepo.findById.mockResolvedValueOnce(makeUser());

    const profile = await service.getProfile('11111111-1111-4111-8111-111111111111');
    expect(profile).toEqual({
      id: '11111111-1111-4111-8111-111111111111',
      email: 'ana@ejemplo.com',
      name: 'Ana García',
      phone: '+54 11 5555-1234',
    });

    userRepo.findById.mockResolvedValueOnce(null);
    await expect(service.getProfile('22222222-2222-4222-8222-222222222222')).rejects.toMatchObject({
      problem: {
        status: HttpStatus.UNAUTHORIZED,
        code: 'UNAUTHORIZED',
      },
    });
  });
});
