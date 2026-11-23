import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';

export class EmbedTokenRequestDTO {
  @ApiPropertyOptional({ type: [String], maxItems: 50, example: ['dev_01J9XYZ'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(50)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  deviceIds?: string[];

  @ApiPropertyOptional({ example: '4f391ec2-6740-4a8e-a4a1-8c80e719c204' })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  petId?: string;

  @ApiPropertyOptional({ minimum: 30, maximum: 3600, default: 900 })
  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(3600)
  ttlS?: number;
}
