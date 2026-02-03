import {
  ApplicationConfig,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection
} from '@angular/core';
import {provideRouter, RouteReuseStrategy} from '@angular/router';
import {provideHttpClient, withFetch, withInterceptors} from '@angular/common/http';

import {provideAuth0, authHttpInterceptorFn} from '@auth0/auth0-angular';
import {routes} from './app.routes';
import {environment} from '../environments/environment';
import {NoReuseRouteStrategy} from './services/no-reuse-route-strategy';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),

    provideRouter(routes),

    // Custom route reuse strategy to ensure components reload on navigation
    { provide: RouteReuseStrategy, useClass: NoReuseRouteStrategy },

    provideHttpClient(
      withFetch(),
      withInterceptors([authHttpInterceptorFn])
    ),

    provideAuth0({
      domain: environment.auth0.domain,
      clientId: environment.auth0.clientId,
      authorizationParams: {
        redirect_uri: `${window.location.origin}/callback`,
        audience: environment.auth0.audience
      },
      cacheLocation: 'localstorage',              // SPA cache (persists across tabs)
      useRefreshTokens: true,                      // Enable refresh tokens for long sessions
      httpInterceptor: {
        // CRITICAL: Add Authorization: Bearer token to all API calls
        allowedList: [
          `${environment.apiUrl}/*`,               // Backend API (http://localhost:8080/api/*)
          'http://localhost:8080/api/*',           // Explicit fallback
          'https://localhost:5001/api/*',          // HTTPS backend
          'http://localhost:4000/api/*'            // OEM Node.js backend
        ]
      }
    })
  ]
};
