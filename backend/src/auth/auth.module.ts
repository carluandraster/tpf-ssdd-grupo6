import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { TypeOrmModule } from '@nestjs/typeorm';
import { USER_REPOSITORY } from '../common/constants/injection-tokens';
import { AuthController } from './auth.controller';
import { AuthService, resolveJwtExpiresInSeconds } from './auth.service';
import { UserEntity } from './entities/user.entity';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { PasswordHasher } from './password.hasher';
import { TypeOrmUserRepository } from './repositories/typeorm-user.repository';

const LOCAL_DEV_FALLBACK_SECRET = 'change-me-local-jwt-secret-min-32-chars';

function resolveJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret === LOCAL_DEV_FALLBACK_SECRET || secret.length < 16) {
      throw new Error('JWT_SECRET segura (>=16 caracteres) es obligatoria en producción');
    }
    return secret;
  }
  return secret && secret.length > 0 ? secret : LOCAL_DEV_FALLBACK_SECRET;
}

@Module({
  imports: [
    TypeOrmModule.forFeature([UserEntity]),
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: resolveJwtSecret(),
        signOptions: {
          expiresIn: resolveJwtExpiresInSeconds(),
        },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    PasswordHasher,
    TypeOrmUserRepository,
    {
      provide: USER_REPOSITORY,
      useExisting: TypeOrmUserRepository,
    },
    AuthService,
    JwtAuthGuard,
  ],
  exports: [USER_REPOSITORY, JwtModule, JwtAuthGuard, AuthService],
})
export class AuthModule {}
