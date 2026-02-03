import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import { MissingOperationPlansService, VVNWithoutPlan, RegeneratePlansRequest, RegeneratePlansResponse } from '../../services/missing-operation-plans.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Missing Operation Plans Component
 * Implements US 4.1.5 - Identify VVNs without Operation Plans
 *
 * Features:
 * - Display VVNs that don't have operation plans
 * - Group VVNs by date for easier management
 * - Regenerate plans for a specific day using selected algorithm
 * - Warning system before overwriting existing plans
 * - Multi-language support (PT, EN, ES)
 *
 * Accessible to: LOGISTICS_OPERATOR, PORT_AUTHORITY, ADMINISTRATOR
 */
@Component({
  selector: 'app-missing-operation-plans',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './missing-operation-plans.html',
  styleUrls: ['./missing-operation-plans.scss']
})
export class MissingOperationPlansModule implements OnInit, OnDestroy {
  // Data properties
  vvnsWithoutPlans: VVNWithoutPlan[] = [];
  filteredVvns: VVNWithoutPlan[] = [];
  vvnsByDate: Map<string, VVNWithoutPlan[]> = new Map();
  availableAlgorithms: string[] = ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO'];

  // State properties
  isLoading = false;
  isRegenerating = false;
  showRegenerateModal = false;
  selectedDate: string | null = null;
  selectedAlgorithm: 'OPTIMAL' | 'HEURISTIC' | 'GENETIC' | 'AUTO' = 'AUTO';
  expandedDate: string | null = null;
  totalCount = 0;

  // Cleanup
  private destroy$ = new Subject<void>();

