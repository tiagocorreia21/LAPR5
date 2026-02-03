import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { VesselVisitService, VesselVisitNotificationDTO, VisitNotificationEditDTO, CargoManifestDto, ContainerDto, CargoType, ManifestType, CrewMemberDto } from '../../services/vessel-visit.service';
import { DockService, DockDto } from '../../services/dock.service';
import { VesselRecordService } from '../../services/vessel-record.service';
import type { VesselRecordDTO } from '../../services/vessel-record.service';
import { VesselTypeService } from '../../services/vessel-type.service';
import { LanguageService } from '../../services/language.service';

type ViewMode = 'admin' | 'port-authority' | 'sar-status';

@Component({
  selector: 'app-vessel-visit-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './vessel-visit-notifications.html',
  styleUrls: ['./vessel-visit-notifications.scss']
})
export class VesselVisitNotificationsModule implements OnInit {
  // View control
  currentView: ViewMode = 'admin';

  isLoading = false;

  // Data
  notifications: VesselVisitNotificationDTO[] = [];
  docks: DockDto[] = [];
  vessels: VesselRecordDTO[] = [];

  // CRUD states
  isCreating = false;
  editingNotification: VesselVisitNotificationDTO | null = null;
  editingBackup: VesselVisitNotificationDTO | null = null;

  // New notification form
  newNotification: VesselVisitNotificationDTO = this.getEmptyNotification();
  safetyOfficersInput = ''; // Comma-separated input for safety officers

  // Cargo Manifest management
  manifestType: ManifestType = ManifestType.LOADING;
  containers: ContainerDto[] = [];
  newContainer: ContainerDto = { isoNumber: '', cargoType: CargoType.GENERAL, bay: 0, row: 0, tier: 0 };
  cargoTypes = Object.values(CargoType);
  manifestTypes = Object.values(ManifestType);

  // Detailed Crew List management (for security compliance)
  detailedCrewList: CrewMemberDto[] = [];
  newCrewMember: CrewMemberDto = { fullName: '', citizenId: '', nationality: '', role: '' };
  showDetailedCrewForm = false;

  // Modal states
  showApproveModal = false;
  showRejectModal = false;
  selectedNotification: VesselVisitNotificationDTO | null = null;
  selectedDockId = '';
  rejectionReason = '';
  officerId = 'PORT_OFFICER_001'; // TODO: Get from auth service

  constructor(
    public permissionsService: PermissionsService,
    private vesselVisitService: VesselVisitService,
    private dockService: DockService,
    private vesselRecordService: VesselRecordService,
    private vesselTypeService: VesselTypeService,
    public languageService: LanguageService
  ) {}

  // Role-based access helpers
  get isAdmin(): boolean {
    return this.permissionsService.getUserRole() === 'ADMIN';
  }

  get isPortAuthority(): boolean {
    return this.permissionsService.getUserRole() === 'PORT_AUTHORITY';
  }

  get isShippingAgent(): boolean {
    return this.permissionsService.getUserRole() === 'SHIPPING_AGENT';
  }

  // Get allowed views for current role
  get allowedViews(): ViewMode[] {
    const role = this.permissionsService.getUserRole();
    switch (role) {
      case 'ADMIN':
        return ['admin'];
      case 'PORT_AUTHORITY':
        return ['port-authority'];
      case 'SHIPPING_AGENT':
        return ['sar-status'];
      default:
        return [];
    }
  }

  // Check if a view is allowed for current role
  isViewAllowed(view: ViewMode): boolean {
    return this.allowedViews.includes(view);
  }

  ngOnInit(): void {
    // Set default view based on role
    const role = this.permissionsService.getUserRole();
    if (role === 'ADMIN') {
      this.currentView = 'admin';
    } else if (role === 'PORT_AUTHORITY') {
      this.currentView = 'port-authority';
    } else if (role === 'SHIPPING_AGENT') {
      this.currentView = 'sar-status';
    }
    this.loadNotifications();
    this.loadDocks();
    this.loadVessels();
  }

