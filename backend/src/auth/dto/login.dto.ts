import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginDTO {
  @ApiProperty({ example: 'ana@ejemplo.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'claveSegura123' })
  @IsString()
  @IsNotEmpty()
  password!: string;
}
