import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { VesselVisitExecutionService } from '../../services/vessel-visit-execution.service';
import { PermissionsService } from '../../services/permissions.service';
import { ResourceManagementService, Resource } from '../../services/resource-management.service';
import {
  VesselVisitExecutionDTO,
  ExecutedOperationDTO,
  OperationUpdateDTO,
  UpdateExecutedOperationsDTO,
  InitializeOperationsDTO
} from '../../models/vessel-visit-execution.model';

@Component({
  selector: 'app-vve-operations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './vve-operations.component.html',
  styleUrl: './vve-operations.component.scss',
})
export class VveOperationsComponent implements OnInit {
  // View control
  currentView: 'list' | 'initialize' | 'update' = 'list';

  // Loading states
  loading = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  // Data
  vveList: VesselVisitExecutionDTO[] = [];
  selectedVve: VesselVisitExecutionDTO | null = null;

  // Initialize flow
  initializeStep: 1 | 2 = 1;
  initializeIdentifier = '';

  // Update flow
  updateStep: 1 | 2 = 1;
  updateIdentifier = '';
  operatorId = '';

  // Operations being edited
  operations: ExecutedOperationDTO[] = [];

  // Track which operations are being edited (by sequenceNumber)
  editingOperations: Set<number> = new Set();

  // Available resources for selection
  availableResources: Resource[] = [];
  cranes: Resource[] = [];
  trucks: Resource[] = [];

  constructor(
    private vveService: VesselVisitExecutionService,
    public permissionsService: PermissionsService,
    private resourceService: ResourceManagementService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Initialize operator ID from permissions service or user context
    const role = this.permissionsService.getUserRole();
    this.operatorId = `operator-${role}`.toLowerCase();
    this.loadVveList();
    this.loadAvailableResources();
  }

  // ===== LOAD RESOURCES =====
  loadAvailableResources(): void {
    this.resourceService.getAllResources().subscribe({
      next: (resources) => {
        this.availableResources = resources;
        this.cranes = resources.filter(r => r.resourceType === 'CRANE' && r.status === 'AVAILABLE');
        this.trucks = resources.filter(r => r.resourceType === 'TRUCK' && r.status === 'AVAILABLE');
        console.log('✅ Loaded resources:', { cranes: this.cranes.length, trucks: this.trucks.length });
      },
      error: (error) => {
        console.error('Error loading resources:', error);
      }
    });
  }

  // ===== VIEW SWITCHING =====
  showList(): void {
    this.currentView = 'list';
    this.clearMessages();
    this.loadVveList();
  }

  showInitialize(): void {
    this.currentView = 'initialize';
    this.initializeStep = 1;
    this.initializeIdentifier = '';
    this.selectedVve = null;
    this.operations = [];
    this.clearMessages();
  }

  showUpdate(): void {
    this.currentView = 'update';
    this.updateStep = 1;
    this.updateIdentifier = '';
    this.selectedVve = null;
    this.operations = [];
    this.editingOperations.clear();
    this.clearMessages();
  }

  backToMenu(): void {
    this.currentView = 'list';
    this.initializeStep = 1;
    this.updateStep = 1;
    this.initializeIdentifier = '';
    this.updateIdentifier = '';
    this.selectedVve = null;
    this.operations = [];
    this.editingOperations.clear();
    this.clearMessages();
    this.loadVveList();
  }

  // ===== LIST OPERATIONS =====
  loadVveList(): void {
    this.loading = true;
    this.errorMessage = '';

    // Filter for IN_PROGRESS VVEs
    this.vveService.getAll({ status: 'IN_PROGRESS' }).subscribe({
      next: (data: VesselVisitExecutionDTO[]) => {
        this.vveList = data.filter(vve => vve.operationPlanIdentifier);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVEs:', error);
        this.loading = false;
        this.errorMessage = 'Error loading vessel visit executions.';
        this.cdr.detectChanges();
      }
    });
  }

  viewOperations(vve: VesselVisitExecutionDTO): void {
    this.selectedVve = vve;
    this.operations = vve.executedOperations || [];
  }

  closeDetails(): void {
    this.selectedVve = null;
    this.operations = [];
  }

