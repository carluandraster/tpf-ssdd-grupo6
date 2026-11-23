import { ApiProperty } from '@nestjs/swagger';

export class EmbedTokenDTO {
  @ApiProperty({ example: 'ob_emb_...' })
  token!: string;

  @ApiProperty({ example: '2026-11-23T14:15:00.000Z' })
  expiresAt!: string;
}
