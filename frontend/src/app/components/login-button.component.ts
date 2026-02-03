import { Component, inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-login-button',
  standalone: true,
  template: `
    <button
      type="button"
      (click)="loginWithRedirect()"
      class="button login"
    >
      Log In
    </button>
  `
})
export class LoginButtonComponent {
  private auth = inject(AuthService);
  private platformId = inject(PLATFORM_ID);

  loginWithRedirect(): void {
    if (!isPlatformBrowser(this.platformId)) {
      console.warn('[LoginButton] Not in browser context, skipping login');
      return;
    }

    if (!this.auth) {
      console.error('[LoginButton] Auth0 service not available');
      return;
    }

    console.log('[LoginButton] Initiating Auth0 login redirect...');

    // Force login screen, never allow sign-up
    // Sign-up is disabled - users must be invited by admins
    this.auth.loginWithRedirect({
      authorizationParams: {
        screen_hint: 'login'  // Forces login screen, prevents sign-up
      }
    });
  }
}

