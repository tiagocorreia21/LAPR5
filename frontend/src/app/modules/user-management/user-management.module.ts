import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { HasPermissionDirective } from '../../directives/has-permission.directive';
import { UserManagementService, User, Auth0User } from '../../services/user-management.service';
import { Subscription, combineLatest } from 'rxjs';
import { filter, take } from 'rxjs/operators';

/**
 * User Management Module
 * Accessible to: ADMIN
 * Handles user accounts, roles, and permissions
 */
@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, FormsModule, HasPermissionDirective],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.scss']
})
export class UserManagementModule implements OnInit, OnDestroy {
  users: any[] = [];
  auth0Users: Auth0User[] = [];
  isLoading = false;
  showCreateForm = false;
  showEditRoleModal = false;
  selectedUser: Auth0User | null = null;
  selectedRoles: string[] = [];
  canCreate = false;
  canUpdate = false;
  canDelete = false;
  canRead = false;

  newUser = {
    name: '',
    email: '',
    role: 'LogisticOperator',
    status: 'active' as 'active' | 'inactive'
  };

  availableRoles = [
    { value: 'Administrator', label: 'Administrator' },
    { value: 'PortAuthority', label: 'Port Authority' },
    { value: 'LogisticOperator', label: 'Logistics Operator' },
    { value: 'ShippingAgent', label: 'Shipping Agent' }
  ];

  private subscriptions = new Subscription();

  constructor(
    public permissionsService: PermissionsService,
    private userService: UserManagementService
  ) {}

  ngOnInit(): void {
    console.log('🔍 User Management initialized');

    // Wait for role to be available, then set up permissions and load data
    const roleSubscription = this.permissionsService.getCurrentRole$().pipe(
      filter(role => role !== null), // Wait until role is loaded
      take(1) // Only do this once
    ).subscribe(role => {
      console.log('🔐 Current Auth0 role:', role);

      // Now that role is available, set up reactive permission checks
      this.setupPermissions();

      // Load users if has read permission
      if (this.canRead) {
        this.loadUsers();
      } else {
        console.warn('❌ No permission to read users');
      }
    });

    this.subscriptions.add(roleSubscription);
  }

