import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { USER_REPOSITORY } from '../common/constants/injection-tokens';
import { ProblemException } from '../common/errors/problem.exception';
import { AuthTokenDTO } from './dto/auth-token.dto';
import { LoginDTO } from './dto/login.dto';
import { RegisterDTO } from './dto/register.dto';
import { UserResponseDTO } from './dto/user-response.dto';
import { UserEntity } from './entities/user.entity';
import { PasswordHasher } from './password.hasher';
import { IUserRepository } from './repositories/user.repository.interface';

const DEFAULT_JWT_EXPIRES_IN_S = 3600;

export function resolveJwtExpiresInSeconds(): number {
  const parsed = Number(process.env.JWT_EXPIRES_IN_S ?? DEFAULT_JWT_EXPIRES_IN_S);
  if (!Number.isFinite(parsed) || parsed < 60) {
    return DEFAULT_JWT_EXPIRES_IN_S;
  }
  return Math.floor(parsed);
}

@Injectable()
export class AuthService {
  constructor(
    @Inject(USER_REPOSITORY)
    private readonly userRepo: IUserRepository,
    private readonly jwtService: JwtService,
    private readonly passwordHasher: PasswordHasher,
  ) {}

  async register(dto: RegisterDTO): Promise<AuthTokenDTO> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const existing = await this.userRepo.findByEmail(normalizedEmail);
    if (existing) {
      throw new ProblemException({
        status: HttpStatus.CONFLICT,
        code: 'EMAIL_ALREADY_EXISTS',
        detail: 'Ya existe una cuenta registrada con ese correo electrónico.',
      });
    }

    const passwordHash = await this.passwordHasher.hash(dto.password);
    const phone =
      dto.phone !== undefined && dto.phone !== null && dto.phone.trim().length > 0
        ? dto.phone.trim()
        : null;

    const user = await this.userRepo.create({
      email: normalizedEmail,
      name: dto.name.trim(),
      phone,
      passwordHash,
    });

    return this.buildAuthToken(user);
  }

  async login(dto: LoginDTO): Promise<AuthTokenDTO> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const user = await this.userRepo.findByEmail(normalizedEmail);

    if (!user || !user.active) {
      throw new ProblemException({
        status: HttpStatus.UNAUTHORIZED,
        code: 'INVALID_CREDENTIALS',
        detail: 'Correo electrónico o contraseña incorrectos.',
      });
    }

    const validPassword = await this.passwordHasher.verify(dto.password, user.passwordHash);
    if (!validPassword) {
      throw new ProblemException({
        status: HttpStatus.UNAUTHORIZED,
        code: 'INVALID_CREDENTIALS',
        detail: 'Correo electrónico o contraseña incorrectos.',
      });
    }

    return this.buildAuthToken(user);
  }

  async getProfile(userId: string): Promise<UserResponseDTO> {
    const user = await this.userRepo.findById(userId);
    if (!user || !user.active) {
      throw new ProblemException({
        status: HttpStatus.UNAUTHORIZED,
        code: 'UNAUTHORIZED',
        detail: 'El usuario autenticado ya no se encuentra disponible.',
      });
    }

    return this.toUserResponse(user);
  }

  private async buildAuthToken(user: UserEntity): Promise<AuthTokenDTO> {
    const expiresIn = resolveJwtExpiresInSeconds();
    const accessToken = await this.jwtService.signAsync(
      { sub: user.id, email: user.email },
      { expiresIn },
    );

    return {
      accessToken,
      tokenType: 'Bearer',
      expiresIn,
      user: this.toUserResponse(user),
    };
  }

  private toUserResponse(user: UserEntity): UserResponseDTO {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      phone: user.phone ?? null,
    };
  }
}
