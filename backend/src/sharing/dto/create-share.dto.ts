import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsISO8601, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ShareablePetRole } from '../../common/enums/pet-role.enum';

export class CreateShareDTO {
  @ApiPropertyOptional({
    example: 'paseador@ejemplo.com',
    description: 'Correo electrónico del usuario destinatario (requerido si no se envía targetUserId)',
  })
  @IsOptional()
  @IsEmail()
  targetEmail?: string;

  @ApiPropertyOptional({
    example: '9a6b06fa-3a89-4c99-82f2-b91e6b3f0f81',
    description: 'ID del usuario destinatario (requerido si no se envía targetEmail)',
  })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  targetUserId?: string;

  @ApiProperty({ enum: ShareablePetRole, example: ShareablePetRole.CAREGIVER })
  @IsEnum(ShareablePetRole)
  role!: ShareablePetRole;

  @ApiPropertyOptional({
    example: '2026-12-01T18:00:00.000Z',
    nullable: true,
    description: 'Fecha/hora de vencimiento en ISO 8601 UTC; omitir o null para acceso indefinido',
  })
  @IsOptional()
  @IsISO8601({ strict: true })
  expiresAt?: string | null;
}
