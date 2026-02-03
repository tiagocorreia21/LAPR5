import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { tap, switchMap, catchError, finalize, debounceTime } from 'rxjs/operators';
import { of, Subject } from 'rxjs';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';
import {
  OperationPlanService,
  OperationPlan,
  OperationPlanQueryParams
} from '../../services/operation-plan.service';

type TabMode = 'plans' | 'preview';

@Component({
  selector: 'app-operation-plans-board',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './operation-plans-board.component.html',
  styleUrls: ['./operation-plans-board.component.scss']
})
export class OperationPlansBoardComponent implements OnInit, OnDestroy {
  // Tab state
  activeTab: TabMode = 'plans';

  // Filter/Search state
  fromDate = '';
  toDate = '';
  targetDay = '';
  selectedAlgorithm = '';
  availableAlgorithms: string[] = ['AUTO', 'OPTIMAL', 'HEURISTIC', 'GENETIC'];

  // New vessel filter state (US 4.1.3)
  vesselFilterKey: 'vvnId' | 'vesselImo' | 'vesselRecordId' = 'vvnId';
  vesselFilterValue = '';

  // Search filters configuration for SearchBarComponent (US 4.1.3 backend filters)
  searchFilters: SearchFilter[] = [
    { key: 'vvnId', label: 'VVN ID', type: 'text', placeholder: 'Enter VVN UUID (exact match)...' },
    { key: 'vesselImo', label: 'Vessel IMO', type: 'text', placeholder: 'Enter IMO number (e.g., IMO9732101)...' },
    { key: 'vesselRecordId', label: 'Vessel Record ID', type: 'text', placeholder: 'Enter vessel UUID...' }
  ];

  // Debounced search subject
  private searchSubject = new Subject<void>();

  // Data state
  plans: OperationPlan[] = [];
  previewPlans: OperationPlan[] = [];
  previewMetadata: any = null;

  // UI state
  isLoading = false;
  isGeneratingPreview = false;
  isSaving = false;
  isLoadingPlans = false;
  errorMessage = '';
  successMessage = '';

  // Details drawer
  showDetailsDrawer = false;
  selectedPlan: OperationPlan | null = null;
  expandedOperations: Set<number> = new Set();

  // Confirmation modal
  showConfirmModal = false;

  // Sorting
  sortField = 'plannedStart';
  sortAscending = true;

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private operationPlanService: OperationPlanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🚀 Operation Plans Board initialized');
    this.selectedAlgorithm = 'AUTO'; // Always default to AUTO
    this.setDefaultDates();
    this.loadPlans();

