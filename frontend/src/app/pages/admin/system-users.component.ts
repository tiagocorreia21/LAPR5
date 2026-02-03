import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SystemUserService, SystemUser, CreateUserRequest, AssignRoleRequest } from '../../services/system-user.service';

@Component({
  selector: 'app-system-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './system-users.component.html',
  styleUrls: ['./system-users.component.scss']
})
export class SystemUsersComponent implements OnInit {
  users: SystemUser[] = [];
  loading = false;
  error: string | null = null;
  success: string | null = null;

  // Create user form
  showCreateForm = false;
  newUser: CreateUserRequest = {
    name: '',
    email: ''
  };

  // Available roles
  availableRoles = [
    { value: 'ADMIN', label: 'Administrator' },
    { value: 'PORT_AUTHORITY', label: 'Port Authority' },
    { value: 'LOGISTICS_OPERATOR', label: 'Logistics Operator' },
    { value: 'SHIPPING_AGENT', label: 'Shipping Agent' }
  ];

  constructor(private systemUserService: SystemUserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading = true;
    this.error = null;

    this.systemUserService.getAllUsers().subscribe({
      next: (users) => {
        this.users = users;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to load users: ' + (err.error?.message || err.message);
        this.loading = false;
      }
    });
  }

  createUser(): void {
    if (!this.newUser.name || !this.newUser.email) {
      this.error = 'Please fill in all fields';
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    this.systemUserService.createUser(this.newUser).subscribe({
      next: (user) => {
        this.users.push(user);
        this.success = `User ${user.name} created successfully`;
        this.newUser = { name: '', email: '' };
        this.showCreateForm = false;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to create user: ' + (err.error?.message || err.message);
        this.loading = false;
      }
    });
  }

  assignRole(user: SystemUser, role: string): void {
    this.loading = true;
    this.error = null;
    this.success = null;

    const request: AssignRoleRequest = { role };

    this.systemUserService.assignRole(user.id, request).subscribe({
      next: (updatedUser) => {
        const index = this.users.findIndex(u => u.id === user.id);
        if (index !== -1) {
          this.users[index] = updatedUser;
        }
        this.success = `Role assigned to ${updatedUser.name}`;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to assign role: ' + (err.error?.message || err.message);
        this.loading = false;
      }
    });
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'badge-warning';
      case 'READY_TO_INVITE':
        return 'badge-info';
      case 'INVITED':
        return 'badge-primary';
      case 'ACTIVE':
        return 'badge-success';
      case 'BLOCKED':
        return 'badge-danger';
      default:
        return 'badge-secondary';
    }
  }

  canAssignRole(user: SystemUser): boolean {
    return user.status === 'PENDING' || user.status === 'READY_TO_INVITE';
  }

  canInvite(user: SystemUser): boolean {
    return user.status === 'READY_TO_INVITE';
  }

  cancelCreate(): void {
    this.showCreateForm = false;
    this.newUser = { name: '', email: '' };
    this.error = null;
  }

  toggleCreateForm(): void {
    this.showCreateForm = !this.showCreateForm;
    if (!this.showCreateForm) {
      this.newUser = { name: '', email: '' };
      this.error = null;
    }
  }

  onRoleChange(user: SystemUser): void {
    if (user.role) {
      this.assignRole(user, user.role);
    }
  }

  getRoleLabel(role: string): string {
    const roleMap: { [key: string]: string } = {
      'ADMIN': 'Administrator',
      'PORT_AUTHORITY': 'Port Authority',
      'LOGISTICS_OPERATOR': 'Logistics Operator',
      'SHIPPING_AGENT': 'Shipping Agent',
      'Regular': 'Regular'
    };
    return roleMap[role] || role;
  }

  sendInvitation(userId: number): void {
    const user = this.users.find(u => u.id === userId);
    if (!user) return;

    if (!confirm(`Send invitation to ${user.name} (${user.email})?`)) {
      return;
    }

    this.loading = true;
    this.error = null;
    this.success = null;

    this.systemUserService.sendInvitation(userId).subscribe({
      next: (updatedUser) => {
        const index = this.users.findIndex(u => u.id === userId);
        if (index !== -1) {
          this.users[index] = updatedUser;
        }
        this.success = `Invitation sent to ${updatedUser.name}`;
        this.loading = false;
      },
      error: (err) => {
        this.error = 'Failed to send invitation: ' + (err.error?.message || err.message);
        this.loading = false;
      }
    });
  }
}

