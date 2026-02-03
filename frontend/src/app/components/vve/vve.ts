import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { VesselVisitExecutionService } from '../../services/vessel-visit-execution.service';
import { VesselVisitService } from '../../services/vessel-visit.service';
import { PermissionsService } from '../../services/permissions.service';
import {
  VesselVisitExecutionDTO,
  CompleteVesselVisitExecutionDTO,
  ExecutedOperationDTO,
  OperationUpdateDTO,
  UpdateExecutedOperationsDTO,
  InitializeOperationsDTO
} from '../../models/vessel-visit-execution.model';
import { VesselVisitNotificationDTO } from '../../services/vessel-visit.service';

@Component({
  selector: 'app-vve',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './vve.html',
  styleUrl: './vve.scss',
})
export class Vve implements OnInit {
  // View control
  currentView: 'none' | 'list' | 'register' | 'update' | 'delete' | 'complete' = 'none';

  // Loading states
  loading = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  // Data
  executions: VesselVisitExecutionDTO[] = [];
  vesselVisitNotifications: VesselVisitNotificationDTO[] = [];

  // Update flow: step 1 = enter IDENTIFIER, step 2 = edit form
  updateStep: 1 | 2 = 1;
  updateIdentifier: string = '';
  updateExecution: Partial<VesselVisitExecutionDTO> = {};

  // Delete flow: step 1 = enter IDENTIFIER, step 2 = confirm
  deleteStep: 1 | 2 = 1;
  deleteIdentifier: string = '';
  deleteExecution: VesselVisitExecutionDTO | null = null;

  // Complete flow: step 1 = enter IDENTIFIER, step 2 = enter completion data
  completeStep: 1 | 2 = 1;
  completeIdentifier: string = '';
  completeExecution: VesselVisitExecutionDTO | null = null;
  completeData: CompleteVesselVisitExecutionDTO = {
    actualUnberth: '',
    actualDeparture: ''
  };

  // New execution form
  newExecution: Partial<VesselVisitExecutionDTO> = {
    identifier: '',
    vvnId: '',
    operationPlanIdentifier: '',
    actualArrival: new Date().toISOString().substring(0, 16),
    actualBerth: '',
    actualUnberth: '',
    actualDeparture: ''
  };

  constructor(
    private vveService: VesselVisitExecutionService,
    private vesselVisitService: VesselVisitService,
    public permissionsService: PermissionsService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadVesselVisitNotifications();
  }

  // Load available vessel visit notifications
  loadVesselVisitNotifications(): void {
    this.vesselVisitService.getAll().subscribe({
      next: (data) => {
        // Filter for approved or scheduled notifications
        this.vesselVisitNotifications = data.filter(
          vvn => vvn.status === 'APROVED' || vvn.status === 'SCHEDULED'
        );
      },
      error: (err) => {
        console.error('Error loading vessel visit notifications:', err);
      }
    });
  }

  // Load all executions
  loadExecutions(): void {
    this.loading = true;
    this.errorMessage = '';

    this.vveService.getAll().subscribe({
      next: (data: VesselVisitExecutionDTO[]) => {
        this.executions = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE:', error);
        this.loading = false;
        this.errorMessage = 'Error loading vessel visit executions.';
        this.cdr.detectChanges();
      }
    });
  }

  // View switching
  showList(): void {
    this.currentView = 'list';
    this.clearMessages();
    this.loadExecutions();
  }

  showRegister(): void {
    this.currentView = 'register';
    this.clearMessages();
  }

  showUpdate(): void {
    this.currentView = 'update';
    this.updateStep = 1;
    this.updateIdentifier = '';
    this.clearMessages();
  }

  showDelete(): void {
    this.currentView = 'delete';
    this.deleteStep = 1;
    this.deleteIdentifier = '';
    this.clearMessages();
  }

  showComplete(): void {
    this.currentView = 'complete';
    this.completeStep = 1;
    this.completeIdentifier = '';
    this.clearMessages();
  }

  backToMenu(): void {
    this.currentView = 'none';
    this.updateStep = 1;
    this.deleteStep = 1;
    this.completeStep = 1;
    this.updateIdentifier = '';
    this.deleteIdentifier = '';
    this.completeIdentifier = '';
    this.clearMessages();
    this.executions = [];
    this.resetForms();
  }

