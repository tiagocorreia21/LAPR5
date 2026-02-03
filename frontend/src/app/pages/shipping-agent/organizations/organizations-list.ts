import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Shipping Agent Organizations List Component
 * Displays and manages shipping agent organizations
 * Following Port Authority design pattern
 */

interface Organization {
  id: string;
  name: string;
  code: string;
  contactsCount: number;
  activeVisitsCount: number;
  status: 'active' | 'inactive' | 'pending';
}

@Component({
  selector: 'app-organizations-list',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './organizations-list.html',
  styleUrls: ['./organizations-list.scss']
})
export class OrganizationsListComponent implements OnInit {
  organizations: Organization[] = [];
  loading = false;

  ngOnInit(): void {
    this.loadOrganizations();
  }

  get activeCount(): number {
    return this.organizations.filter(o => o.status === 'active').length;
  }

  get pendingCount(): number {
    return this.organizations.filter(o => o.status === 'pending').length;
  }

  get inactiveCount(): number {
    return this.organizations.filter(o => o.status === 'inactive').length;
  }

  loadOrganizations(): void {
    // Mock data - replace with actual service call
    this.organizations = [
      {
        id: '1',
        name: 'Mediterranean Shipping Company',
        code: 'MSC',
        contactsCount: 5,
        activeVisitsCount: 12,
        status: 'active'
      },
      {
        id: '2',
        name: 'Maersk Line',
        code: 'MAERSK',
        contactsCount: 8,
        activeVisitsCount: 15,
        status: 'active'
      },
      {
        id: '3',
        name: 'CMA CGM Group',
        code: 'CMACGM',
        contactsCount: 6,
        activeVisitsCount: 10,
        status: 'active'
      },
      {
        id: '4',
        name: 'Hapag-Lloyd',
        code: 'HLAG',
        contactsCount: 4,
        activeVisitsCount: 8,
        status: 'active'
      },
      {
        id: '5',
        name: 'Ocean Network Express',
        code: 'ONE',
        contactsCount: 3,
        activeVisitsCount: 5,
        status: 'active'
      },
      {
        id: '6',
        name: 'Evergreen Marine',
        code: 'EMC',
        contactsCount: 7,
        activeVisitsCount: 11,
        status: 'active'
      },
      {
        id: '7',
        name: 'COSCO Shipping Lines',
        code: 'COSCO',
        contactsCount: 5,
        activeVisitsCount: 9,
        status: 'active'
      },
      {
        id: '8',
        name: 'Yang Ming Marine Transport',
        code: 'YML',
        contactsCount: 4,
        activeVisitsCount: 6,
        status: 'inactive'
      },
      {
        id: '9',
        name: 'PIL Pacific International Lines',
        code: 'PIL',
        contactsCount: 2,
        activeVisitsCount: 3,
        status: 'pending'
      },
      {
        id: '10',
        name: 'Zim Integrated Shipping Services',
        code: 'ZIM',
        contactsCount: 3,
        activeVisitsCount: 4,
        status: 'active'
      }
    ];
  }

  getStatusClass(status: string): string {
    const statusClasses: { [key: string]: string } = {
      'active': 'status-active',
      'inactive': 'status-inactive',
      'pending': 'status-pending'
    };
    return statusClasses[status] || 'status-active';
  }

  getStatusLabel(status: string): string {
    const statusLabels: { [key: string]: string } = {
      'active': 'Active',
      'inactive': 'Inactive',
      'pending': 'Pending'
    };
    return statusLabels[status] || status;
  }
}

