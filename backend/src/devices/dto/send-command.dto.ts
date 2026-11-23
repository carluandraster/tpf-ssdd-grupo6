import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsOptional,
  Max,
  Min,
  Validate,
  ValidationArguments,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';

export enum CollarCommandName {
  FIND_ME = 'find_me',
  REPORT_INTERVAL_S = 'report_interval_s',
}

@ValidatorConstraint({ name: 'collarCommandValueRange', async: false })
class CollarCommandValueRangeConstraint implements ValidatorConstraintInterface {
  validate(value: unknown, args: ValidationArguments): boolean {
    if (typeof value !== 'number' || !Number.isInteger(value)) {
      return false;
    }
    const dto = args.object as SendCommandDTO;
    if (dto.command === CollarCommandName.FIND_ME) {
      return value >= 0 && value <= 60;
    }
    if (dto.command === CollarCommandName.REPORT_INTERVAL_S) {
      return value >= 5 && value <= 3600;
    }
    return true;
  }

  defaultMessage(args: ValidationArguments): string {
    const dto = args.object as SendCommandDTO;
    if (dto.command === CollarCommandName.FIND_ME) {
      return 'Para find_me, value debe ser un entero entre 0 y 60 segundos.';
    }
    if (dto.command === CollarCommandName.REPORT_INTERVAL_S) {
      return 'Para report_interval_s, value debe ser un entero entre 5 y 3600 segundos.';
    }
    return 'El valor del comando está fuera del rango permitido.';
  }
}

export class SendCommandDTO {
  @ApiProperty({ enum: CollarCommandName, example: CollarCommandName.FIND_ME })
  @IsEnum(CollarCommandName)
  command!: CollarCommandName;

  @ApiProperty({
    example: 10,
    description: 'find_me: 0..60 s | report_interval_s: 5..3600 s',
  })
  @IsInt()
  @Validate(CollarCommandValueRangeConstraint)
  value!: number;

  @ApiPropertyOptional({ minimum: 10, maximum: 3600, example: 60 })
  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(3600)
  ttlS?: number;
}
