import { Component, OnInit, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { take } from 'rxjs/operators';

/**
 * Auth Callback Component
 *
 * Handles redirect after successful Auth0 login.
 * Determines user role from Auth0 token and redirects to appropriate dashboard.
 */
@Component({
  selector: 'app-auth-callback',
  standalone: true,
  template: `
    <div class="auth-callback-container">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>Completing sign in...</p>
      </div>
    </div>
  `,
  styles: [`
    .auth-callback-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .loading-spinner {
      text-align: center;
      color: white;
    }

    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    p {
      font-size: 1.2rem;
      font-weight: 500;
    }
  `]
})
export class AuthCallbackComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    this.handleAuthCallback();
  }

  private handleAuthCallback() {
    console.log('[AuthCallback] Starting callback handling...');

    // Check for errors first
    this.auth.error$.pipe(take(1)).subscribe(error => {
      if (error) {
        console.error('[AuthCallback] Auth0 error:', error);
      }
    });

    // Wait for authentication to complete with timeout
    let redirectAttempted = false;

    this.auth.isLoading$.subscribe(isLoading => {
      console.log('[AuthCallback] Auth loading state:', isLoading);

      if (!isLoading && !redirectAttempted) {
        redirectAttempted = true;

        // Authentication complete, check for authenticated state
        this.auth.isAuthenticated$.pipe(take(1)).subscribe(isAuthenticated => {
          console.log('[AuthCallback] Is authenticated:', isAuthenticated);

          if (!isAuthenticated) {
            console.error('[AuthCallback] User not authenticated, redirecting to home');
            this.router.navigate(['/']);
            return;
          }

          // Get user data
          this.auth.user$.pipe(take(1)).subscribe(user => {
            console.log('[AuthCallback] User data received:', user);

            if (!user) {
              console.error('[AuthCallback] No user found after login');
              this.router.navigate(['/']);
              return;
            }

            // Read roles from Auth0 custom claim
            const roles = user['https://schemas.portmanagement.com/roles'] || [];
            const roleArray = Array.isArray(roles) ? roles : [roles];

            console.log('[AuthCallback] User roles:', roleArray);
            console.log('[AuthCallback] User email:', user.email);
            console.log('[AuthCallback] Full user object:', JSON.stringify(user, null, 2));

            // Redirect based on primary role (priority: Administrator > PortAuthority > LogisticOperator > ShippingAgent)
            let targetRoute = '/';

            if (roleArray.includes('Administrator')) {
              targetRoute = '/admin';
              console.log('[AuthCallback] Redirecting to /admin');
            } else if (roleArray.includes('PortAuthority')) {
              targetRoute = '/port-authority';
              console.log('[AuthCallback] Redirecting to /port-authority');
            } else if (roleArray.includes('LogisticOperator')) {
              targetRoute = '/logistics-operator';
              console.log('[AuthCallback] Redirecting to /logistics-operator');
            } else if (roleArray.includes('ShippingAgent')) {
              targetRoute = '/shipping-agent';
              console.log('[AuthCallback] Redirecting to /shipping-agent');
            } else {
              console.warn('[AuthCallback] User has no recognized roles, redirecting to home');
              console.warn('[AuthCallback] Available user properties:', Object.keys(user));
            }

            console.log('[AuthCallback] Final redirect target:', targetRoute);
            this.router.navigate([targetRoute]).then(success => {
              console.log('[AuthCallback] Navigation success:', success);
            }).catch(err => {
              console.error('[AuthCallback] Navigation error:', err);
            });
          });
        });
      }
    });
  }
}

