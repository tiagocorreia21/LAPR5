import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '@auth0/auth0-angular';
import { AuthActivationService } from '../../services/auth-activation.service';

@Component({
  selector: 'app-activation',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './activation.component.html',
  styleUrls: ['./activation.component.scss']
})
export class ActivationComponent implements OnInit {
  loading = true;
  success = false;
  error: string | null = null;
  userName: string | null = null;
  userRole: string | null = null;

  constructor(
    private authService: AuthService,
    private activationService: AuthActivationService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check if user is authenticated
    this.authService.isAuthenticated$.subscribe(isAuthenticated => {
      if (!isAuthenticated) {
        // Redirect to login if not authenticated
        this.authService.loginWithRedirect({
          appState: { target: '/activate' }
        });
      } else {
        // User is authenticated, proceed with activation
        this.activateAccount();
      }
    });
  }

  activateAccount(): void {
    this.loading = true;
    this.error = null;

    this.activationService.activateAccount().subscribe({
      next: (response) => {
        this.success = true;
        this.userName = response.user.name;
        this.userRole = this.formatRole(response.user.role);
        this.loading = false;

        // Redirect to appropriate dashboard after 3 seconds
        setTimeout(() => {
          this.redirectToDashboard(response.user.role);
        }, 3000);
      },
      error: (err) => {
        this.loading = false;
        this.success = false;

        if (err.status === 401) {
          this.error = 'Authentication failed. Please log in again.';
        } else if (err.status === 404) {
          this.error = 'User account not found. Please contact an administrator.';
        } else if (err.status === 400) {
          this.error = err.error?.message || 'Account cannot be activated at this time.';
        } else {
          this.error = 'An unexpected error occurred during activation. Please try again or contact support.';
        }
      }
    });
  }

  redirectToDashboard(role: string): void {
    const roleMap: { [key: string]: string } = {
      'Administrator': '/admin',
      'PortAuthor': '/port-authority',
      'Operator': '/logistics-operator',
      'ShippingAgent': '/shipping-agent',
      'Regular': '/admin'
    };

    const route = roleMap[role] || '/admin';
    this.router.navigate([route]);
  }

  formatRole(role: string): string {
    const roleLabels: { [key: string]: string } = {
      'Administrator': 'Administrator',
      'PortAuthor': 'Port Authority',
      'Operator': 'Logistics Operator',
      'ShippingAgent': 'Shipping Agent',
      'Regular': 'Regular User'
    };

    return roleLabels[role] || role;
  }

  goToDashboard(): void {
    if (this.userRole) {
      const role = Object.keys({
        'Administrator': 'Administrator',
        'Port Authority': 'PortAuthor',
        'Logistics Operator': 'Operator',
        'Shipping Agent': 'ShippingAgent'
      }).find(key => this.formatRole(key as string) === this.userRole);

      if (role) {
        this.redirectToDashboard(role);
      }
    } else {
      this.router.navigate(['/']);
    }
  }

  contactSupport(): void {
    // You can implement this to open a support modal or redirect to a contact page
    alert('Please contact support at support@absanteeport.com');
  }
}

