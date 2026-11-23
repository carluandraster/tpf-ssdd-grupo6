import { CanActivate, ExecutionContext, HttpStatus, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthenticatedRequest } from '../../common/decorators/current-user.decorator';
import { PET_ROLES_KEY } from '../../common/decorators/require-pet-roles.decorator';
import { PetRole } from '../../common/enums/pet-role.enum';
import { ProblemException } from '../../common/errors/problem.exception';
import { SharingService } from '../sharing.service';

@Injectable()
export class PetRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sharingService: SharingService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const allowedRoles = this.reflector.getAllAndOverride<PetRole[] | undefined>(PET_ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!allowedRoles || allowedRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const userId = request.user?.id;
    const petId = request.params?.petId;

    if (!userId) {
      throw new ProblemException({
        status: HttpStatus.UNAUTHORIZED,
        code: 'UNAUTHORIZED',
        detail: 'Usuario no autenticado.',
      });
    }

    if (!petId) {
      throw new ProblemException({
        status: HttpStatus.NOT_FOUND,
        code: 'PET_NOT_FOUND',
        detail: 'La mascota solicitada no existe o no tienes acceso vigente.',
      });
    }

    await this.sharingService.assertPermission(userId, petId, allowedRoles);
    return true;
  }
}
