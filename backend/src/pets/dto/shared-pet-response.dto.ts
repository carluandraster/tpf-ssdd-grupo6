import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDTO } from '../../common/dto/pagination.dto';
import { PetRole, ShareablePetRole } from '../../common/enums/pet-role.enum';
import { PetResponseDTO } from './pet-response.dto';

export class SharedPetResponseDTO extends PetResponseDTO {
  @ApiProperty({ example: '9e2e07a5-a23d-43ef-a1ab-7b36b8473501' })
  shareId!: string;

  @ApiProperty({ enum: ShareablePetRole, example: ShareablePetRole.CAREGIVER })
  declare role: PetRole;

  @ApiPropertyOptional({ example: '2026-12-01T18:00:00.000Z', nullable: true })
  expiresAt!: string | null;

  @ApiPropertyOptional({ example: 'Ana García' })
  ownerName?: string;

  @ApiPropertyOptional({ example: 'ana@ejemplo.com' })
  ownerEmail?: string;
}

export class PaginatedSharedPetsResponseDTO {
  @ApiProperty({ type: [SharedPetResponseDTO] })
  data!: SharedPetResponseDTO[];

  @ApiProperty({ type: PaginationMetaDTO })
  meta!: PaginationMetaDTO;
}