  // Search filters configuration
  searchFilters: SearchFilter[] = [];

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private missingPlansService: MissingOperationPlansService
  ) {}

  ngOnInit(): void {
    // Set user role for permissions (can be LOGISTICS_OPERATOR, PORT_AUTHORITY, or ADMINISTRATOR)
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    console.log('📋 [Missing Operation Plans] Initialized - User role:', this.permissionsService.getUserRole());

    // Initialize filters
    this.updateSearchFilters();

    // Subscribe to language changes
    this.languageService.currentLanguage$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.updateSearchFilters();
      });

    // Load initial data
    this.loadVvnsWithoutPlans();
    this.loadAvailableAlgorithms();
  }

  updateSearchFilters(): void {
    this.searchFilters = [
      { key: 'vesselName', label: this.t('vesselName'), type: 'text', placeholder: this.t('searchPlaceholder') },
      { key: 'vvnId', label: this.t('vvnId'), type: 'text', placeholder: 'Ex: VVN-2025-001' },
      { key: 'date', label: this.t('date'), type: 'text', placeholder: 'YYYY-MM-DD' }
    ];
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Load all VVNs without operation plans from the backend
   * Updates the view with grouped data by date
   */
  loadVvnsWithoutPlans(): void {
    this.isLoading = true;

    this.missingPlansService.getVvnsWithoutPlans()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response) => {
          this.vvnsWithoutPlans = response.vvns;
          this.filteredVvns = response.vvns;
          this.totalCount = response.totalCount;
          this.groupVvnsByDate();
          this.isLoading = false;

          console.log('✅ [Missing Operation Plans] VVNs loaded:', {
            total: response.totalCount,
            dates: this.vvnsByDate.size
          });
        },
        error: (error) => {
          console.error('❌ [Missing Operation Plans] Error loading VVNs:', error);
          this.isLoading = false;
          alert(this.t('errorLoadingData') + ': ' + (error.error?.message || error.message));
        }
      });
  }

  /**
   * Group VVNs by date for organized display
   * Creates a Map<date, VVN[]> structure
   */
  groupVvnsByDate(): void {
    this.vvnsByDate.clear();

    this.filteredVvns.forEach(vvn => {
      const date = vvn.date; // Date is already in YYYY-MM-DD format
      if (!this.vvnsByDate.has(date)) {
        this.vvnsByDate.set(date, []);
      }
      this.vvnsByDate.get(date)!.push(vvn);
    });

    console.log(`📅 [Missing Operation Plans] VVNs grouped by ${this.vvnsByDate.size} dates`);
  }

  /**
   * Load available scheduling algorithms from the backend
   * Falls back to default algorithms if request fails
   */
  loadAvailableAlgorithms(): void {
    this.missingPlansService.getAvailableAlgorithms()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (algorithms) => {
          if (algorithms && algorithms.length > 0) {
            this.availableAlgorithms = algorithms;
            console.log('✅ [Missing Operation Plans] Algorithms loaded:', algorithms);
          }
        },
        error: (error) => {
          console.warn('⚠️ [Missing Operation Plans] Error loading algorithms, using defaults:', error);
          // Keep default algorithms
        }
      });
  }

  /**
   * Handle search change from search bar component
   * Filters VVNs based on search criteria
   */
  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.filteredVvns = [...this.vvnsWithoutPlans];
      this.groupVvnsByDate();
      return;
    }

    this.filteredVvns = this.vvnsWithoutPlans.filter(vvn => {
      const vvnValue = (vvn as any)[result.filterKey];
      if (!vvnValue) return false;
      return vvnValue.toString().toLowerCase().includes(result.searchValue.toString().toLowerCase());
    });

    this.groupVvnsByDate();
    console.log(`🔍 [Missing Operation Plans] Search applied: ${this.filteredVvns.length} results`);
  }

  /**
   * Open regeneration modal for a specific date
   * @param date - The date (YYYY-MM-DD) to regenerate plans for
   */
  openRegenerateModal(date: string): void {
    this.selectedDate = date;
    this.showRegenerateModal = true;
    console.log('🔄 [Missing Operation Plans] Opening regenerate modal for date:', date);
  }

  /**
   * Close regeneration modal and reset selection
   */
  closeRegenerateModal(): void {
    this.showRegenerateModal = false;
    this.selectedDate = null;
    this.selectedAlgorithm = 'AUTO'; // Reset to default
  }

  /**
   * Confirm and trigger plan regeneration for selected date
   * WARNING: This will overwrite any existing plans for that day
   *
   * Flow:
   * 1. Validate inputs
   * 2. Show confirmation with warning
   * 3. Call backend API to regenerate
   * 4. Display success/error message
   * 5. Reload VVNs list
   */
  confirmRegeneration(): void {
    if (!this.selectedDate || !this.selectedAlgorithm) {
      alert(this.t('pleaseSelectAlgorithm'));
      return;
    }

    const vvnsForDate = this.vvnsByDate.get(this.selectedDate) || [];

    // Build confirmation message with clear warning
    const confirmMessage = `${this.t('confirmRegenerationMessage')
      .replace('{date}', this.formatDate(this.selectedDate))
      .replace('{count}', vvnsForDate.length.toString())
      .replace('{algorithm}', this.selectedAlgorithm)}\n\n⚠️ ${this.t('warning')}: ${this.t('thisWillOverwriteExistingPlans')}`;

    if (!confirm(confirmMessage)) {
      console.log('❌ [Missing Operation Plans] Regeneration cancelled by user');
      return;
    }

    const request: RegeneratePlansRequest = {
      targetDay: this.selectedDate,
      algorithm: this.selectedAlgorithm
    };

    this.isRegenerating = true;
    console.log('🔄 [Missing Operation Plans] Starting regeneration:', request);

    this.missingPlansService.regeneratePlansForDay(request)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: RegeneratePlansResponse) => {
          console.log('✅ [Missing Operation Plans] Plans regenerated successfully:', response);

          // Display success message with metadata
          const message = this.t('plansRegeneratedSuccess')
            .replace('{count}', response.plansCreated.toString())
            .replace('{overwritten}', response.plansOverwritten.toString())
            .replace('{algorithm}', response.algorithmUsed);

          alert(message);

          this.closeRegenerateModal();
          this.loadVvnsWithoutPlans(); // Reload to show updated list
          this.isRegenerating = false;
        },
        error: (error) => {
          console.error('❌ [Missing Operation Plans] Error regenerating plans:', error);
          const errorMsg = error.error?.message || error.message || this.t('plansRegenerationError');
          alert(`${this.t('plansRegenerationError')}\n\n${errorMsg}`);
          this.isRegenerating = false;
        }
      });
  }

  /**
   * Toggle date expansion in accordion view
   * @param date - The date to expand/collapse
   */
  toggleDateExpansion(date: string): void {
    this.expandedDate = this.expandedDate === date ? null : date;
  }

  /**
   * Format date string to localized format
   * @param dateString - ISO date string (YYYY-MM-DD)
   * @returns Localized date string
   */
  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString + 'T00:00:00'); // Add time to avoid timezone issues
      const locale = this.languageService.getCurrentLanguage() === 'PT' ? 'pt-PT' :
                     this.languageService.getCurrentLanguage() === 'ES' ? 'es-ES' : 'en-GB';
      return date.toLocaleDateString(locale, {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (error) {
      console.warn('Error formatting date:', dateString, error);
      return dateString;
    }
  }

  /**
   * Format datetime string to localized format
   * @param dateString - ISO datetime string
   * @returns Localized datetime string
   */
  formatDateTime(dateString: string): string {
    try {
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
    } catch (error) {
      console.warn('Error formatting datetime:', dateString, error);
      return dateString;
    }
  }

  /**
   * Get dates sorted chronologically
   * @returns Array of date strings sorted ascending
   */
  getSortedDates(): string[] {
    return Array.from(this.vvnsByDate.keys()).sort();
  }

  /**
   * Translation helper method
   * @param key - Translation key
   * @returns Translated string
   */
  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