  // View switching
  switchView(view: ViewMode): void {
    // Only allow switching to views permitted for the current role
    if (!this.isViewAllowed(view)) {
      return;
    }
    this.currentView = view;
    this.loadNotifications();
  }

  // Load data
  loadNotifications(): void {
  this.isLoading = true;

  let request;
  if (this.currentView === 'port-authority') {
    request = this.vesselVisitService.getPending();
  } else if (this.currentView === 'sar-status') {
    request = this.vesselVisitService.getMyStatus();
  } else {
    request = this.vesselVisitService.getAll();
  }

  request.subscribe({
    next: (data) => {
      this.notifications = data;
      this.isLoading = false;
    },
    error: (err) => {
      console.error('Error loading notifications:', err);
      this.isLoading = false;
    }
  });
}

  loadDocks(): void {
    this.dockService.getAllDocks().subscribe({
      next: (data: DockDto[]) => this.docks = data,
      error: (err: any) => console.error('Error loading docks:', err)
    });
  }

  async loadVessels(): Promise<void> {
    try {
      this.vessels = await this.vesselRecordService.getAllVesselRecords();
    } catch (error) {
      console.error('Error loading vessels:', error);
    }
  }

  // CRUD Operations
  startCreate(): void {
    this.isCreating = true;
    this.newNotification = this.getEmptyNotification();
  }

  cancelCreate(): void {
    this.isCreating = false;
    this.newNotification = this.getEmptyNotification();
    this.safetyOfficersInput = '';
    this.containers = [];
    this.detailedCrewList = [];
    this.showDetailedCrewForm = false;
  }

  createNotification(): void {
    // Parse safety officers from comma-separated input
    if (this.safetyOfficersInput.trim()) {
      this.newNotification.safetyOfficers = this.safetyOfficersInput
        .split(',')
        .map(s => s.trim())
        .filter(s => s.length > 0);
    } else {
      this.newNotification.safetyOfficers = [];
    }

    // Add cargo manifest if containers were added
    if (this.containers.length > 0) {
      this.newNotification.cargoManifest = {
        manifestType: this.manifestType,
        containers: this.containers
      };
    }

    // Add detailed crew list if provided (for security compliance)
    if (this.detailedCrewList.length > 0) {
      this.newNotification.detailedCrewList = this.detailedCrewList;
    }

    this.vesselVisitService.create(this.newNotification).subscribe({
      next: (created) => {
        this.notifications.unshift(created);
        this.isCreating = false;
        this.newNotification = this.getEmptyNotification();
        this.safetyOfficersInput = '';
        this.containers = [];
        this.detailedCrewList = [];
        this.showDetailedCrewForm = false;
        alert('Notification created successfully with IN_PROGRESS status. You can continue editing or submit for approval.');
      },
      error: (err) => {
        console.error('Error creating notification:', err);
        alert(`Failed to create notification: ${err.error?.Message || err.message}`);
      }
    });
  }

  startEdit(notification: VesselVisitNotificationDTO): void {
    this.editingBackup = JSON.parse(JSON.stringify(notification));
    this.editingNotification = notification;
  }

  cancelEdit(): void {
    if (this.editingBackup && this.editingNotification) {
      Object.assign(this.editingNotification, this.editingBackup);
    }
    this.editingNotification = null;
    this.editingBackup = null;
  }

  saveNotification(notification: VesselVisitNotificationDTO): void {
    if (!notification.id) return;

    const updateDto: VisitNotificationEditDTO = {
      captainName: notification.captainName,
      crewCount: notification.crewCount,
      safetyOfficers: notification.safetyOfficers,
      entryDate: notification.entryDate,
      exitDate: notification.exitDate,
      volume: notification.volume
    };

    this.vesselVisitService.update(notification.id, updateDto).subscribe({
      next: (updated) => {
        Object.assign(notification, updated);
        this.editingNotification = null;
        this.editingBackup = null;
        alert('Notification updated successfully');
      },
      error: (err) => {
        console.error('Error updating notification:', err);
        alert(`Failed to update notification: ${err.error?.Message || err.message}`);
      }
    });
  }

