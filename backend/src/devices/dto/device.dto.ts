import { ApiProperty } from '@nestjs/swagger';
import { PaginationMetaDTO } from '../../common/dto/pagination.dto';

export class DeviceDTO {
  @ApiProperty({ example: 'dev_01J9XYZ' })
  deviceId!: string;

  @ApiProperty({ example: 'Unidad Collar 1' })
  name!: string;

  @ApiProperty({ example: 'ob.lora.unit' })
  productId!: string;

  @ApiProperty({ example: true })
  online!: boolean;

  @ApiProperty({ example: '2026-11-23T14:00:00.000Z', nullable: true })
  lastSeenAt!: string | null;

  @ApiProperty({ example: null, nullable: true })
  petId!: string | null;
}

export class PaginatedDevicesResponseDTO {
  @ApiProperty({ type: [DeviceDTO] })
  data!: DeviceDTO[];

  @ApiProperty({ type: PaginationMetaDTO })
  meta!: PaginationMetaDTO;
}
