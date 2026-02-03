import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { Port } from '../../components/port/port';

export interface Vessel3DInfo {
  id: string;
  name: string;
  imo: string;
  status: 'Approved' | 'Pending' | 'In Port';
  assignedDock?: string;
}

export interface Resource3DInfo {
  id: string;
  name: string;
  type: string;
  assignedArea: string;
  defaultPosition: { x: number; y: number; z: number };
  currentPosition: { x: number; y: number; z: number };
  visible: boolean;
}

/**
 * 3D View Module
 * Accessible to: LOGISTICS_OPERATOR
 * Displays port visualization in 3D with vessels, docks, and resources
 */
@Component({
  selector: 'app-3d-view',
  standalone: true,
  imports: [CommonModule, FormsModule, Port],
  templateUrl: './3d-view.html',
  styleUrls: ['./3d-view.scss']
})
export class ThreeDViewModule implements OnInit {
  loading = false;
  errorMessage = '';
  successMessage = '';

  // 3D View state
  showTodaysPlan = true;
  showResources = true;
  showVessels = true;
  showDocks = true;

  // Mock data
  vessels: Vessel3DInfo[] = [];
  resources: Resource3DInfo[] = [];

  // Filter
  vesselFilter = '';
  resourceFilter = '';

  constructor(public permissionsService: PermissionsService) {}

  ngOnInit(): void {
    // Allow ADMIN, PORT_AUTHORITY, and LOGISTICS_OPERATOR to view 3D
    const currentRole = this.permissionsService.getUserRole();
    console.log('🎬 3D View - Current role:', currentRole);
    this.loadMockData();
  }

  loadMockData(): void {
    this.vessels = [
      {
        id: 'VV-2025-001',
        name: 'Atlantic Voyager',
        imo: 'IMO9876543',
        status: 'Approved',
        assignedDock: 'Dock A'
      },
      {
        id: 'VV-2025-002',
        name: 'Pacific Star',
        imo: 'IMO9876544',
        status: 'In Port',
        assignedDock: 'Dock B'
      },
      {
        id: 'VV-2025-003',
        name: 'Nordic Explorer',
        imo: 'IMO9876545',
        status: 'Approved',
        assignedDock: 'Dock C'
      },
      {
        id: 'VV-2025-004',
        name: 'Mediterranean Pride',
        imo: 'IMO9876546',
        status: 'Pending'
      }
    ];

    this.resources = [
      {
        id: 'CRN001',
        name: 'Mobile Crane Alpha',
        type: 'Crane',
        assignedArea: 'Dock A',
        defaultPosition: { x: 10, y: 0, z: 5 },
        currentPosition: { x: 10, y: 0, z: 5 },
        visible: true
      },
      {
        id: 'CRN002',
        name: 'Gantry Crane Beta',
        type: 'Crane',
        assignedArea: 'Dock B',
        defaultPosition: { x: 30, y: 0, z: 5 },
        currentPosition: { x: 35, y: 0, z: 8 },
        visible: true
      },
      {
        id: 'TRK001',
        name: 'Heavy Transport Truck 1',
        type: 'Truck',
        assignedArea: 'Yard',
        defaultPosition: { x: 50, y: 0, z: 0 },
        currentPosition: { x: 52, y: 0, z: 2 },
        visible: true
      },
      {
        id: 'FRK001',
        name: 'Forklift Unit 1',
        type: 'Forklift',
        assignedArea: 'Storage Area 1',
        defaultPosition: { x: 60, y: 0, z: 0 },
        currentPosition: { x: 60, y: 0, z: 0 },
        visible: true
      }
    ];
  }

  toggleTodaysPlan(): void {
    this.showTodaysPlan = !this.showTodaysPlan;
    this.successMessage = `Today's plan ${this.showTodaysPlan ? 'shown' : 'hidden'}`;
    setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }

  toggleResources(): void {
    this.showResources = !this.showResources;
    this.resources.forEach(r => r.visible = this.showResources);
    this.successMessage = `Resources ${this.showResources ? 'shown' : 'hidden'}`;
    setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }

  toggleVessels(): void {
    this.showVessels = !this.showVessels;
    this.successMessage = `Vessels ${this.showVessels ? 'shown' : 'hidden'}`;
    setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }

  toggleDocks(): void {
    this.showDocks = !this.showDocks;
    this.successMessage = `Docks ${this.showDocks ? 'shown' : 'hidden'}`;
    setTimeout(() => {
      this.successMessage = '';
    }, 2000);
  }

  getFilteredVessels(): Vessel3DInfo[] {
    if (!this.vesselFilter) return this.vessels;
    const filter = this.vesselFilter.toLowerCase();
    return this.vessels.filter(v =>
      v.name.toLowerCase().includes(filter) ||
      v.id.toLowerCase().includes(filter) ||
      v.imo.toLowerCase().includes(filter)
    );
  }

  getFilteredResources(): Resource3DInfo[] {
    if (!this.resourceFilter) return this.resources;
    const filter = this.resourceFilter.toLowerCase();
    return this.resources.filter(r =>
      r.name.toLowerCase().includes(filter) ||
      r.id.toLowerCase().includes(filter) ||
      r.type.toLowerCase().includes(filter)
    );
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Approved': return 'status-approved';
      case 'Pending': return 'status-pending';
      case 'In Port': return 'status-in-port';
      default: return '';
    }
  }
}
