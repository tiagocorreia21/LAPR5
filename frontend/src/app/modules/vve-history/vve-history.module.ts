// @ts-ignore

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import { VesselVisitExecutionService, VveFilters } from '../../services/vessel-visit-execution.service';
import { VesselVisitNotificationService } from '../../services/vessel-visit-notification.service';
import { VesselVisitExecutionDTO } from '../../models/vessel-visit-execution.model';
import { DockDTO } from '../../models/dock.model';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * VVE History Module
 * Accessible to: LOGISTICS_OPERATOR
 * Handles VVE search and listing with performance metrics (US 4.1.10)
 *
 * US 4.1.10: As a Logistics Operator, search and list VVEs over a given period
 * or for a specific vessel to review execution history and analyze performance.
 *
 * Features:
 * - Filter by date range, vessel (VVN), or execution status
 * - Display key execution metrics (turnaround time, berth occupancy, delays, etc.)
 * - Table and timeline views
 * - CSV export functionality
 */

@Component({
  selector: 'app-vve-history',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './vve-history.html',
  styleUrls: ['./vve-history.scss']
})
export class VveHistoryModule implements OnInit {
  vves: VesselVisitExecutionDTO[] = [];
  filteredVves: VesselVisitExecutionDTO[] = [];
  isLoading = false;
  viewMode: 'table' | 'timeline' = 'table';

  // Filters - these are applied server-side via API
  dateFrom: string = '';
  dateTo: string = '';
  vesselFilter: string = '';
  statusFilter: string = '';

  // Search filters configuration
  searchFilters: SearchFilter[] = [
    { key: 'identifier', label: 'Identifier', type: 'text', placeholder: 'Search by VVE ID...' },
    { key: 'vvnId', label: 'Vessel', type: 'text', placeholder: 'Search by vessel...' },
    { key: 'status', label: 'Status', type: 'select', options: [
      { value: '', label: 'All Statuses' },
      { value: 'PENDING', label: 'Pending' },
      { value: 'IN_PROGRESS', label: 'In Progress' },
      { value: 'COMPLETED', label: 'Completed' },
      { value: 'CANCELLED', label: 'Cancelled' }
    ]}
  ];

  // Create VVE Panel properties
  showCreatePanel = false;
  isCreating = false;
  createError = '';
  createSuccess = false;
  availableVVNs: any[] = [];
  selectedVVN: any = null;
  availableComplementaryTasks: any[] = [];
  selectedComplementaryTasks: string[] = [];
  newVVE: any = {
    vvnId: '',
    creatorUserId: 'USER-001',
    operationPlanIdentifier: '',
    actualArrival: '',
    actualBerth: '',
    actualUnberth: '',
    actualDeparture: '',
    status: 'IN_PROGRESS',
    complementaryTasks: []
  };

  // US 4.1.8 - Berthing edit properties (inline editor)
  editingVveIdentifier: string | null = null;
  editingBerthTime: string = '';
  editingDockId: string = '';
  isSavingBerthing = false;
  berthingError = '';
  berthingWarnings: string[] = [];

