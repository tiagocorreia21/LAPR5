import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { PermissionsService, Resource, Action } from '../services/permissions.service';

/**
 * Guard to protect routes based on permissions
 *
 * Usage in routes:
 * {
 *   path: 'users',
 *   component: UsersComponent,
 *   canActivate: [permissionGuard],
 *   data: {
 *     permission: { resource: 'users', action: 'read' }
 *   }
 * }
 */
export const permissionGuard: CanActivateFn = (route, state) => {
  const permissionsService = inject(PermissionsService);
  const router = inject(Router);

  const permission = route.data['permission'] as { resource: Resource; action: Action };

  if (!permission) {
    console.warn('No permission data found in route');
    return true;
  }

  const hasPermission = permissionsService.can(permission.resource, permission.action);

  if (!hasPermission) {
    console.warn(`Access denied to ${state.url}`);
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};

/**
 * Guard to allow access only to specific roles
 *
 * Usage in routes:
 * {
 *   path: 'admin',
 *   component: AdminComponent,
 *   canActivate: [roleGuard],
 *   data: {
 *     roles: ['ADMIN']
 *   }
 * }
 */
export const roleGuard: CanActivateFn = (route, state) => {
  const permissionsService = inject(PermissionsService);
  const router = inject(Router);

  const allowedRoles = route.data['roles'] as string[];

  if (!allowedRoles || allowedRoles.length === 0) {
    console.warn('No roles defined in route data');
    return true;
  }

  const currentRole = permissionsService.getUserRole();

  // Check if role exists and is in allowed list
  if (!currentRole || !allowedRoles.includes(currentRole)) {
    console.warn(`Role ${currentRole || 'null'} not allowed to access ${state.url}`);
    router.navigate(['/dashboard']);
    return false;
  }

  return true;
};
