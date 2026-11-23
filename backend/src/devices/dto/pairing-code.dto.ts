import { ApiProperty } from '@nestjs/swagger';

export class PairingCodeDTO {
  @ApiProperty({ example: 'AB12-CD34' })
  code!: string;

  @ApiProperty({ example: '2026-11-23T14:10:00.000Z' })
  expiresAt!: string;
}
