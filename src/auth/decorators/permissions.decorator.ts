import { SetMetadata } from '@nestjs/common';

export const PERMISSIONS_KEY = 'permissions';

/**
 * Décorateur de route pour spécifier les permissions requises pour accéder à un endpoint.
 * @param permissions Une liste de chaînes de permissions.
 */
export const Permissions = (...permissions: string[]) => SetMetadata(PERMISSIONS_KEY, permissions);
