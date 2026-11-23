import { SetMetadata } from '@nestjs/common';
import { PetRole } from '../enums/pet-role.enum';

export const PET_ROLES_KEY = 'pet_roles';

export const RequirePetRoles = (...roles: PetRole[]) => SetMetadata(PET_ROLES_KEY, roles);
