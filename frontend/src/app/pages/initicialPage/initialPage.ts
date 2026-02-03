import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { PermissionsService } from '../../services/permissions.service';
import { LoginButtonComponent } from '../../components/login-button.component';

@Component({
  selector: 'app-initial-page',
  standalone: true,
  imports: [LoginButtonComponent],
  templateUrl: './initialPage.html',
  styleUrls: ['./initialPage.scss'],
})
export class InitialPage {
  constructor(
    private permissionsService: PermissionsService,
    private router: Router
  ) {}

  navigateToRole(role: 'ADMIN' | 'PORT_AUTHORITY' | 'LOGISTICS_OPERATOR' | 'SHIPPING_AGENT', path: string): void {
    console.log('🚀 Navigating to role:', role, 'path:', path);

    // Set the user role in the permissions service
    this.permissionsService.setUserRole(role);
    console.log('✅ Role set to:', this.permissionsService.getUserRole());

    // Navigate to the appropriate dashboard
    this.router.navigate([path]).then(success => {
      console.log('Navigation result:', success ? '✅ Success' : '❌ Failed');
    }).catch(error => {
      console.error('❌ Navigation error:', error);
    });
  }
}

