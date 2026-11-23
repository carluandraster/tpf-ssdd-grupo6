import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsISO8601, IsOptional } from 'class-validator';
import { ShareablePetRole } from '../../common/enums/pet-role.enum';

export class UpdateShareDTO {
  @ApiPropertyOptional({ enum: ShareablePetRole, example: ShareablePetRole.VIEWER })
  @IsOptional()
  @IsEnum(ShareablePetRole)
  role?: ShareablePetRole;

  @ApiPropertyOptional({
    example: '2026-12-15T18:00:00.000Z',
    nullable: true,
    description: 'Nueva fecha/hora de expiración en ISO 8601 UTC o null para quitar vencimiento',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  expiresAt?: string | null;
}
