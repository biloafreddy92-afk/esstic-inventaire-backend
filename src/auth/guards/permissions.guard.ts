import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';
import { User } from '../../users/entities/user.entity';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    
    // Si aucune permission n'est requise pour la route, autoriser l'accès.
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const { user }: { user: User } = context.switchToHttp().getRequest();

    // Vérifie que l'objet utilisateur et ses permissions sont bien présents.
    // Cela suppose que JwtAuthGuard a déjà été exécuté.
    if (!user || !user.role || !user.role.permissions) {
      throw new ForbiddenException('Accès refusé. Les informations de rôle et de permissions sont manquantes.');
    }

    const userPermissions = user.role.permissions.map(p => p.name);

    // Vérifie si l'utilisateur possède TOUTES les permissions requises.
    const hasAllPermissions = requiredPermissions.every(permission => userPermissions.includes(permission));

    if (!hasAllPermissions) {
      throw new ForbiddenException('Vous n\'avez pas les permissions suffisantes pour effectuer cette action.');
    }

    return true;
  }
}
