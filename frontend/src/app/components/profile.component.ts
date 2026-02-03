import { Component, inject, PLATFORM_ID } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  template: `
    @if (auth && (auth.isLoading$ | async)) {
      <div class="loading-text">Loading profile...</div>
    }

    @if (auth && (auth.isAuthenticated$ | async) && (auth.user$ | async); as user) {
      <div class="profile-container">
        @if (user.picture) {
          <img
            [src]="user.picture"
            [alt]="user.name || 'User'"
            class="profile-picture"
          />
        } @else {
          <div class="profile-avatar-placeholder">
            <i class="fa fa-user"></i>
          </div>
        }
        <div class="profile-info">
          <div class="profile-name">
            {{ user.name || 'User' }}
          </div>
          <div class="profile-email">
            {{ user.email }}
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .profile-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
    }

    .profile-picture {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid rgba(0, 176, 240, 0.5);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
    }

    .profile-picture:hover {
      transform: scale(1.05);
      border-color: #00b0f0;
      box-shadow: 0 4px 12px rgba(0, 176, 240, 0.4);
    }

    .profile-avatar-placeholder {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, rgba(0, 176, 240, 0.2), rgba(1, 114, 177, 0.3));
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid rgba(0, 176, 240, 0.5);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    }

    .profile-avatar-placeholder i {
      font-size: 1.5rem;
      color: #00b0f0;
    }

    .profile-info {
      text-align: center;
      width: 100%;
    }

    .profile-name {
      font-size: 0.95rem;
      font-weight: 600;
      color: #f7fafc;
      margin-bottom: 0.25rem;
      word-wrap: break-word;
      line-height: 1.2;
    }

    .profile-email {
      font-size: 0.75rem;
      color: #8ab1d4;
      word-wrap: break-word;
      line-height: 1.2;
    }

    .loading-text {
      text-align: center;
      color: #8ab1d4;
      font-size: 0.85rem;
      padding: 1rem;
    }
  `]
})
export class ProfileComponent {
  protected auth = inject(AuthService, { optional: true });
  private platformId = inject(PLATFORM_ID);
  protected isBrowser = isPlatformBrowser(this.platformId);
}

