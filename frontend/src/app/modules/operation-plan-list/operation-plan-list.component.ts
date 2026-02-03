import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import {
  OperationPlanService,
  OperationPlan,
  OperationPlanQueryParams
} from '../../services/operation-plan.service';

/**
 * Operation Plan Listing Module
 * Accessible to: LOGISTICS_OPERATOR
 * US 4.1.3: View and search persisted operation plans
 */

@Component({
  selector: 'app-operation-plan-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './operation-plan-list.component.html',
  styleUrls: ['./operation-plan-list.component.scss']
})
export class OperationPlanListComponent implements OnInit {
  // Make Math available in template
  Math = Math;

  // Filter parameters
  fromDate = '';
  toDate = '';
  vesselFilter = '';
  algorithmFilter = '';
  availableAlgorithms = ['', 'OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO'];

  // Data
  operationPlans: OperationPlan[] = [];
  filteredPlans: OperationPlan[] = [];
  isLoading = false;
  hasSearched = false;

  // UI state
  expandedPlanIndex: number | null = null;
  sortColumn: string = 'plannedStart';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private operationPlanService: OperationPlanService
  ) {}

  ngOnInit(): void {
    console.log('🎯 OperationPlanListComponent - ngOnInit called');
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    console.log('📋 Operation Plan List - Current role:', this.permissionsService.getUserRole());

    // Set default date range (last 7 days)
    const today = new Date();
    this.toDate = today.toISOString().split('T')[0];
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    this.fromDate = weekAgo.toISOString().split('T')[0];
    console.log('📅 Date range set:', this.fromDate, 'to', this.toDate);

    // Auto-load plans
    this.searchPlans();
  }

  /**
   * Search operation plans with filters
   */
  searchPlans(): void {
    this.isLoading = true;
    this.hasSearched = true;

    const params: OperationPlanQueryParams = {};

    if (this.fromDate) {
      params.from = this.fromDate;
    }
    if (this.toDate) {
      params.to = this.toDate;
    }
    if (this.vesselFilter) {
      params.vesselId = this.vesselFilter;
    }
    if (this.algorithmFilter) {
      params.algorithm = this.algorithmFilter;
    }

    this.operationPlanService.getOperationPlans(params).subscribe({
      next: (plans) => {
        console.log('✅ Operation plans loaded:', plans.length);
        this.operationPlans = plans;

        // Calculate total operations for each plan
        this.operationPlans.forEach(plan => {
          plan.totalOperations = plan.operations?.length || 0;

          // Calculate expected delay if possible
          if (plan.plannedEnd) {
            // This would need actual VVN exit date to calculate properly
            // For now, we'll leave it undefined or calculate based on some logic
            plan.expectedDelay = 0;
          }
        });

        this.applySortAndFilter();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading operation plans:', error);
        alert(this.t('errorLoadingPlans') + ': ' + (error.error?.message || error.message));
        this.isLoading = false;
      }
    });
  }

  /**
   * Apply sorting and pagination
   */
  applySortAndFilter(): void {
    // Sort plans
    this.filteredPlans = [...this.operationPlans].sort((a, b) => {
      let aValue: any = (a as any)[this.sortColumn];
      let bValue: any = (b as any)[this.sortColumn];

      if (this.sortColumn === 'plannedStart' || this.sortColumn === 'plannedEnd') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // Calculate pagination
    this.totalPages = Math.ceil(this.filteredPlans.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
  }

  /**
   * Get paginated plans
   */
  getPaginatedPlans(): OperationPlan[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredPlans.slice(start, end);
  }

  /**
   * Change sort column
   */
  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applySortAndFilter();
  }

  /**
   * Get sort icon
   */
  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return 'fa-sort';
    return this.sortDirection === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
  }

  /**
   * Reset filters
   */
  resetFilters(): void {
    const today = new Date();
    this.toDate = today.toISOString().split('T')[0];
    const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
    this.fromDate = weekAgo.toISOString().split('T')[0];
    this.vesselFilter = '';
    this.algorithmFilter = '';
    this.searchPlans();
  }

  /**
   * Toggle plan expansion
   */
  togglePlanExpansion(index: number): void {
    this.expandedPlanIndex = this.expandedPlanIndex === index ? null : index;
  }

  /**
   * Check if plan is expanded
   */
  isPlanExpanded(index: number): boolean {
    return this.expandedPlanIndex === index;
  }

  /**
   * Go to page
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  /**
   * Get page numbers for pagination
   */
  getPageNumbers(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;

    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = Math.min(this.totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }

  /**
   * Format date to locale string
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const locale = this.languageService.getCurrentLanguage() === 'PT' ? 'pt-PT' :
                   this.languageService.getCurrentLanguage() === 'ES' ? 'es-ES' : 'en-GB';
    return date.toLocaleDateString(locale);
  }

  /**
   * Format datetime to locale string
   */
  formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    const locale = this.languageService.getCurrentLanguage() === 'PT' ? 'pt-PT' :
                   this.languageService.getCurrentLanguage() === 'ES' ? 'es-ES' : 'en-GB';
    return date.toLocaleString(locale, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Format time only
   */
  formatTime(dateString: string): string {
    const date = new Date(dateString);
    const locale = this.languageService.getCurrentLanguage() === 'PT' ? 'pt-PT' :
                   this.languageService.getCurrentLanguage() === 'ES' ? 'es-ES' : 'en-GB';
    return date.toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  /**
   * Calculate duration in minutes
   */
  calculateDuration(start: string, end: string): number {
    const startDate = new Date(start);
    const endDate = new Date(end);
    return Math.round((endDate.getTime() - startDate.getTime()) / 60000);
  }

  /**
   * Get task type badge class
   */
  getTaskTypeClass(taskType: string): string {
    const typeMap: { [key: string]: string } = {
      'UNLOAD': 'task-unload',
      'LOAD': 'task-load',
      'MOVE_TO_YARD': 'task-move',
      'STACK_IN_YARD': 'task-stack',
      'MOVE_TO_WAREHOUSE': 'task-move',
      'INSPECT': 'task-inspect',
      'CUSTOMS': 'task-customs'
    };
    return typeMap[taskType] || 'task-default';
  }

  /**
   * Get algorithm badge class
   */
  getAlgorithmClass(algorithm: string): string {
    const classMap: { [key: string]: string } = {
      'OPTIMAL': 'algo-optimal',
      'HEURISTIC': 'algo-heuristic',
      'GENETIC': 'algo-genetic',
      'AUTO': 'algo-auto'
    };
    return classMap[algorithm] || 'algo-default';
  }

  /**
   * Calculate total operations across all plans
   */
  getTotalOperations(): number {
    return this.operationPlans.reduce((sum, p) => sum + (p.totalOperations || 0), 0);
  }

  /**
   * Translation helper
   */
  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}