  deleteNotification(notification: VesselVisitNotificationDTO): void {
    if (!notification.id) return;

    if (!confirm(`Delete notification for vessel ${notification.vesselName || notification.vesselRecordId}?`)) {
      return;
    }

    this.vesselVisitService.delete(notification.id).subscribe({
      next: () => {
        this.notifications = this.notifications.filter(n => n.id !== notification.id);
        alert('Notification deleted successfully');
      },
      error: (err) => {
        console.error('Error deleting notification:', err);
        alert(`Failed to delete notification: ${err.error?.Message || err.message}`);
      }
    });
  }

  // Approval/Rejection
  openApproveModal(notification: VesselVisitNotificationDTO): void {
    this.selectedNotification = notification;
    this.selectedDockId = '';
    this.showApproveModal = true;
  }

  closeApproveModal(): void {
    this.showApproveModal = false;
    this.selectedNotification = null;
    this.selectedDockId = '';
  }

  approveNotification(): void {
    if (!this.selectedNotification?.id || !this.selectedDockId) {
      alert('Please select a dock');
      return;
    }

    this.vesselVisitService.approve(this.selectedNotification.id, this.selectedDockId, this.officerId).subscribe({
      next: (updated) => {
        const index = this.notifications.findIndex(n => n.id === updated.id);
        if (index !== -1) {
          this.notifications[index] = updated;
        }
        this.closeApproveModal();
        alert('Notification approved successfully');
        this.loadNotifications();
      },
      error: (err) => {
        console.error('Error approving notification:', err);
        alert(`Failed to approve: ${err.error?.Message || err.message}`);
      }
    });
  }

  openRejectModal(notification: VesselVisitNotificationDTO): void {
    this.selectedNotification = notification;
    this.rejectionReason = '';
    this.showRejectModal = true;
  }

  closeRejectModal(): void {
    this.showRejectModal = false;
    this.selectedNotification = null;
    this.rejectionReason = '';
  }

  rejectNotification(): void {
    if (!this.selectedNotification?.id || !this.rejectionReason.trim()) {
      alert('Please provide a rejection reason');
      return;
    }

    this.vesselVisitService.reject(this.selectedNotification.id, this.rejectionReason, this.officerId).subscribe({
      next: (updated) => {
        const index = this.notifications.findIndex(n => n.id === updated.id);
        if (index !== -1) {
          this.notifications[index] = updated;
        }
        this.closeRejectModal();
        alert('Notification rejected');
        this.loadNotifications();
      },
      error: (err) => {
        console.error('Error rejecting notification:', err);
        alert(`Failed to reject: ${err.error?.Message || err.message}`);
      }
    });
  }

  // Submit notification for approval (SAR workflow)
  submitNotification(notification: VesselVisitNotificationDTO): void {
    if (!notification.id) return;

    if (!confirm(`Submit notification for approval? This will change status from IN_PROGRESS to SUBMITTED.`)) {
      return;
    }

    this.vesselVisitService.submit(notification.id).subscribe({
      next: (updated) => {
        const index = this.notifications.findIndex(n => n.id === updated.id);
        if (index !== -1) {
          this.notifications[index] = updated;
        }
        alert('Notification submitted for approval successfully');
        this.loadNotifications();
      },
      error: (err) => {
        console.error('Error submitting notification:', err);
        alert(`Failed to submit: ${err.error?.Message || err.message}`);
      }
    });
  }

