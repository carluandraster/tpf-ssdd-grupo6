import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class UserResponseDTO {
  @ApiProperty({ example: '2b86d6ec-68cb-4950-a822-2df8c8f51f10' })
  id!: string;

  @ApiProperty({ example: 'ana@ejemplo.com' })
  email!: string;

  @ApiProperty({ example: 'Ana García' })
  name!: string;

  @ApiPropertyOptional({ example: '+54 11 5555-1234', nullable: true })
  phone!: string | null;
}
