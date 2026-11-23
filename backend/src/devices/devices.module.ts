import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from '../auth/auth.module';
import { PAIRING_CODE_REPOSITORY } from '../common/constants/injection-tokens';
import { OvenbirdModule } from '../ovenbird/ovenbird.module';
import { PetsModule } from '../pets/pets.module';
import { SharingModule } from '../sharing/sharing.module';
import { DeviceController } from './device.controller';
import { DeviceService } from './device.service';
import { PairingCodeEntity } from './entities/pairing-code.entity';
import { TypeOrmPairingCodeRepository } from './repositories/typeorm-pairing-code.repository';

@Module({
  imports: [
    TypeOrmModule.forFeature([PairingCodeEntity]),
    AuthModule,
    PetsModule,
    SharingModule,
    OvenbirdModule,
  ],
  controllers: [DeviceController],
  providers: [
    TypeOrmPairingCodeRepository,
    {
      provide: PAIRING_CODE_REPOSITORY,
      useExisting: TypeOrmPairingCodeRepository,
    },
    DeviceService,
  ],
  exports: [PAIRING_CODE_REPOSITORY, DeviceService],
})
export class DevicesModule {}
