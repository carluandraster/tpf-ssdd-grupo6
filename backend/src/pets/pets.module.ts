import { forwardRef, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { PET_REPOSITORY } from '../common/constants/injection-tokens';
import { SharingModule } from '../sharing/sharing.module';
import { PetEntity } from './entities/pet.entity';
import { PetController } from './pet.controller';
import { PetService } from './pet.service';
import { TypeOrmPetRepository } from './repositories/typeorm-pet.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([PetEntity]),
    AuthModule,
    forwardRef(() => SharingModule),
  ],
  controllers: [PetController],
  providers: [
    TypeOrmPetRepository,
    {
      provide: PET_REPOSITORY,
      useExisting: TypeOrmPetRepository,
    },
    PetService,
  ],
  exports: [PET_REPOSITORY, PetService],
})
export class PetsModule {}
