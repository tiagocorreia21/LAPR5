import { Component, inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { LoginButtonComponent } from '../components/login-button.component';
import { LogoutButtonComponent } from '../components/logout-button.component';
import { ProfileComponent } from '../components/profile.component';

@Component({
  selector: 'app-auth0-demo',
  standalone: true,
  imports: [CommonModule, LoginButtonComponent, LogoutButtonComponent, ProfileComponent],
  template: `
    <div class="app-container">
      <!-- Loading State -->
      @if (auth && (auth.isLoading$ | async)) {
        <div class="loading-state">
          <div class="loading-text">Loading...</div>
        </div>
      }

      <!-- Error State -->
      @if (auth && (auth.error$ | async); as error) {
        <div class="error-state">
          <div class="error-title">Oops!</div>
          <div class="error-message">Something went wrong</div>
          <div class="error-sub-message">{{ error.message }}</div>
        </div>
      }

      <!-- Main Content -->
      @if (!auth || (!(auth.isLoading$ | async) && !(auth.error$ | async))) {
        <div class="main-card-wrapper">
          <img
            src="https://cdn.auth0.com/quantum-assets/dist/latest/logos/auth0/auth0-lockup-en-ondark.png"
            alt="Auth0 Logo"
            class="auth0-logo"
          />
          <h1 class="main-title">Welcome to Sample0</h1>

          <!-- Authenticated State -->
          @if (auth && (auth.isAuthenticated$ | async)) {
            <div class="logged-in-section">
              <div class="logged-in-message">✅ Successfully authenticated!</div>
              <h2 class="profile-section-title">Your Profile</h2>
              <div class="profile-card">
                <app-profile />
              </div>
              <app-logout-button />
            </div>
          } @else {
            <!-- Unauthenticated State -->
            <div class="action-card">
              <p class="action-text">Get started by signing in to your account</p>
              <app-login-button />
            </div>
          }
        </div>
      }
    </div>
  `,
  styles: []
})
export class Auth0DemoComponent {
  protected auth = inject(AuthService, { optional: true });
  private platformId = inject(PLATFORM_ID);
  protected isBrowser = isPlatformBrowser(this.platformId);
}

