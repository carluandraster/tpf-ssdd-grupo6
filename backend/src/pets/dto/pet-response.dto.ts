import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationMetaDTO } from '../../common/dto/pagination.dto';
import { PetRole } from '../../common/enums/pet-role.enum';

export class PetResponseDTO {
  @ApiProperty({ example: '4f391ec2-6740-4a8e-a4a1-8c80e719c204' })
  id!: string;

  @ApiProperty({ example: 'Luna' })
  name!: string;

  @ApiProperty({ example: 'dog' })
  species!: string;

  @ApiPropertyOptional({ example: 'Mestizo', nullable: true })
  breed!: string | null;

  @ApiPropertyOptional({ example: '2022-05-14', nullable: true })
  birthDate!: string | null;

  @ApiPropertyOptional({ example: 'https://ejemplo.com/fotos/luna.jpg', nullable: true })
  photoUrl!: string | null;

  @ApiProperty({ example: null, nullable: true })
  deviceId!: string | null;

  @ApiProperty({ example: '2026-11-23T14:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-11-23T14:00:00.000Z' })
  updatedAt!: string;

  @ApiPropertyOptional({
    enum: PetRole,
    example: PetRole.OWNER,
    description: 'Rol efectivo del usuario autenticado sobre la mascota (extensión sharing-roles)',
  })
  role!: PetRole;
}

export class PaginatedPetsResponseDTO {
  @ApiProperty({ type: [PetResponseDTO] })
  data!: PetResponseDTO[];

  @ApiProperty({ type: PaginationMetaDTO })
  meta!: PaginationMetaDTO;
}
