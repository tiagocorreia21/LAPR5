import { inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { CanActivateFn } from '@angular/router';
import { map } from 'rxjs/operators';

/**
 * Authentication Guard (Pure SPA - No SSR)
 *
 * Ensures user is authenticated via Auth0 before accessing protected routes.
 * If not authenticated, redirects to Auth0 Universal Login.
 */
export const authGuardFn: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);

  return auth.isAuthenticated$.pipe(
    map(isAuthenticated => {
      if (!isAuthenticated) {
        // Store intended URL for redirect after login
        auth.loginWithRedirect({
          appState: { target: state.url }
        });
        return false;
      }
      return true;
    })
  );
};