  // ===== INITIALIZE OPERATIONS =====
  loadVveForInitialize(): void {
    if (!this.initializeIdentifier?.trim()) {
      this.errorMessage = 'Please enter a valid VVE identifier.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.vveService.getByIdentifier(this.initializeIdentifier).subscribe({
      next: (data: VesselVisitExecutionDTO) => {
        if (!data.operationPlanIdentifier) {
          this.errorMessage = 'This VVE does not have an operation plan attached.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        if (data.executedOperations && data.executedOperations.length > 0) {
          this.errorMessage = 'This VVE already has executed operations initialized.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.selectedVve = data;
        this.initializeStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE:', error);
        this.loading = false;
        this.errorMessage = error.status === 404
          ? `VVE with identifier ${this.initializeIdentifier} not found.`
          : 'Error loading vessel visit execution.';
        this.cdr.detectChanges();
      }
    });
  }

  submitInitialize(): void {
    if (!this.selectedVve?.operationPlanIdentifier) {
      this.errorMessage = 'Operation plan identifier not found.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    const initData: InitializeOperationsDTO = {
      identifier: this.initializeIdentifier,
      operationPlanIdentifier: this.selectedVve.operationPlanIdentifier
    };

    this.vveService.initializeOperations(this.initializeIdentifier, initData).subscribe({
      next: (response: VesselVisitExecutionDTO) => {
        console.log('✅ Operations initialized successfully:', response);
        this.successMessage = `Successfully initialized ${response.executedOperations?.length || 0} operations!`;
        this.submitting = false;
        this.selectedVve = response;
        this.operations = response.executedOperations || [];
        this.cdr.detectChanges();

        setTimeout(() => {
          this.backToMenu();
        }, 3000);
      },
      error: (error: any) => {
        let detailedError = 'Error initializing operations. ';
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

  cancelInitialize(): void {
    this.initializeStep = 1;
    this.initializeIdentifier = '';
    this.selectedVve = null;
    this.clearMessages();
  }

  // ===== UPDATE OPERATIONS =====
  loadVveForUpdate(): void {
    if (!this.updateIdentifier?.trim()) {
      this.errorMessage = 'Please enter a valid VVE identifier.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.vveService.getByIdentifier(this.updateIdentifier).subscribe({
      next: (data: VesselVisitExecutionDTO) => {
        if (!data.executedOperations || data.executedOperations.length === 0) {
          this.errorMessage = 'This VVE has no executed operations. Please initialize operations first.';
          this.loading = false;
          this.cdr.detectChanges();
          return;
        }

        this.selectedVve = data;
        this.operations = JSON.parse(JSON.stringify(data.executedOperations)); // Deep copy
        this.updateStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching VVE:', error);
        this.loading = false;
        this.errorMessage = error.status === 404
          ? `VVE with identifier ${this.updateIdentifier} not found.`
          : 'Error loading vessel visit execution.';
        this.cdr.detectChanges();
      }
    });
  }

  submitUpdate(): void {
    if (!this.operatorId?.trim()) {
      this.errorMessage = 'Operator ID is required.';
      return;
    }

    // Filter only operations that have been edited
    const updatedOps = this.operations
      .filter(op => this.editingOperations.has(op.sequenceNumber))
      .map(op => ({
        operationId: `${this.updateIdentifier}-OP-${op.sequenceNumber}`,
        sequenceNumber: op.sequenceNumber,
        taskType: op.taskType,
        actualStart: op.actualStart || undefined,
        actualEnd: op.actualEnd || undefined,
        actualResources: op.actualResources,
        status: op.status,
        notes: op.notes || undefined,
        operatorId: this.operatorId
      }));

    if (updatedOps.length === 0) {
      this.errorMessage = 'No operations have been modified.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    const updateData: UpdateExecutedOperationsDTO = {
      identifier: this.updateIdentifier,
      operatorId: this.operatorId,
      operations: updatedOps
    };

    // Add timeout safeguard
    const timeoutId = setTimeout(() => {
      if (this.submitting) {
        this.submitting = false;
        this.errorMessage = 'Request timed out. Please try again.';
        this.cdr.detectChanges();
      }
    }, 30000); // 30 second timeout

    this.vveService.updateExecutedOperations(this.updateIdentifier, updateData).subscribe({
      next: (response) => {
        clearTimeout(timeoutId);
        console.log('✅ Operations updated successfully:', response);

        // Calculate updated count safely
        const updatedCount = response.updatedOperations?.length || updatedOps.length;

        this.successMessage = `Successfully updated ${updatedCount} operation(s)!`;
        this.submitting = false;
        this.editingOperations.clear(); // Clear the edited operations set
        this.cdr.detectChanges();

        // Auto-close after 2 seconds
        setTimeout(() => {
          this.successMessage = '';
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        clearTimeout(timeoutId);
        console.error('❌ Error updating operations:', error);
        let detailedError = 'Error updating operations. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          } else {
            detailedError += JSON.stringify(error.error);
          }
        } else if (error.message) {
          detailedError += error.message;
        }
        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        // Ensure submitting is always reset
        clearTimeout(timeoutId);
        if (this.submitting) {
          this.submitting = false;
          this.cdr.detectChanges();
        }
      }
    });
  }

  cancelUpdate(): void {
    this.updateStep = 1;
    this.updateIdentifier = '';
    this.selectedVve = null;
    this.operations = [];
    this.editingOperations.clear();
    this.clearMessages();
  }

  // ===== OPERATION EDITING =====
  markAsEdited(sequenceNumber: number): void {
    this.editingOperations.add(sequenceNumber);
  }

  updateOperationStatus(operation: ExecutedOperationDTO, status: string): void {
    operation.status = status as any;
    this.markAsEdited(operation.sequenceNumber);

    // Auto-set actual times based on status
    const now = new Date().toISOString().substring(0, 16);
    if (status === 'STARTED' && !operation.actualStart) {
      operation.actualStart = now;
    } else if (status === 'COMPLETED' && !operation.actualEnd) {
      operation.actualEnd = now;
    }
  }

  addCraneResource(operation: ExecutedOperationDTO, craneId: string): void {
    if (!operation.actualResources) {
      operation.actualResources = {};
    }
    if (!operation.actualResources.craneIds) {
      operation.actualResources.craneIds = [];
    }
    if (craneId && !operation.actualResources.craneIds.includes(craneId)) {
      operation.actualResources.craneIds.push(craneId);
      this.markAsEdited(operation.sequenceNumber);
    }
  }

  removeCraneResource(operation: ExecutedOperationDTO, index: number): void {
    if (operation.actualResources?.craneIds) {
      operation.actualResources.craneIds.splice(index, 1);
      this.markAsEdited(operation.sequenceNumber);
    }
  }

  addTruckResource(operation: ExecutedOperationDTO, truckId: string): void {
    if (!operation.actualResources) {
      operation.actualResources = {};
    }
    if (!operation.actualResources.truckIds) {
      operation.actualResources.truckIds = [];
    }
    if (truckId && !operation.actualResources.truckIds.includes(truckId)) {
      operation.actualResources.truckIds.push(truckId);
      this.markAsEdited(operation.sequenceNumber);
    }
  }

  removeTruckResource(operation: ExecutedOperationDTO, index: number): void {
    if (operation.actualResources?.truckIds) {
      operation.actualResources.truckIds.splice(index, 1);
      this.markAsEdited(operation.sequenceNumber);
    }
  }

  // Get resource name by ID
  getResourceName(resourceId: string): string {
    const resource = this.availableResources.find(r => r.id === resourceId);
    return resource ? `${resource.id} - ${resource.description}` : resourceId;
  }

  getCraneName(craneId: string): string {
    const crane = this.cranes.find(c => c.id === craneId);
    return crane ? `${crane.id} - ${crane.description}` : craneId;
  }

  getTruckName(truckId: string): string {
    const truck = this.trucks.find(t => t.id === truckId);
    return truck ? `${truck.id} - ${truck.description}` : truckId;
  }

  formatResources(resources: any): string {
    if (!resources) return 'None';
    return JSON.stringify(resources);
  }

  // ===== UTILITY METHODS =====
  clearMessages(): void {
    this.successMessage = '';
    this.errorMessage = '';
  }

  formatDate(dateString: string | undefined | null): string {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString();
  }

  formatDateForInput(dateString: string | undefined | null): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-unknown';
    const statusMap: { [key: string]: string } = {
      'PENDING': 'status-pending',
      'STARTED': 'status-started',
      'COMPLETED': 'status-completed',
      'DELAYED': 'status-delayed',
      'CANCELLED': 'status-cancelled',
      'IN_PROGRESS': 'status-in-progress'
    };
    return statusMap[status] || 'status-unknown';
  }

  // Check if there are any unsaved changes
  get hasUnsavedChanges(): boolean {
    return this.editingOperations.size > 0;
  }

  getStatusIcon(status: string): string {
    const iconMap: { [key: string]: string } = {
      'PENDING': '⏳',
      'STARTED': '▶️',
      'COMPLETED': '✅',
      'DELAYED': '⚠️',
      'CANCELLED': '❌'
    };
    return iconMap[status] || '❓';
  }

  // Role-based access control
  get canManageOperations(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'ADMIN' || role === 'LOGISTICS_OPERATOR';
  }
}