  // US 4.1.8 - Dock dropdown properties
  docks: DockDTO[] = [];
  docksLoading = false;
  docksError = '';
  docksLoaded = false;

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private vveService: VesselVisitExecutionService,
    private vvnService: VesselVisitNotificationService
  ) {}

  ngOnInit(): void {
    this.loadVVEs();
  }

  /**
   * Get translation function from language service
   */
  get t() {
    return this.languageService.t.bind(this.languageService);
  }

  /**
   * Load VVEs with server-side filtering
   * US 4.1.10 - REST API supports filtering by date range, vessel, or execution status
   */
  loadVVEs(): void {
    console.log('🔄 Loading Vessel Visit Executions with filters...');
    this.isLoading = true;

    // Build filters object for API
    const filters: VveFilters = {};

    if (this.dateFrom) {
      filters.dateFrom = this.dateFrom;
    }
    if (this.dateTo) {
      filters.dateTo = this.dateTo;
    }
    if (this.vesselFilter) {
      filters.vvnId = this.vesselFilter;
    }
    if (this.statusFilter) {
      filters.status = this.statusFilter;
    }

    this.vveService.getAll(Object.keys(filters).length > 0 ? filters : undefined).subscribe({
      next: (vves) => {
        console.log('✅ VVEs loaded successfully:', vves);
        this.vves = vves;
        this.filteredVves = vves; // Server already filtered
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading VVEs:', error);
        this.isLoading = false;
      }
    });
  }

  /**
   * Apply filters - now triggers server-side filtering
   */
  applyFilters(): void {
    this.loadVVEs();
  }

  /**
   * Handle search change from search bar (client-side filtering)
   */
  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.filteredVves = [...this.vves];
      return;
    }

    this.filteredVves = this.vves.filter(vve => {
      const vveValue = (vve as any)[result.filterKey];
      if (!vveValue) return false;
      return vveValue.toString().toLowerCase().includes(result.searchValue.toString().toLowerCase());
    });
  }

  /**
   * Clear all filters and reload
   */
  clearFilters(): void {
    this.dateFrom = '';
    this.dateTo = '';
    this.vesselFilter = '';
    this.statusFilter = '';
    this.loadVVEs();
  }

  /**
   * Toggle view mode between table and timeline
   */
  toggleViewMode(): void {
    this.viewMode = this.viewMode === 'table' ? 'timeline' : 'table';
  }

  /**
   * Format duration from minutes to readable format
   */
  formatDuration(minutes: number | undefined): string {
    if (!minutes && minutes !== 0) return 'N/A';

    const hours = Math.floor(Math.abs(minutes) / 60);
    const mins = Math.abs(minutes) % 60;
    const sign = minutes < 0 ? '-' : '';

    if (hours > 0) {
      return `${sign}${hours}h ${mins}m`;
    }
    return `${sign}${mins}m`;
  }

  /**
   * Format date to locale string
   */
  formatDate(dateString: string | undefined): string {
    if (!dateString) return 'N/A';

    const date = new Date(dateString);
    const locale = this.languageService.getCurrentLanguage() === 'PT' ? 'pt-PT' :
                   this.languageService.getCurrentLanguage() === 'ES' ? 'es-ES' : 'en-GB';
    return date.toLocaleString(locale);
  }

  /**
   * Get status badge class
   */
  getStatusClass(status: string | undefined): string {
    if (!status) return 'status-unknown';

    switch (status.toUpperCase()) {
      case 'COMPLETED': return 'status-completed';
      case 'IN_PROGRESS': return 'status-in-progress';
      case 'PENDING': return 'status-pending';
      case 'CANCELLED': return 'status-cancelled';
      default: return 'status-unknown';
    }
  }

  /**
   * Get delay status class
   */
  getDelayClass(delay: number | undefined): string {
    if (!delay && delay !== 0) return '';
    if (delay < 0) return 'delay-early';
    if (delay === 0) return 'delay-ontime';
    return 'delay-late';
  }

  /**
   * Export data to CSV
   */
  exportToCSV(): void {
    const headers = ['Identifier', 'Vessel (VVN)', 'Status', 'Actual Arrival', 'Actual Departure',
                     'Turnaround Time', 'Berth Occupancy', 'Waiting Time', 'Arrival Delay',
                     'Departure Delay', 'Operation Delays'];

    const rows = this.filteredVves.map(vve => [
      vve.identifier,
      vve.vvnId,
      vve.status || '',
      vve.actualArrival || '',
      vve.actualDeparture || '',
      vve.totalTurnaroundTime || '',
      vve.berthOccupancyTime || '',
      vve.waitingTimeForBerthing || '',
      vve.arrivalDelay || '',
      vve.departureDelay || '',
      vve.operationDelays || ''
    ]);

    const csv = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vve-history-${new Date().toISOString()}.csv`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  /**
   * Calculate efficiency percentage (100% - delays%)
   */
  calculateEfficiency(vve: VesselVisitExecutionDTO): number {
    if (!vve.totalTurnaroundTime) return 0;

    const totalDelays = (vve.arrivalDelay || 0) + (vve.departureDelay || 0) + (vve.operationDelays || 0);
    const efficiency = 100 - ((Math.abs(totalDelays) / vve.totalTurnaroundTime) * 100);

    return Math.max(0, Math.min(100, efficiency));
  }

  /**
   * Get efficiency color
   */
  getEfficiencyColor(efficiency: number): string {
    if (efficiency >= 90) return '#48bb78';
    if (efficiency >= 70) return '#ecc94b';
    return '#f56565';
  }

  /**
   * Open create VVE panel
   */
  openCreateVVEPanel(): void {
    this.showCreatePanel = true;
    this.createError = '';
    this.createSuccess = false;
    this.resetNewVVEForm();
    this.loadAvailableVVNs();
    this.loadAvailableComplementaryTasks();
  }

  /**
   * Close create VVE panel
   */
  closeCreateVVEPanel(): void {
    this.showCreatePanel = false;
    this.createError = '';
    this.createSuccess = false;
    this.resetNewVVEForm();
  }

  /**
   * Reset new VVE form
   */
  resetNewVVEForm(): void {
    this.newVVE = {
      vvnId: '',
      creatorUserId: 'USER-001',
      operationPlanIdentifier: '',
      actualArrival: '',
      actualBerth: '',
      actualUnberth: '',
      actualDeparture: '',
      status: 'IN_PROGRESS',
      complementaryTasks: []
    };
    this.selectedVVN = null;
    this.selectedComplementaryTasks = [];
  }

  /**
   * Load available VVNs with status IN_PROGRESS or APPROVED
   */
  loadAvailableVVNs(): void {
    console.log('📋 Loading available VVNs for VVE creation...');
    this.vvnService.getAll().subscribe({
      next: (vvns: any[]) => {
        this.availableVVNs = vvns
          .filter(vvn => vvn.status === 'IN_PROGRESS' || vvn.status === 'APROVED')
          .map(vvn => ({
            id: vvn.id,
            vesselName: vvn.vesselName || 'Unknown Vessel',
            entryDate: vvn.entryDate,
            displayText: `${vvn.vesselName || 'Unknown'} - ${this.formatDate(vvn.entryDate)}`,
            fullData: vvn
          }));
        console.log(`✅ Loaded ${this.availableVVNs.length} available VVNs`);
      },
      error: (err) => {
        console.error('❌ Error loading VVNs:', err);
        this.createError = 'Failed to load available Vessel Visit Notifications';
      }
    });
  }

  /**
   * When user selects a VVN from dropdown
   */
  onVVNSelected(): void {
    if (!this.newVVE.vvnId) {
      this.selectedVVN = null;
      return;
    }

    this.selectedVVN = this.availableVVNs.find(vvn => vvn.id === this.newVVE.vvnId);
    if (this.selectedVVN) {
      console.log('✅ Selected VVN:', this.selectedVVN);
    }
  }

  /**
   * Load available Complementary Tasks
   */
  loadAvailableComplementaryTasks(): void {
    // TODO: Implement ComplementaryTask service call
    this.availableComplementaryTasks = [];
    console.log('📋 Loading available Complementary Tasks...');
  }

  /**
   * Validate form before submission
   */
  isFormValid(): boolean {
    return !!(this.newVVE.vvnId && this.newVVE.creatorUserId);
  }

  /**
   * Create new VVE
   */
  createVVE(): void {
    if (!this.isFormValid()) {
      this.createError = 'Please select a Vessel Visit Notification and provide Creator User ID';
      return;
    }

    this.isCreating = true;
    this.createError = '';

    const payload: any = {
      vvnId: this.newVVE.vvnId,
      creatorUserId: this.newVVE.creatorUserId,
      operationPlanIdentifier: this.newVVE.operationPlanIdentifier || undefined,
      actualArrival: this.newVVE.actualArrival ? new Date(this.newVVE.actualArrival).toISOString() : undefined,
      actualBerth: this.newVVE.actualBerth ? new Date(this.newVVE.actualBerth).toISOString() : undefined,
      actualUnberth: this.newVVE.actualUnberth ? new Date(this.newVVE.actualUnberth).toISOString() : undefined,
      actualDeparture: this.newVVE.actualDeparture ? new Date(this.newVVE.actualDeparture).toISOString() : undefined,
      status: this.newVVE.status || 'IN_PROGRESS'
    };

    // vesselIdentifier is optional - backend will extract from VVN
    if (this.selectedVVN?.fullData?.vesselRecordId) {
      payload.vesselIdentifier = this.selectedVVN.fullData.vesselRecordId;
    }

    // Add complementary tasks if selected
    if (this.selectedComplementaryTasks.length > 0) {
      payload.complementaryTasks = this.selectedComplementaryTasks.map(taskId => ({
        identifier: taskId
      }));
    }

    console.log('🚀 Creating VVE with payload:', payload);

    this.vveService.create(payload).subscribe({
      next: (vve: VesselVisitExecutionDTO) => {
        console.log('✅ VVE created successfully:', vve);
        this.createSuccess = true;
        this.isCreating = false;
        alert(`Vessel Visit Execution created successfully!\nID: ${vve.identifier}`);
        this.loadVVEs(); // Reload list
        setTimeout(() => this.closeCreateVVEPanel(), 2000);
      },
      error: (err) => {
        console.error('❌ Error creating VVE:', err);
        this.createError = err.error?.message || err.message || 'Failed to create VVE';
        this.isCreating = false;
      }
    });
  }
  
  /**
   * US 4.1.8 - Check if user can edit berthing (role-based)
   */
  canEditBerthing(): boolean {
    const role = this.permissionsService.getUserRole();
    return role === 'LOGISTICS_OPERATOR' || role === 'ADMIN';
  }

  /**
   * US 4.1.8 - Check if VVE can be edited (status must be IN_PROGRESS)
   */
  canEditVve(vve: VesselVisitExecutionDTO): boolean {
    return vve.status?.toUpperCase() === 'IN_PROGRESS';
  }

  /**
   * US 4.1.8 - Start editing berthing info (inline)
   */
  startEditBerthing(vve: VesselVisitExecutionDTO): void {
    this.editingVveIdentifier = vve.identifier;
    this.editingBerthTime = vve.actualBerthTime || vve.actualBerth || '';
    this.editingDockId = vve.actualDockId || '';
    this.berthingError = '';
    this.berthingWarnings = [];

    // Load docks if not already loaded
    if (!this.docksLoaded && !this.docksLoading) {
      this.loadDocks();
    }
  }

  /**
   * US 4.1.8 - Cancel berthing edit
   */
  cancelEditBerthing(): void {
    this.editingVveIdentifier = null;
    this.editingBerthTime = '';
    this.editingDockId = '';
    this.berthingError = '';
    this.berthingWarnings = [];
  }

  /**
   * US 4.1.8 - Save berthing info
   */
  saveBerthing(vve: VesselVisitExecutionDTO): void {
    // Validation
    if (!this.editingBerthTime) {
      this.berthingError = 'Actual Berth Time is required';
      return;
    }
    if (!this.editingDockId) {
      this.berthingError = 'Actual Dock ID is required';
      return;
    }

    this.isSavingBerthing = true;
    this.berthingError = '';
    this.berthingWarnings = [];

    const payload = {
      actualBerthTime: new Date(this.editingBerthTime).toISOString(),
      actualDockId: this.editingDockId
    };

    this.vveService.updateBerthing(vve.identifier, payload).subscribe({
      next: (response) => {
        console.log('✅ Berthing updated successfully:', response);
        
        // Update the VVE in the list
        Object.assign(vve, response.vve);
        
        // Handle warnings
        if (response.warnings && response.warnings.length > 0) {
          this.berthingWarnings = response.warnings;
          vve.warnings = response.warnings;
          vve.plannedDockId = response.plannedDockId;
        }
        
        this.isSavingBerthing = false;
        
        // Show success message
        if (response.warnings && response.warnings.length > 0) {
          alert(`Berthing updated with warnings:\n${response.warnings.join('\n')}`);
        } else {
          alert('Berthing information updated successfully!');
        }
        
        // Close editor after short delay
        setTimeout(() => this.cancelEditBerthing(), 500);
      },
      error: (err) => {
        console.error('❌ Error updating berthing:', err);
        this.isSavingBerthing = false;
        
        // Map error codes to user-friendly messages
        if (err.status === 400) {
          this.berthingError = 'Invalid request: ' + (err.error?.message || 'Check your input');
        } else if (err.status === 403) {
          this.berthingError = 'You are not authorized to edit berthing information';
        } else if (err.status === 404) {
          this.berthingError = 'Vessel Visit Execution not found';
        } else if (err.status === 422) {
          this.berthingError = err.error?.message || 'Validation error: dock not found or time constraint violated';
        } else if (err.status === 503) {
          this.berthingError = 'Port facilities service is currently unavailable';
        } else {
          this.berthingError = err.error?.message || 'Failed to update berthing information';
        }
      }
    });
  }

  /**
   * US 4.1.8 - Load available docks for dropdown
   */
  loadDocks(): void {
    this.docksLoading = true;
    this.docksError = '';

    this.vveService.getPortFacilitiesDocks().subscribe({
      next: (response) => {
        console.log('✅ Docks loaded successfully:', response);
        this.docks = response.docks || [];
        this.docksLoaded = true;
        this.docksLoading = false;
      },
      error: (err) => {
        console.error('❌ Error loading docks:', err);
        this.docksError = 'Failed to load docks. Using manual entry.';
        this.docksLoading = false;
        // Keep docks empty so fallback to text input
      }
    });
  }

  /**
   * US 4.1.8 - Get display label for dock in dropdown
   */
  getDockLabel(dock: DockDTO): string {
    if (dock.name) return dock.name;
    if (dock.code) return dock.code;
    return dock.id;
  }

  /**
   * US 4.1.8 - Get warning badge class
   */
  getWarningClass(warning: string): string {
    if (warning.includes('DOCK_MISMATCH') || warning.includes('mismatch')) {
      return 'warning-dock-mismatch';
    }
    return 'warning-general';
  }
}