    // Setup debounced search (300ms delay)
    this.searchSubject.pipe(
      debounceTime(300)
    ).subscribe(() => {
      console.log('🔍 Debounced search triggered');
      this.loadPlans();
    });
  }

  ngOnDestroy(): void {
    this.searchSubject.complete();
  }

  setDefaultDates(): void {
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);

    this.fromDate = this.formatDateForInput(today);
    this.toDate = this.formatDateForInput(nextWeek);
    this.targetDay = this.formatDateForInput(tomorrow);
  }

  formatDateForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }

  // Tab switching
  switchTab(tab: TabMode): void {
    this.activeTab = tab;
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Search/Filter actions
  loadPlans(): void {
    if (this.activeTab !== 'plans') return;

    this.isLoadingPlans = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Validate date range
    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Please select both From and To dates.';
      this.isLoadingPlans = false;
      return;
    }

    // Normalize dates to YYYY-MM-DD format (no time component)
    const normalizedFrom = this.normalizeDateToYYYYMMDD(this.fromDate);
    const normalizedTo = this.normalizeDateToYYYYMMDD(this.toDate);

    const params: OperationPlanQueryParams = {
      from: normalizedFrom,
      to: normalizedTo
    };

    // Add vessel filter if value provided (US 4.1.3)
    if (this.vesselFilterValue.trim()) {
      const trimmedValue = this.vesselFilterValue.trim();
      if (this.vesselFilterKey === 'vvnId') {
        params.vvnId = trimmedValue;
      } else if (this.vesselFilterKey === 'vesselImo') {
        params.vesselImo = trimmedValue;
      } else if (this.vesselFilterKey === 'vesselRecordId') {
        params.vesselRecordId = trimmedValue;
      }
    }

    // NOTE: Backend GET /operationPlans ONLY accepts: from, to, vvnId, vesselImo, vesselRecordId
    // DO NOT send: algorithm, status, dock - these are not supported in GET endpoint

    console.log('📡 [loadPlans] Requesting with params:', JSON.stringify(params));

    this.operationPlanService.getOperationPlans(params).subscribe({
      next: (plans) => {
        this.plans = plans;
        this.sortPlans(this.plans);
        this.isLoadingPlans = false;
        console.log('✅ [loadPlans] Successfully loaded:', plans.length, 'plans');
        if (plans.length === 0) {
          this.errorMessage = 'No plans found for the selected filters. Try adjusting your date range or vessel filter.';
        }
      },
      error: (error) => {
        console.error('❌ [loadPlans] Error loading plans:', error);
        console.error('❌ [loadPlans] Error status:', error.status);
        console.error('❌ [loadPlans] Error body:', error.error);
        console.error('❌ [loadPlans] Query params were:', JSON.stringify(params));
        
        let errorMsg = 'Error loading plans';
        if (error.status === 500) {
          errorMsg = 'Server error while loading plans. Please try again later.';
        } else if (error.status === 400) {
          errorMsg = 'Invalid query filters. ' + (error.error?.message || 'Please check your input.');
        } else if (error.error?.message) {
          errorMsg = error.error.message;
        }
        
        this.errorMessage = errorMsg;
        this.isLoadingPlans = false;
      }
    });
  }

  // Normalize date to YYYY-MM-DD format
  private normalizeDateToYYYYMMDD(dateStr: string): string {
    if (!dateStr) return '';
    // If already YYYY-MM-DD, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr;
    }
    // Otherwise parse and format
    const date = new Date(dateStr);
    return this.formatDateForInput(date);
  }

  resetFilters(): void {
    this.setDefaultDates();
    this.vesselFilterValue = '';
    this.vesselFilterKey = 'vvnId';
    this.selectedAlgorithm = 'AUTO'; // Reset to AUTO
    if (this.activeTab === 'plans') {
      this.loadPlans();
    }
  }

  // Handle search bar changes (US 4.1.3)
  onSearchChange(result: SearchResult): void {
    console.log('🔍 Search changed:', result);
    this.vesselFilterKey = result.filterKey as 'vvnId' | 'vesselImo' | 'vesselRecordId';
    this.vesselFilterValue = result.searchValue || '';
    
    // Trigger debounced search
    this.triggerDebouncedSearch();
  }

  // Trigger debounced search
  triggerDebouncedSearch(): void {
    this.searchSubject.next();
  }

  // Apply search (manual button click)
  applySearch(): void {
    console.log('🔍 Apply search clicked');
    this.loadPlans();
  }

  // Generate Preview (US 4.1.2)
  generatePreview(): void {
    if (!this.targetDay || !this.selectedAlgorithm) {
      this.errorMessage = this.t('pleaseSelectTargetDayAndAlgorithm') || 'Please select target day and algorithm';
      return;
    }

    this.isGeneratingPreview = true;
    this.errorMessage = '';
    this.successMessage = '';

    // Normalize request payload
    const request = {
      targetDay: this.normalizeDateToYYYYMMDD(this.targetDay),
      algorithm: this.selectedAlgorithm.toUpperCase() // Ensure uppercase enum
    };

    console.log('🔮 [generatePreview] Request:', JSON.stringify(request));

    this.operationPlanService.previewOperationPlans(request).subscribe({
      next: (response: any) => {
        console.log('📦 Full backend response:', JSON.stringify(response, null, 2));

        this.previewPlans = response.plans || [];

        // Backend returns metadata at root level, not nested under 'metadata'
        // Map root-level fields to expected metadata structure
        this.previewMetadata = {
          targetDay: response.targetDay || this.targetDay,
          algorithmUsed: response.algorithmUsed || response.algorithm || this.selectedAlgorithm,
          vvnsCount: response.plansCount || response.vvnsCount || this.previewPlans.length,
          totalOperations: response.totalOperations || 0,
          createdAt: response.createdAt || new Date().toISOString(),
          createdBy: response.createdBy || 'system'
        };

        console.log('✅ Preview generated:', this.previewPlans.length, 'plans');
        console.log('✅ Preview metadata mapped:', JSON.stringify(this.previewMetadata, null, 2));
        console.log('✅ Metadata.targetDay:', this.previewMetadata.targetDay);
        console.log('✅ Metadata.algorithmUsed:', this.previewMetadata.algorithmUsed);

        this.sortPlans(this.previewPlans);
        this.isGeneratingPreview = false;
        this.successMessage = response.message || this.t('previewGenerated') || 'Preview generated successfully';
      },
      error: (error) => {
        console.error('❌ Error generating preview:', error);
        this.errorMessage = error.error?.message || this.t('errorGeneratingPreview') || 'Error generating preview';
        this.isGeneratingPreview = false;
      }
    });
  }

  clearPreview(): void {
    this.previewPlans = [];
    this.previewMetadata = null;
    this.successMessage = '';
    this.errorMessage = '';
    console.log('🧹 Preview cleared');
  }

  // Confirm and Save (US 4.1.2)
  openConfirmModal(): void {
    console.log('🔔 User clicked "Confirm & Save" button');
    console.log('🔔 Preview plans count:', this.previewPlans.length);
    console.log('🔔 Preview metadata:', this.previewMetadata);

    if (this.previewPlans.length === 0) {
      console.warn('⚠️ No plans to confirm');
      this.errorMessage = this.t('noPlansToConfirm') || 'No plans to confirm';
      return;
    }

    console.log('✅ Opening confirmation modal');
    this.showConfirmModal = true;
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;
  }

  confirmAndSavePlans(): void {
    console.log('🔔 Confirm button clicked!');
    console.log('🔔 Preview metadata:', this.previewMetadata);
    console.log('🔔 Preview plans count:', this.previewPlans.length);
    console.log('🔔 Selected algorithm:', this.selectedAlgorithm);
    console.log('🔔 Target day:', this.targetDay);

    // Build payload with fallbacks - use previewMetadata if available, otherwise use component state
    // Try previewMetadata.algorithm first, then algorithmUsed, then selectedAlgorithm
    const rawTargetDay = this.previewMetadata?.targetDay ?? this.targetDay;
    const rawAlgorithm = this.previewMetadata?.algorithm ?? this.previewMetadata?.algorithmUsed ?? this.selectedAlgorithm;

    if (!rawTargetDay) {
      console.error('❌ Target day is missing from both previewMetadata and component state!');
      this.errorMessage = 'Target day is required to confirm plans';
      return;
    }

    if (!rawAlgorithm) {
      console.error('❌ Algorithm is missing from both previewMetadata and component state!');
      this.errorMessage = 'Algorithm is required to confirm plans';
      return;
    }

    if (this.previewPlans.length === 0) {
      console.warn('⚠️ No preview plans to confirm');
      this.errorMessage = this.t('noPlansToConfirm') || 'No plans to confirm';
      return;
    }

    this.isSaving = true;
    this.showConfirmModal = false;

    // Normalize payload for backend validation:
    // 1. Algorithm must be uppercase (AUTO, OPTIMAL, HEURISTIC, GENETIC)
    // 2. TargetDay must be date-only format YYYY-MM-DD (not full ISO datetime)
    const normalizedAlgorithm = String(rawAlgorithm).toUpperCase();
    const normalizedTargetDay = String(rawTargetDay).slice(0, 10); // Extract YYYY-MM-DD

    const request = {
      targetDay: normalizedTargetDay,
      algorithm: normalizedAlgorithm
    };

    console.log('💾 Confirming plans...');
    console.log('💾 Raw values - targetDay:', rawTargetDay, 'algorithm:', rawAlgorithm);
    console.log('💾 Normalized payload:', JSON.stringify(request, null, 2));
    console.log('💾 API endpoint:', '/api/operationPlans/confirm');
    console.log('💾 Preview metadata:', this.previewMetadata);
    console.log('💾 Number of preview plans:', this.previewPlans.length);

    this.operationPlanService.confirmOperationPlans(request).pipe(
      tap(response => {
        console.log('✅ Plans confirmed successfully!');
        console.log('✅ Response:', JSON.stringify(response, null, 2));
        console.log('✅ Plans created:', response.plansCreated);
        console.log('✅ Plans overwritten:', response.plansOverwritten);
        console.log('✅ Target day from response:', response.targetDay);

        // Show success message
        this.successMessage = response.message || this.t('plansSavedSuccessfully') || 'Plans saved successfully';

        // Clear preview state
        this.clearPreview();

        console.log('📊 State BEFORE tab switch:');
        console.log('   - activeTab:', this.activeTab);
        console.log('   - previewPlans.length:', this.previewPlans.length);
        console.log('   - plans.length:', this.plans.length);

        // Switch to Plans tab immediately
        this.activeTab = 'plans';

        // CRITICAL FIX: Normalize targetDay to YYYY-MM-DD format for filters
        // Backend returns ISO datetime but filters need date-only format
        const normalizedDate = String(response.targetDay).slice(0, 10); // Extract YYYY-MM-DD
        this.fromDate = normalizedDate;
        this.toDate = normalizedDate;

        console.log('📊 State AFTER tab switch:');
        console.log('   - activeTab:', this.activeTab);
        console.log('   - fromDate:', this.fromDate);
        console.log('   - toDate:', this.toDate);
        console.log('🔄 Now reloading persisted plans for date:', normalizedDate);
      }),
      switchMap(response => {
        // Reload plans using normalized targetDay (YYYY-MM-DD format)
        const normalizedDate = String(response.targetDay).slice(0, 10);
        console.log('🔄 Calling getPlansByTargetDay with normalized date:', normalizedDate);

        this.isLoadingPlans = true;
        return this.operationPlanService.getPlansByTargetDay(normalizedDate).pipe(
          catchError(error => {
            // If reload fails, still show success but with a warning
            console.error('⚠️ Confirm succeeded but reload failed:', error);
            console.error('⚠️ Error status:', error.status);
            console.error('⚠️ Error message:', error.error?.message || error.message);
            console.error('⚠️ Error details:', JSON.stringify(error, null, 2));

            this.successMessage = this.t('plansSavedButRefreshFailed') ||
              'Plans saved successfully, but could not refresh the list. Please try searching again.';

            // Return empty array so the stream continues
            return of([]);
          })
        );
      }),
      finalize(() => {
        this.isSaving = false;
        this.isLoadingPlans = false;
        console.log('✨ Confirm and reload flow completed');
        console.log('📊 Final state:');
        console.log('   - activeTab:', this.activeTab);
        console.log('   - plans.length:', this.plans.length);
        console.log('   - previewPlans.length:', this.previewPlans.length);
      })
    ).subscribe({
      next: (plans) => {
        console.log('✅ Plans reloaded after confirmation:', plans.length, 'plans');
        console.log('✅ Plans data:', JSON.stringify(plans, null, 2));

        // Update the persisted plans array
        this.plans = plans;

        // Sort the plans
        this.sortPlans(this.plans);

        console.log('📊 Plans array updated:');
        console.log('   - this.plans.length:', this.plans.length);
        console.log('   - activeTab:', this.activeTab);
        console.log('   - getCurrentPlans().length:', this.getCurrentPlans().length);

        // Force change detection to update UI
        this.cdr.detectChanges();
        console.log('🔄 Change detection triggered');
      },
      error: (error) => {
        // This catches errors from the confirm request itself
        console.error('❌ Error confirming plans:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error message:', error.error?.message || error.message);
        console.error('❌ Full error object:', JSON.stringify(error, null, 2));

        this.errorMessage = error.error?.message || this.t('errorSavingPlans') || 'Error saving plans';
      }
    });
  }

  // Details drawer
  openDetailsDrawer(plan: OperationPlan): void {
    this.selectedPlan = plan;
    this.showDetailsDrawer = true;
    this.expandedOperations.clear();
    console.log('📋 Opening details for plan:', plan.vvnId);
  }

  closeDetailsDrawer(): void {
    this.showDetailsDrawer = false;
    this.selectedPlan = null;
    this.expandedOperations.clear();
  }

  toggleOperationExpansion(index: number): void {
    if (this.expandedOperations.has(index)) {
      this.expandedOperations.delete(index);
    } else {
      this.expandedOperations.add(index);
    }
  }

  isOperationExpanded(index: number): boolean {
    return this.expandedOperations.has(index);
  }

  // Sorting
  sortBy(field: string): void {
    if (this.sortField === field) {
      this.sortAscending = !this.sortAscending;
    } else {
      this.sortField = field;
      this.sortAscending = true;
    }

    const currentPlans = this.activeTab === 'plans' ? this.plans : this.previewPlans;
    this.sortPlans(currentPlans);
  }

  private sortPlans(plans: OperationPlan[]): void {
    plans.sort((a, b) => {
      let valA: any;
      let valB: any;

      switch (this.sortField) {
        case 'plannedStart':
          valA = new Date(a.plannedStart).getTime();
          valB = new Date(b.plannedStart).getTime();
          break;
        case 'vesselName':
          valA = a.vesselName?.toLowerCase() || '';
          valB = b.vesselName?.toLowerCase() || '';
          break;
        case 'vvnId':
          valA = a.vvnId?.toLowerCase() || '';
          valB = b.vvnId?.toLowerCase() || '';
          break;
        case 'dock':
        case 'dockId':
        case 'dockName':
          // Support sorting by dock (handles both dockId and dockName)
          valA = (a.dockId || a.dockName || '').toLowerCase();
          valB = (b.dockId || b.dockName || '').toLowerCase();
          break;
        case 'expectedDelayMin':
          // Handle null/undefined expectedDelayMin - put them at the end
          valA = a.expectedDelayMin ?? Number.MAX_SAFE_INTEGER;
          valB = b.expectedDelayMin ?? Number.MAX_SAFE_INTEGER;
          break;
        default:
          return 0;
      }

      if (valA < valB) return this.sortAscending ? -1 : 1;
      if (valA > valB) return this.sortAscending ? 1 : -1;
      return 0;
    });
  }

  getSortIcon(field: string): string {
    if (this.sortField !== field) return 'fa-sort';
    return this.sortAscending ? 'fa-sort-up' : 'fa-sort-down';
  }

  // Formatting helpers
  formatDateTime(isoString: string): string {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleString('pt-PT', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDate(isoString: string): string {
    if (!isoString) return 'N/A';
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-PT');
  }

  getAlgorithmBadgeClass(algorithm: string): string {
    const map: Record<string, string> = {
      'OPTIMAL': 'algorithm-optimal',
      'HEURISTIC': 'algorithm-heuristic',
      'GENETIC': 'algorithm-genetic',
      'AUTO': 'algorithm-auto'
    };
    return map[algorithm] || 'algorithm-default';
  }

  getCurrentPlans(): OperationPlan[] {
    const result = this.activeTab === 'plans' ? this.plans : this.previewPlans;
    // Diagnostic log (can be removed after debugging)
    if (result.length === 0) {
      console.log('⚠️ getCurrentPlans() returning empty array:');
      console.log('   - activeTab:', this.activeTab);
      console.log('   - plans.length:', this.plans.length);
      console.log('   - previewPlans.length:', this.previewPlans.length);
    }
    return result;
  }

  getTotalOperations(): number {
    const currentPlans = this.getCurrentPlans();
    return currentPlans.reduce((sum, p) => sum + (p.totalOperations || p.operations?.length || 0), 0);
  }

  closeAlert(): void {
    this.errorMessage = '';
    this.successMessage = '';
  }

  // Helper methods for displaying plan fields (handles both preview and persisted formats)
  getDisplayVesselName(plan: OperationPlan): string {
    return plan.vesselName || plan.vvnId || 'N/A';
  }

  getDisplayDockName(plan: OperationPlan): string {
    return plan.dockName || plan.dockId || 'N/A';
  }
}

