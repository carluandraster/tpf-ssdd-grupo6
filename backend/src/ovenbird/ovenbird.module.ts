import { Module } from '@nestjs/common';
import { OVENBIRD_GATEWAY } from '../common/constants/injection-tokens';
import { OvenbirdSdkAdapter } from './ovenbird-sdk.adapter';

@Module({
  providers: [
    OvenbirdSdkAdapter,
    {
      provide: OVENBIRD_GATEWAY,
      useExisting: OvenbirdSdkAdapter,
    },
  ],
  exports: [OVENBIRD_GATEWAY, OvenbirdSdkAdapter],
})
export class OvenbirdModule {}
