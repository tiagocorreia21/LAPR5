import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import { TranslationKey } from '../../services/translations';
import {
  OperationPlanService,
  ResourceAllocationQueryParams,
  ResourceAllocationResponse,
  ResourceOperationDetail
} from '../../services/operation-plan.service';

@Component({
  selector: 'app-resources-allocation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './resources-allocation.html',
  styleUrl: './resources-allocation.scss',
})
export class ResourcesAllocation implements OnInit {
  // Make Math available in template
  Math = Math;

  // Filter/Query Parameters (ViewModel)
  resourceId = '';
  resourceType: 'crane' | 'truck' | 'staff' | 'storageArea' = 'crane';
  fromDate = '';
  toDate = '';

  // Available resource types for dropdown
  resourceTypes = [
    { value: 'crane', label: 'Crane', icon: 'fa-anchor' },
    { value: 'truck', label: 'Truck', icon: 'fa-truck' },
    { value: 'staff', label: 'Staff', icon: 'fa-users' },
    { value: 'storageArea', label: 'Storage Area', icon: 'fa-warehouse' }
  ];

  // Data (Model)
  allocationData: ResourceAllocationResponse | null = null;
  filteredOperations: ResourceOperationDetail[] = [];

  // UI State
  isLoading = false;
  hasSearched = false;
  errorMessage = '';

  // Sorting
  sortColumn: string = 'plannedStart';
  sortDirection: 'asc' | 'desc' = 'asc';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  // Expandable rows
  expandedOperationIndex: number | null = null;

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private operationPlanService: OperationPlanService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    this.fromDate = '2025-12-28';
    this.toDate = '2026-01-03';
    this.resourceId = 'CRANE-001';
  }

  /**
   * Search resource allocation
   */
  searchResourceAllocation(): void {
    // Validate inputs
    if (!this.resourceId.trim()) {
      this.errorMessage = 'Resource ID is required';
      return;
    }

    if (!this.fromDate || !this.toDate) {
      this.errorMessage = 'Date range is required';
      return;
    }

    if (new Date(this.fromDate) > new Date(this.toDate)) {
      this.errorMessage = 'From date must be before or equal to To date';
      return;
    }

    this.isLoading = true;
    this.hasSearched = true;
    this.errorMessage = '';

    const params: ResourceAllocationQueryParams = {
      resourceId: this.resourceId.trim(),
      resourceType: this.resourceType,
      from: this.fromDate,
      to: this.toDate
    };

    // Set a timeout to detect hanging requests
    const timeoutId = setTimeout(() => {
      if (this.isLoading) {
        this.errorMessage = 'Request timeout - Backend may not be responding. Check if backend is running on port 4000.';
        this.isLoading = false;
      }
    }, 30000); // 30 second timeout

    const subscription = this.operationPlanService.getResourceAllocation(params).subscribe({
      next: (response) => {
        clearTimeout(timeoutId);

        // Handle response - ensure operations is always an array
        this.allocationData = {
          resourceId: response.resourceId || params.resourceId,
          resourceType: response.resourceType || params.resourceType,
          from: response.from || params.from,
          to: response.to || params.to,
          totalAllocatedTimeMinutes: response.totalAllocatedTimeMinutes || 0,
          totalOperations: response.totalOperations || 0,
          operations: Array.isArray(response.operations) ? response.operations : []
        };

        this.filteredOperations = [...this.allocationData.operations];
        this.applySortAndPagination();
        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        clearTimeout(timeoutId);
        this.errorMessage = error.error?.message || error.message || 'Failed to load resource allocation';
        this.allocationData = null;
        this.filteredOperations = [];
        this.isLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  /**
   * Reset filters to default values
   */
  resetFilters(): void {
    this.resourceId = 'CRANE-001';
    this.resourceType = 'crane';
    this.fromDate = '2025-12-28';
    this.toDate = '2026-01-03';
    this.allocationData = null;
    this.filteredOperations = [];
    this.hasSearched = false;
    this.errorMessage = '';
    this.currentPage = 1;
  }

  /**
   * Apply sorting and pagination
   */
  applySortAndPagination(): void {
    if (!this.allocationData) return;

    // Sort operations
    this.filteredOperations = [...this.allocationData.operations].sort((a, b) => {
      let aValue: any = (a as any)[this.sortColumn];
      let bValue: any = (b as any)[this.sortColumn];

      // Handle date/time sorting
      if (this.sortColumn === 'plannedStart' || this.sortColumn === 'plannedEnd' || this.sortColumn === 'targetDay') {
        aValue = new Date(aValue).getTime();
        bValue = new Date(bValue).getTime();
      }

      if (aValue < bValue) return this.sortDirection === 'asc' ? -1 : 1;
      if (aValue > bValue) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    // Calculate pagination
    this.totalPages = Math.ceil(this.filteredOperations.length / this.itemsPerPage);
    this.currentPage = Math.min(this.currentPage, this.totalPages || 1);
  }

  /**
   * Sort by column
   */
  sortBy(column: string): void {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'asc';
    }
    this.applySortAndPagination();
  }

  /**
   * Get paginated operations
   */
  getPaginatedOperations(): ResourceOperationDetail[] {
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    return this.filteredOperations.slice(startIndex, endIndex);
  }

  /**
   * Pagination controls
   */
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  nextPage(): void {
    this.goToPage(this.currentPage + 1);
  }

  prevPage(): void {
    this.goToPage(this.currentPage - 1);
  }

  /**
   * Toggle operation details expansion
   */
  toggleOperation(index: number): void {
    this.expandedOperationIndex = this.expandedOperationIndex === index ? null : index;
  }

  /**
   * Format date to local format
   */
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  }

  /**
   * Format datetime to local format
   */
  formatDateTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString();
  }

  /**
   * Format duration in minutes to human-readable
   */
  formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    if (hours > 0) {
      return `${hours}h ${mins}m`;
    }
    return `${mins}m`;
  }

  /**
   * Get total allocated hours
   */
  getTotalAllocatedHours(): number {
    if (!this.allocationData) return 0;
    return Math.round((this.allocationData.totalAllocatedTimeMinutes / 60) * 10) / 10;
  }

  /**
   * Get resource type icon
   */
  getResourceTypeIcon(): string {
    const type = this.resourceTypes.find(t => t.value === this.resourceType);
    return type?.icon || 'fa-question';
  }

  /**
   * Get task type display name
   */
  getTaskTypeDisplay(taskType: string): string {
    return taskType.replace(/_/g, ' ');
  }

  /**
   * Translation helper
   */
  t(key: TranslationKey): string {
    return this.languageService.translate(key);
  }
}