  // Container management methods
  addContainer(): void {
    if (!this.newContainer.isoNumber || !this.validateISONumber(this.newContainer.isoNumber)) {
      alert('Invalid ISO container number. Must comply with ISO 6346:2022 standard (e.g., CSQU3054383)');
      return;
    }

    this.containers.push({ ...this.newContainer });
    this.newContainer = { isoNumber: '', cargoType: CargoType.GENERAL, bay: 0, row: 0, tier: 0 };
  }

  removeContainer(index: number): void {
    this.containers.splice(index, 1);
  }

  validateISONumber(iso: string): boolean {
    // ISO 6346:2022 format: 4 letters (owner code + category) + 6 digits + 1 check digit
    const isoRegex = /^[A-Z]{4}\d{7}$/;
    return isoRegex.test(iso);
  }

  // Detailed Crew List management methods
  addCrewMember(): void {
    if (!this.newCrewMember.fullName || !this.newCrewMember.citizenId || !this.newCrewMember.nationality) {
      alert('Please fill all required crew member fields (name, citizen ID, nationality)');
      return;
    }

    if (this.newCrewMember.nationality.length !== 2) {
      alert('Nationality must be a 2-letter ISO 3166-1 alpha-2 country code (e.g., PT, US, GB)');
      return;
    }

    this.detailedCrewList.push({ ...this.newCrewMember });
    this.newCrewMember = { fullName: '', citizenId: '', nationality: '', role: '' };
  }

  removeCrewMember(index: number): void {
    this.detailedCrewList.splice(index, 1);
  }

  toggleDetailedCrewForm(): void {
    this.showDetailedCrewForm = !this.showDetailedCrewForm;
  }

  // Utility
  getEmptyNotification(): VesselVisitNotificationDTO {
    return {
      status: 'IN_PROGRESS', // SAR creates notifications in IN_PROGRESS status
      captainName: '',
      crewCount: 1,
      safetyOfficers: [],
      entryDate: new Date().toISOString().substring(0, 16),
      vesselRecordId: '',
      volume: undefined,
      exitDate: undefined
    };
  }

  getStatusClass(status: string): string {
    const statusMap: { [key: string]: string } = {
      'IN_PROGRESS': 'status-in-progress',
      'SUBMITTED': 'status-submitted',
      'PENDING': 'status-pending',
      'APROVED': 'status-approved',
      'REJECTED': 'status-rejected',
      'SCHEDULED': 'status-scheduled',
      'COMPLETED': 'status-completed',
      'CANCELLED': 'status-cancelled'
    };
    return statusMap[status] || 'status-pending';
  }

  getStatusLabel(status: string): string {
    // Map enum status to translation keys
    const statusKeyMap: { [key: string]: string } = {
      'IN_PROGRESS': 'inProgress',
      'SUBMITTED': 'submitted',
      'PENDING': 'pending',
      'APROVED': 'aproved',
      'REJECTED': 'rejected',
      'SCHEDULED': 'scheduled',
      'COMPLETED': 'completed',
      'CANCELLED': 'cancelled'
    };
    const key = statusKeyMap[status];
    return key ? this.languageService.translate(key as any) : status;
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleString();
  }

  getDockName(dockId: string | null | undefined, dockName?: string | null): string {
    if (!dockId) return '-';
    // If dockName is provided from backend, use it
    if (dockName) {
      return dockName;
    }
    // Otherwise, try to find in local docks list
    const dock = this.docks.find(d => d.id === dockId);
    return dock ? dock.name : dockId;
  }

  getVesselName(vesselId: string | null | undefined): string {
    if (!vesselId) return '-';
    const vessel = this.vessels.find(v => v.id === vesselId);
    return vessel ? vessel.vesselName : vesselId;
  }

  // Add safety officer
  addSafetyOfficer(notification: VesselVisitNotificationDTO): void {
    const officer = prompt('Enter safety officer name:');
    if (officer?.trim()) {
      notification.safetyOfficers.push(officer.trim());
    }
  }

  removeSafetyOfficer(notification: VesselVisitNotificationDTO, index: number): void {
    notification.safetyOfficers.splice(index, 1);
  }
}