  // ===== REGISTER OPERATIONS =====
  onSubmitRegister(): void {
    if (!this.validateRegisterForm()) {
      return;
    }

    this.submitting = true;
    this.clearMessages();

    this.vveService.create(this.newExecution as VesselVisitExecutionDTO).subscribe({
      next: (response: VesselVisitExecutionDTO) => {
        console.log('VVE registered successfully:', response);
        this.successMessage = 'Vessel Visit Execution registered successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          this.resetRegisterForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        let detailedError = 'Error registering vessel visit execution. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }
        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  validateRegisterForm(): boolean {
    if (!this.newExecution.identifier?.trim()) {
      this.errorMessage = 'Identifier is required';
      return false;
    }
    if (!this.newExecution.vvnId?.trim()) {
      this.errorMessage = 'Vessel Visit Notification ID is required';
      return false;
    }
    return true;
  }

  resetRegisterForm(form?: any): void {
    this.newExecution = {
      identifier: '',
      vvnId: '',
      operationPlanIdentifier: '',
      actualArrival: new Date().toISOString().substring(0, 16),
      actualBerth: '',
      actualUnberth: '',
      actualDeparture: ''
    };
    if (form) {
      form.resetForm();
    }
    this.clearMessages();
  }

  // ===== UPDATE OPERATIONS =====
  // Step 1: Load execution by IDENTIFIER
  loadExecutionForUpdate(): void {
    if (!this.updateIdentifier?.trim()) {
      this.errorMessage = 'Please enter a valid identifier.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.vveService.getByIdentifier(this.updateIdentifier).subscribe({
      next: (data: VesselVisitExecutionDTO) => {
        // Remove read-only/calculated fields, keep all editable fields
        const { identifier, status, totalTurnaroundTime, berthOccupancyTime,
                waitingTimeForBerthing, arrivalDelay, departureDelay,
                operationDelays, ...editableData } = data;

        // Convert ISO timestamps to datetime-local format (YYYY-MM-DDTHH:mm)
        this.updateExecution = {
          ...editableData,
          actualArrival: this.formatDateForInput(editableData.actualArrival),
          actualBerth: this.formatDateForInput(editableData.actualBerth),
          actualUnberth: this.formatDateForInput(editableData.actualUnberth),
          actualDeparture: this.formatDateForInput(editableData.actualDeparture)
        };

        this.updateStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE by identifier:', error);
        this.loading = false;

        let detailedError = 'Error loading vessel visit execution. ';
        if (error.status === 404) {
          detailedError = `Vessel Visit Execution with identifier ${this.updateIdentifier} not found.`;
        } else if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }

        this.errorMessage = detailedError;
        this.cdr.detectChanges();
      }
    });
  }

  // Step 2: Submit updated data
  submitUpdate(): void {
    if (!this.updateIdentifier) {
      this.errorMessage = 'Invalid execution identifier.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    const updateData = {
      identifier: this.updateIdentifier,
      ...this.updateExecution
    } as VesselVisitExecutionDTO;

    this.vveService.update(updateData).subscribe({
      next: (response: VesselVisitExecutionDTO) => {
        console.log('✅ VVE updated successfully:', response);
        this.successMessage = 'Vessel Visit Execution updated successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          this.resetUpdateForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        let detailedError = 'Error updating vessel visit execution. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }
        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelUpdate(): void {
    this.updateStep = 1;
    this.updateIdentifier = '';
    this.resetUpdateForm();
    this.clearMessages();
  }

  resetUpdateForm(): void {
    this.updateExecution = {};
    this.updateIdentifier = '';
    this.updateStep = 1;
  }

  // ===== DELETE OPERATIONS =====
  // Step 1: Load execution by IDENTIFIER
  loadExecutionForDelete(): void {
    if (!this.deleteIdentifier?.trim()) {
      this.errorMessage = 'Please enter a valid identifier.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.vveService.getByIdentifier(this.deleteIdentifier).subscribe({
      next: (data: VesselVisitExecutionDTO) => {
        this.deleteExecution = data;
        this.deleteStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE by identifier:', error);
        this.loading = false;

        let detailedError = 'Error loading vessel visit execution. ';
        if (error.status === 404) {
          detailedError = `Vessel Visit Execution with identifier ${this.deleteIdentifier} not found.`;
        } else if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }

        this.errorMessage = detailedError;
        this.cdr.detectChanges();
      }
    });
  }

  // Step 2: Confirm and delete
  confirmDelete(): void {
    if (!this.deleteIdentifier) {
      this.errorMessage = 'Invalid execution identifier.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    this.vveService.delete(this.deleteIdentifier).subscribe({
      next: () => {
        console.log('✅ VVE deleted successfully');
        this.successMessage = 'Vessel Visit Execution deleted successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          this.resetDeleteForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        let detailedError = 'Error deleting vessel visit execution. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }
        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelDelete(): void {
    this.deleteStep = 1;
    this.deleteIdentifier = '';
    this.resetDeleteForm();
    this.clearMessages();
  }

  resetDeleteForm(): void {
    this.deleteExecution = null;
    this.deleteIdentifier = '';
    this.deleteStep = 1;
  }

  // ===== COMPLETE OPERATIONS =====
  // Step 1: Load execution by IDENTIFIER
  loadExecutionForComplete(): void {
    if (!this.completeIdentifier?.trim()) {
      this.errorMessage = 'Please enter a valid identifier.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.vveService.getByIdentifier(this.completeIdentifier).subscribe({
      next: (data: VesselVisitExecutionDTO) => {
        if (data.status === 'COMPLETED') {
          this.errorMessage = 'This execution is already completed.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.completeExecution = data;
        this.completeData = {
          actualUnberth: this.formatDateForInput(data.actualUnberth) || this.formatDateForInput(new Date().toISOString()),
          actualDeparture: this.formatDateForInput(data.actualDeparture) || this.formatDateForInput(new Date().toISOString())
        };
        this.completeStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE by identifier:', error);
        this.loading = false;

        let detailedError = 'Error loading vessel visit execution. ';
        if (error.status === 404) {
          detailedError = `Vessel Visit Execution with identifier ${this.completeIdentifier} not found.`;
        } else if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }

        this.errorMessage = detailedError;
        this.cdr.detectChanges();
      }
    });
  }

  // Step 2: Submit completion data
  submitComplete(): void {
    if (!this.completeIdentifier) {
      this.errorMessage = 'Invalid execution identifier.';
      return;
    }

    if (!this.completeData.actualUnberth || !this.completeData.actualDeparture) {
      this.errorMessage = 'Please provide both actual unberth and actual departure times.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    // Convert datetime-local format to ISO format for backend
    const completeDataForBackend: CompleteVesselVisitExecutionDTO = {
      actualUnberth: this.convertToISOString(this.completeData.actualUnberth),
      actualDeparture: this.convertToISOString(this.completeData.actualDeparture)
    };

    console.log('🔍 Submitting complete request:');
    console.log('  Method: PATCH');
    console.log('  Identifier:', this.completeIdentifier);
    console.log('  Full URL:', `${window.location.origin}/api/vesselVisitExecutions/${this.completeIdentifier}/complete`);
    console.log('  Payload:', JSON.stringify(completeDataForBackend, null, 2));
    console.log('  Headers: Content-Type: application/json');

    this.vveService.complete(this.completeIdentifier, completeDataForBackend).subscribe({
      next: (response: VesselVisitExecutionDTO) => {
        console.log('✅ VVE completed successfully:', response);
        this.successMessage = 'Vessel Visit Execution completed successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        setTimeout(() => {
          this.resetCompleteForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        let detailedError = 'Error completing vessel visit execution. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }
        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  cancelComplete(): void {
    this.completeStep = 1;
    this.completeIdentifier = '';
    this.resetCompleteForm();
    this.clearMessages();
  }

  resetCompleteForm(): void {
    this.completeExecution = null;
    this.completeIdentifier = '';
    this.completeData = {
      actualUnberth: '',
      actualDeparture: ''
    };
    this.completeStep = 1;
  }

  // ===== UTILITY METHODS =====
  resetForms(): void {
    this.resetRegisterForm();
    this.resetUpdateForm();
    this.resetDeleteForm();
    this.resetCompleteForm();
  }

  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  formatDate(dateString: string | undefined): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  }

  formatDateForInput(dateString: string | undefined): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  convertToISOString(dateString: string): string {
    if (!dateString) return '';

    // Convert YYYY-MM-DDTHH:mm format to full ISO string
    // The datetime-local input treats the value as local time
    const date = new Date(dateString);

    // Get ISO string and remove milliseconds to match backend format
    // Backend expects: "2025-12-21T15:00:00Z"
    // JavaScript gives: "2025-12-21T15:00:00.000Z"
    const isoString = date.toISOString();
    const isoWithoutMillis = isoString.replace(/\.\d{3}Z$/, 'Z');

    console.log('🔍 convertToISOString:');
    console.log('  Input:', dateString);
    console.log('  Date object:', date);
    console.log('  ISO with millis:', isoString);
    console.log('  ISO without millis:', isoWithoutMillis);

    return isoWithoutMillis;
  }

  formatDuration(minutes: number | undefined): string {
    if (!minutes) return '-';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return `${hours}h ${mins}m`;
  }

  getVesselVisitName(vvnId: string): string {
    const vvn = this.vesselVisitNotifications.find(v => v.id === vvnId);
    return vvn ? (vvn.vesselName || vvn.vesselRecordId) : vvnId;
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-unknown';

    const statusMap: { [key: string]: string } = {
      'IN_PROGRESS': 'status-in-progress',
      'COMPLETED': 'status-completed',
      'CANCELLED': 'status-cancelled'
    };
    return statusMap[status] || 'status-unknown';
  }

  // Role-based access control
  get canCreate(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'ADMIN' || role === 'PORT_AUTHORITY' || role === 'LOGISTICS_OPERATOR';
  }

  get canEdit(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'ADMIN' || role === 'PORT_AUTHORITY' || role === 'LOGISTICS_OPERATOR';
  }

  get canDelete(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'ADMIN' || role === 'LOGISTICS_OPERATOR';
  }

  get canComplete(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'ADMIN' || role === 'PORT_AUTHORITY' || role === 'LOGISTICS_OPERATOR';
  }
}

