import { mergeApplicationConfig, ApplicationConfig } from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';
import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';
import { AuthService } from '@auth0/auth0-angular';
import { of } from 'rxjs';

// Mock AuthService for SSR - prevents "location is not defined" errors
const mockAuthService = {
  isAuthenticated$: of(false),
  isLoading$: of(false),
  user$: of(null),
  error$: of(null),
  loginWithRedirect: () => {},
  logout: () => {},
  getAccessTokenSilently: () => of(null),
  handleRedirectCallback: () => of(undefined)
};

const serverConfig: ApplicationConfig = {
  providers: [
    provideServerRendering(withRoutes(serverRoutes)),
    // Override AuthService with mock for SSR
    { provide: AuthService, useValue: mockAuthService }
  ]
};

export const config = mergeApplicationConfig(appConfig, serverConfig);

