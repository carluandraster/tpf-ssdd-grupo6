import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { IsCalendarDateOrIso8601 } from '../../common/validators/is-calendar-date-or-iso8601.validator';

export class UpdatePetDTO {
  @ApiPropertyOptional({ example: 'Luna' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/u, { message: 'name no puede contener solo espacios' })
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: 'dog' })
  @ValidateIf((_object, value) => value !== undefined)
  @IsString()
  @IsNotEmpty()
  @Matches(/\S/u, { message: 'species no puede contener solo espacios' })
  @MaxLength(50)
  species?: string;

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

  @ApiPropertyOptional({
    example: 'https://ejemplo.com/fotos/luna.jpg',
    nullable: true,
    description: 'URL HTTP o HTTPS, o null para quitar la foto',
  })
  @IsOptional()
  @IsString()
  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, require_tld: false })
  @MaxLength(2048)
  photoUrl?: string | null;
}