  /**
   * Set up reactive permission subscriptions
   * This ensures permissions are always in sync with the current role
   */
  private setupPermissions(): void {
    // Subscribe to create permission
    const createSub = this.permissionsService.can$('users', 'create').subscribe(canCreate => {
      this.canCreate = canCreate;
      console.log('🔐 Permission updated - canCreate:', canCreate);
    });

    // Subscribe to read permission
    const readSub = this.permissionsService.can$('users', 'read').subscribe(canRead => {
      this.canRead = canRead;
      console.log('🔐 Permission updated - canRead:', canRead);
    });

    // Subscribe to update permission
    const updateSub = this.permissionsService.can$('users', 'update').subscribe(canUpdate => {
      this.canUpdate = canUpdate;
      console.log('🔐 Permission updated - canUpdate:', canUpdate);
    });

    // Subscribe to delete permission
    const deleteSub = this.permissionsService.can$('users', 'delete').subscribe(canDelete => {
      this.canDelete = canDelete;
      console.log('🔐 Permission updated - canDelete:', canDelete);
    });

    this.subscriptions.add(createSub);
    this.subscriptions.add(readSub);
    this.subscriptions.add(updateSub);
    this.subscriptions.add(deleteSub);

    console.log('🔐 Permissions:', {
      canCreate: this.canCreate,
      canRead: this.canRead,
      canUpdate: this.canUpdate,
      canDelete: this.canDelete
    });
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  async loadUsers(): Promise<void> {
    console.log('🔍 Loading Auth0 users...');
    console.log('🔐 Permission check - can read users:', this.canRead);

    if (!this.canRead) {
      console.warn('❌ No permission to read users');
      return;
    }

    this.isLoading = true;
    try {
      this.userService.getAllAuth0Users().subscribe({
        next: (users) => {
          console.log('✅ Auth0 users loaded:', users.length, users);
          this.auth0Users = users;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('❌ Error loading Auth0 users:', error);
          this.isLoading = false;
        }
      });
    } catch (error) {
      console.error('❌ Exception loading Auth0 users:', error);
      this.isLoading = false;
    }
  }

  async createUser(): Promise<void> {
    console.log('🔍 Creating user - checking permissions...');

    if (!this.canCreate) {
      console.error('❌ No permission to create users');
      alert('You do not have permission to create users');
      return;
    }

    try {
      console.log('✅ Permission granted, creating user:', this.newUser);
      this.userService.createUser(this.newUser).subscribe({
        next: (response) => {
          console.log('✅ User created successfully:', response);
          const message = response.message || 'User created successfully and invitation email sent!';
          alert(message + '\n\nThe user will receive an email with instructions to set their password and activate their account.');
          this.showCreateForm = false;
          this.resetForm();
          this.loadUsers();
        },
        error: (error) => {
          console.error('❌ Error creating user:', error);
          const errorMessage = error.error?.message || error.message || 'Unknown error occurred';
          alert(`Error creating user: ${errorMessage}\n\nPlease check the console for more details.`);
        }
      });
    } catch (error) {
      console.error('❌ Exception creating user:', error);
      alert('An unexpected error occurred');
    }
  }

  async updateUser(user: Auth0User): Promise<void> {
    if (!this.canUpdate) {
      alert('You do not have permission to update users');
      return;
    }

    try {
      console.log('Opening role editor for user:', user);
      this.selectedUser = user;
      this.selectedRoles = [...user.roles];
      this.showEditRoleModal = true;
    } catch (error) {
      console.error('Error opening role editor:', error);
    }
  }

  async saveUserRoles(): Promise<void> {
    if (!this.selectedUser || this.selectedRoles.length === 0) {
      alert('Please select at least one role');
      return;
    }

    try {
      console.log('Updating roles for user:', this.selectedUser.userId, 'to:', this.selectedRoles);
      this.userService.updateAuth0UserRoles(this.selectedUser.userId, this.selectedRoles).subscribe({
        next: () => {
          console.log('✅ Roles updated successfully');
          alert('User roles updated successfully!');
          this.showEditRoleModal = false;
          this.selectedUser = null;
          this.selectedRoles = [];
          this.loadUsers();
        },
        error: (error) => {
          console.error('❌ Error updating roles:', error);
          alert('Error updating user roles. Please try again.');
        }
      });
    } catch (error) {
      console.error('❌ Exception updating roles:', error);
      alert('An unexpected error occurred');
    }
  }

  toggleRole(role: string): void {
    const index = this.selectedRoles.indexOf(role);
    if (index > -1) {
      this.selectedRoles.splice(index, 1);
    } else {
      this.selectedRoles.push(role);
    }
  }

  isRoleSelected(role: string): boolean {
    return this.selectedRoles.includes(role);
  }

  cancelEditRoles(): void {
    this.showEditRoleModal = false;
    this.selectedUser = null;
    this.selectedRoles = [];
  }

  async deleteUser(userId: number): Promise<void> {
    alert('Delete functionality not available for Auth0 users. Please use Auth0 Dashboard to remove users.');
    return;
  }

  getStatusClass(emailVerified: boolean): string {
    return emailVerified ? 'status-active' : 'status-inactive';
  }

  getStatusText(emailVerified: boolean): string {
    return emailVerified ? 'Verified' : 'Pending';
  }

  getRoleClass(roles: string[]): string {
    if (roles.includes('Administrator')) return 'role-admin';
    if (roles.includes('PortAuthority')) return 'role-port';
    if (roles.includes('LogisticOperator')) return 'role-logistics';
    if (roles.includes('ShippingAgent')) return 'role-shipping';
    return '';
  }

  getRolesDisplay(roles: string[]): string {
    return roles.join(', ');
  }

  resetForm(): void {
    this.newUser = {
      name: '',
      email: '',
      role: 'LogisticOperator',
      status: 'active'
    };
  }
}
