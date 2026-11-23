import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class LinkDeviceDTO {
  @ApiProperty({ example: 'dev_01J9XYZ...' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  deviceId!: string;
}
