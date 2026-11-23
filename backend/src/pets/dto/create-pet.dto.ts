import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { IsCalendarDateOrIso8601 } from '../../common/validators/is-calendar-date-or-iso8601.validator';

export class CreatePetDTO {
  @ApiProperty({ example: 'Luna' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name!: string;

  @ApiProperty({ example: 'dog', description: 'Valores habituales: dog | cat | other' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  species!: string;

  @ApiPropertyOptional({ example: 'Mestizo', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  breed?: string | null;

  @ApiPropertyOptional({ example: '2022-05-14', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(32)
  @IsCalendarDateOrIso8601()
  birthDate?: string | null;

  @ApiPropertyOptional({ example: 'https://ejemplo.com/fotos/luna.jpg', nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(2048)
  photoUrl?: string | null;
}
