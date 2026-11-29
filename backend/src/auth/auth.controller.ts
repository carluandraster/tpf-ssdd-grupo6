import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import {
  ApiProblemResponse,
  ApiUnauthorizedProblemResponse,
  ApiValidationProblemResponse,
} from '../common/decorators/api-problem-response.decorator';
import { AuthenticatedUser, CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthService } from './auth.service';
import { AuthTokenDTO } from './dto/auth-token.dto';
import { LoginDTO } from './dto/login.dto';
import { RegisterDTO } from './dto/register.dto';
import { UserResponseDTO } from './dto/user-response.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Registra un nuevo usuario y devuelve un token JWT' })
  @ApiCreatedResponse({ type: AuthTokenDTO })
  @ApiValidationProblemResponse('Datos de registro inválidos o faltantes', [
    { field: 'email', message: 'email must be an email' },
    { field: 'password', message: 'password must be longer than or equal to 8 characters' },
  ])
  @ApiProblemResponse({
    status: HttpStatus.CONFLICT,
    description: 'Ya existe una cuenta registrada con el correo electrónico indicado',
    code: 'EMAIL_ALREADY_EXISTS',
    detail: 'Ya existe una cuenta registrada con ese correo electrónico.',
  })
  async register(@Body() dto: RegisterDTO): Promise<AuthTokenDTO> {
    return this.authService.register(dto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Autentica un usuario existente y devuelve un token JWT' })
  @ApiOkResponse({ type: AuthTokenDTO })
  @ApiValidationProblemResponse('Credenciales con formato inválido o faltantes', [
    { field: 'email', message: 'email must be an email' },
  ])
  @ApiUnauthorizedProblemResponse(
    'Correo electrónico o contraseña incorrectos, o cuenta inactiva',
    'INVALID_CREDENTIALS',
    'Correo electrónico o contraseña incorrectos.',
  )
  async login(@Body() dto: LoginDTO): Promise<AuthTokenDTO> {
    return this.authService.login(dto);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Devuelve el perfil del usuario autenticado' })
  @ApiOkResponse({ type: UserResponseDTO })
  @ApiUnauthorizedProblemResponse()
  async me(@CurrentUser() user: AuthenticatedUser): Promise<UserResponseDTO> {
    return this.authService.getProfile(user.id);
  }
}
