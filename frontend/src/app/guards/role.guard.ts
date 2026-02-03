import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { map } from 'rxjs/operators';

/**
 * Role-Based Authorization Guard (Pure SPA - No SSR)
 *
 * Checks if the authenticated user has one of the required roles from Auth0 token.
 * Roles are read from the custom claim: https://schemas.portmanagement.com/roles
 *
 * Usage:
 * {
 *   path: 'admin',
 *   canActivate: [authGuardFn, roleGuardFn(['admin'])],
 *   component: AdminComponent
 * }
 *
 * @param allowedRoles - Single role string or array of allowed roles
 * @returns CanActivateFn that checks user roles from Auth0 token
 */
export const roleGuardFn = (allowedRoles: string | string[]): CanActivateFn => {
  return (route, state) => {
    const auth = inject(AuthService);
    const router = inject(Router);

    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];

    return auth.user$.pipe(
      map(user => {
        if (!user) {
          console.warn('[RoleGuard] No user found, redirecting to unauthorized');
          router.navigate(['/unauthorized']);
          return false;
        }

        // Read roles from Auth0 custom claim
        // This claim must be added via Auth0 Action (see AUTH_REFACTOR_ANALYSIS.md)
        const userRoles = user['https://schemas.portmanagement.com/roles'] || [];

        // Convert to array if it's a single string
        const roleArray = Array.isArray(userRoles) ? userRoles : [userRoles];

        // Check if user has at least one of the required roles
        const hasRole = roles.some(role => roleArray.includes(role));

        if (!hasRole) {
          console.warn(
            `[RoleGuard] Access denied. Required: [${roles.join(', ')}], User has: [${roleArray.join(', ')}]`
          );
          router.navigate(['/unauthorized']);
          return false;
        }

        return true;
      })
    );
  };
};

