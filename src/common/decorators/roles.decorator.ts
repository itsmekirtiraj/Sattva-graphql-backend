import { SetMetadata } from '@nestjs/common';

export enum UserRole {
  USER = 'USER',
  DIETITIAN = 'DIETITIAN',
  ADMIN = 'ADMIN',
}

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
