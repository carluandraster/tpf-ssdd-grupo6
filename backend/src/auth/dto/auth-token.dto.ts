import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { UserResponseDTO } from './user-response.dto';

export class AuthTokenDTO {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ example: 'Bearer', enum: ['Bearer'] })
  tokenType!: 'Bearer';

  @ApiProperty({ example: 3600, description: 'Tiempo de expiración en segundos' })
  expiresIn!: number;

  @ApiPropertyOptional({ type: UserResponseDTO })
  user?: UserResponseDTO;
}
