import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UserEntity } from './auth/entities/user.entity';
import { CapabilitiesModule } from './capabilities/capabilities.module';
import { CorrelationLoggerMiddleware } from './common/middleware/correlation-logger.middleware';
import { InitialSchema1700000000000 } from './database/migrations/1700000000000-InitialSchema';
import { DevicesModule } from './devices/devices.module';
import { PairingCodeEntity } from './devices/entities/pairing-code.entity';
import { HealthController } from './health/health.controller';
import { OvenbirdModule } from './ovenbird/ovenbird.module';
import { PetEntity } from './pets/entities/pet.entity';
import { PetsModule } from './pets/pets.module';
import { PetShareEntity } from './sharing/entities/pet-share.entity';
import { SharingModule } from './sharing/sharing.module';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      useFactory: () => {
        const databaseUrl = process.env.DATABASE_URL;
        if (!databaseUrl) {
          throw new Error('DATABASE_URL es obligatoria');
        }
        return {
          type: 'postgres' as const,
          url: databaseUrl,
          entities: [UserEntity, PetEntity, PetShareEntity, PairingCodeEntity],
          migrations: [InitialSchema1700000000000],
          migrationsRun: process.env.DB_MIGRATIONS_RUN !== 'false',
          synchronize: false,
          retryAttempts: 10,
          retryDelay: 1000,
        };
      },
    }),
    CapabilitiesModule,
    AuthModule,
    PetsModule,
    SharingModule,
    DevicesModule,
    OvenbirdModule,
  ],
  controllers: [HealthController],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer.apply(CorrelationLoggerMiddleware).forRoutes('*');
  }
}
