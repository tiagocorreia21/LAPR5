import { Component, inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-logout-button',
  standalone: true,
  template: `
    <button
      (click)="logout()"
      class="logout-button"
    >
      <i class="fa fa-sign-out"></i>
      <span>Log Out</span>
    </button>
  `,
  styles: [`
    .logout-button {
      width: 100%;
      padding: 0.75rem 1rem;
      background: linear-gradient(135deg, rgba(252, 129, 129, 0.35), rgba(229, 62, 62, 0.25));
      border: 1px solid rgba(252, 129, 129, 0.6);
      border-radius: 0.75rem;
      color: #ff6b6b;
      font-size: 0.95rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      box-shadow: 0 2px 8px rgba(252, 129, 129, 0.3), inset 0 1px 0 rgba(255, 255, 255, 0.1);
    }

    .logout-button:hover {
      background: linear-gradient(135deg, rgba(252, 129, 129, 0.5), rgba(229, 62, 62, 0.35));
      border-color: rgba(252, 129, 129, 0.8);
      color: #fff;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(252, 129, 129, 0.5), inset 0 1px 0 rgba(255, 255, 255, 0.15);
    }

    .logout-button:active {
      transform: translateY(0);
      box-shadow: 0 2px 6px rgba(252, 129, 129, 0.4);
    }

    .logout-button i {
      font-size: 1.1rem;
      color: #ff6b6b;
    }

    .logout-button:hover i {
      color: #fff;
    }
  `]
})
export class LogoutButtonComponent {
  private auth = inject(AuthService, { optional: true });
  private platformId = inject(PLATFORM_ID);

  logout(): void {
    if (isPlatformBrowser(this.platformId) && this.auth) {
      this.auth.logout({
        logoutParams: {
          returnTo: window.location.origin
        }
      });
    }
  }
}

