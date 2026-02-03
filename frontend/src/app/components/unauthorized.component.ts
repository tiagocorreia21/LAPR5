import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule } from '@angular/common';

/**
 * Unauthorized Access Component
 *
 * Displayed when user tries to access a route without proper role permissions.
 */
@Component({
  selector: 'app-unauthorized',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="unauthorized-container">
      <div class="unauthorized-card">
        <div class="icon-warning">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </div>

        <h1>Access Denied</h1>
        <p class="message">
          You don't have permission to access this page.
        </p>
        <p class="sub-message">
          If you believe this is an error, please contact your system administrator.
        </p>

        <div class="action-buttons">
          <button (click)="goHome()" class="btn-primary">
            Go to Home
          </button>
          <button (click)="logout()" class="btn-secondary">
            Sign Out
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 2rem;
    }

    .unauthorized-card {
      background: white;
      border-radius: 12px;
      padding: 3rem 2rem;
      max-width: 500px;
      text-align: center;
      box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    }

    .icon-warning {
      width: 80px;
      height: 80px;
      margin: 0 auto 2rem;
      color: #f59e0b;
    }

    .icon-warning svg {
      width: 100%;
      height: 100%;
    }

    h1 {
      font-size: 2rem;
      font-weight: 700;
      color: #1f2937;
      margin-bottom: 1rem;
    }

    .message {
      font-size: 1.125rem;
      color: #4b5563;
      margin-bottom: 0.5rem;
    }

    .sub-message {
      font-size: 0.875rem;
      color: #6b7280;
      margin-bottom: 2rem;
    }

    .action-buttons {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    button {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 6px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .btn-primary {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }

    .btn-secondary {
      background: #e5e7eb;
      color: #1f2937;
    }

    .btn-secondary:hover {
      background: #d1d5db;
    }
  `]
})
export class UnauthorizedComponent {
  constructor(
    private router: Router,
    private auth: AuthService
  ) {}

  goHome() {
    this.router.navigate(['/']);
  }

  logout() {
    this.auth.logout({
      logoutParams: {
        returnTo: window.location.origin
      }
    });
  }
}

