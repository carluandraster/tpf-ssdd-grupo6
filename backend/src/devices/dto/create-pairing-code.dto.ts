import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';

export class CreatePairingCodeDTO {
  @ApiPropertyOptional({ example: 'Collar de Luna' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  label?: string;
}
