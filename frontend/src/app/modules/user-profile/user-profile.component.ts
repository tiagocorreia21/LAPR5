import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PermissionsService, UserRole } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  role: UserRole | null;
  department?: string;
  position?: string;
  avatar?: string;
}

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.scss']
})
export class UserProfileComponent implements OnInit {
  userProfile: UserProfile = {
    name: '',
    email: '',
    phone: '',
    role: null,
    department: '',
    position: ''
  };

  isEditing = false;
  originalProfile: UserProfile | null = null;

  constructor(
    private permissionsService: PermissionsService,
    public languageService: LanguageService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserProfile();
  }

  loadUserProfile(): void {
    // Carregar perfil do utilizador (por enquanto dados mock)
    const currentRole = this.permissionsService.getUserRole();
    this.userProfile = {
      name: this.getUserName(),
      email: this.getUserEmail(),
      phone: '+351 123 456 789',
      role: currentRole,
      department: currentRole ? this.getDepartmentByRole(currentRole) : 'Loading...',
      position: currentRole ? this.getPositionByRole(currentRole) : 'Loading...'
    };
  }

  getUserName(): string {
    const role = this.permissionsService.getUserRole();
    if (!role) return 'Loading...';

    const roleNames: Record<UserRole, string> = {
      'ADMIN': 'Administrator',
      'PORT_AUTHORITY': 'Port Officer',
      'LOGISTICS_OPERATOR': 'Logistics Manager',
      'SHIPPING_AGENT': 'Shipping Agent'
    };
    return roleNames[role];
  }

  getUserEmail(): string {
    const role = this.permissionsService.getUserRole();
    if (!role) return 'loading@bilbaoport.com';
    return `${role.toLowerCase().replace('_', '.')}@bilbaoport.com`;
  }

  getDepartmentByRole(role: UserRole): string {
    const departments: Record<UserRole, string> = {
      'ADMIN': 'IT & Systems',
      'PORT_AUTHORITY': 'Port Authority',
      'LOGISTICS_OPERATOR': 'Logistics & Operations',
      'SHIPPING_AGENT': 'Commercial'
    };
    return departments[role];
  }

  getPositionByRole(role: UserRole): string {
    const positions: Record<UserRole, string> = {
      'ADMIN': 'System Administrator',
      'PORT_AUTHORITY': 'Port Authority Officer',
      'LOGISTICS_OPERATOR': 'Logistics Operator',
      'SHIPPING_AGENT': 'Shipping Agent'
    };
    return positions[role];
  }

  getRoleDisplayName(role: UserRole | null): string {
    if (!role) return this.t('loading') || 'Loading...';

    const roleMap: Record<UserRole, string> = {
      'ADMIN': this.t('administrator'),
      'PORT_AUTHORITY': this.t('portAuthorityOfficer'),
      'LOGISTICS_OPERATOR': this.t('logisticsOperator'),
      'SHIPPING_AGENT': this.t('shippingAgent')
    };
    return roleMap[role];
  }

  enableEdit(): void {
    this.originalProfile = { ...this.userProfile };
    this.isEditing = true;
  }

  saveProfile(): void {
    // Aqui você implementaria a chamada ao backend para salvar
    console.log('Saving profile:', this.userProfile);

    // Simulação de salvamento
    setTimeout(() => {
      this.isEditing = false;
      this.originalProfile = null;
      alert(this.t('profileUpdatedSuccessfully'));
    }, 500);
  }

  cancelEdit(): void {
    if (this.originalProfile) {
      this.userProfile = { ...this.originalProfile };
    }
    this.isEditing = false;
    this.originalProfile = null;
  }

  goBack(): void {
    this.router.navigate([this.getHomePath()]);
  }

  getHomePath(): string {
    if (!this.userProfile.role) return '/';

    const homePaths: Record<UserRole, string> = {
      'ADMIN': '/admin',
      'PORT_AUTHORITY': '/port-authority',
      'LOGISTICS_OPERATOR': '/logistics-operator',
      'SHIPPING_AGENT': '/shipping-agent'
    };
    return homePaths[this.userProfile.role];
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
