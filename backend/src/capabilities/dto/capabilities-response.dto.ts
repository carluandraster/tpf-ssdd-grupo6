import { ApiProperty } from '@nestjs/swagger';

export class CapabilitiesResponseDTO {
  @ApiProperty({ example: '1' })
  apiVersion!: string;

  @ApiProperty({ example: ['sharing-roles'], type: [String] })
  variants!: string[];
}
