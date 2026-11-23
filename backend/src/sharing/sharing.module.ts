import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { SHARING_REPOSITORY } from '../common/constants/injection-tokens';
import { PetsModule } from '../pets/pets.module';
import { PetShareEntity } from './entities/pet-share.entity';
import { PetRoleGuard } from './guards/pet-role.guard';
import { TypeOrmSharingRepository } from './repositories/typeorm-sharing.repository';
import { SharingController } from './sharing.controller';
import { SharingService } from './sharing.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([PetShareEntity]),
    AuthModule,
    forwardRef(() => PetsModule),
  ],
  controllers: [SharingController],
  providers: [
    TypeOrmSharingRepository,
    {
      provide: SHARING_REPOSITORY,
      useExisting: TypeOrmSharingRepository,
    },
    SharingService,
    PetRoleGuard,
  ],
  exports: [SHARING_REPOSITORY, SharingService, PetRoleGuard],
})
export class SharingModule {}
