import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ShareablePetRole } from '../../common/enums/pet-role.enum';

export class PetShareResponseDTO {
  @ApiProperty({ example: '9e2e07a5-a23d-43ef-a1ab-7b36b8473501' })
  id!: string;

  @ApiProperty({ example: '4f391ec2-6740-4a8e-a4a1-8c80e719c204' })
  petId!: string;

  @ApiProperty({ example: '9a6b06fa-3a89-4c99-82f2-b91e6b3f0f81' })
  userId!: string;

  @ApiProperty({ example: 'paseador@ejemplo.com' })
  userEmail!: string;

  @ApiPropertyOptional({ example: 'Carlos Pérez' })
  userName?: string;

  @ApiProperty({ enum: ShareablePetRole, example: ShareablePetRole.CAREGIVER })
  role!: ShareablePetRole;

  @ApiPropertyOptional({ example: '2026-12-01T18:00:00.000Z', nullable: true })
  expiresAt!: string | null;

  @ApiProperty({ example: '2026-11-23T14:00:00.000Z' })
  createdAt!: string;
}
