import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import {
  OperationPlanService,
  OperationPlanPreviewResponse
} from '../../services/operation-plan.service';

/**
 * Operation Plan Generation Module
 * Accessible to: LOGISTICS_OPERATOR
 * US 4.1.2: Generate and preview operation plans for a target day
 */

@Component({
  selector: 'app-operation-plan-generation',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './operation-plan-generation.component.html',
  styleUrls: ['./operation-plan-generation.component.scss']
})
export class OperationPlanGenerationComponent implements OnInit {
  targetDay = '';
  selectedAlgorithm = 'AUTO';
  availableAlgorithms = ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO'];

  isLoading = false;
  isGeneratingPreview = false;
  isConfirming = false;

  previewData: OperationPlanPreviewResponse | null = null;
  expandedPlanIndex: number | null = null;
  expandedOperations: Set<number> = new Set();

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private operationPlanService: OperationPlanService
  ) {}

  ngOnInit(): void {
    console.log(' OperationPlanGenerationComponent - ngOnInit called');
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    console.log('📋 Operation Plan Generation - Current role:', this.permissionsService.getUserRole());

    // Set default target day to today
    const today = new Date();
    this.targetDay = today.toISOString().split('T')[0];
    console.log('📅 Default target day set to:', this.targetDay);
  }

  /**
   * Preview operation plans for the selected day and algorithm
   */
  previewPlans(): void {
    if (!this.targetDay || !this.selectedAlgorithm) {
      alert(this.t('pleaseSelectDateAndAlgorithm'));
      return;
    }

    this.isGeneratingPreview = true;
    this.previewData = null;
    this.expandedPlanIndex = null;
    this.expandedOperations.clear();

    const requestData = {
      targetDay: this.targetDay,
      algorithm: this.selectedAlgorithm
    };

    this.operationPlanService.previewOperationPlans(requestData).subscribe({
      next: (response) => {
        console.log('✅ Preview generated successfully:', response);
        this.previewData = response;

        // Calculate total operations for each plan
        this.previewData.plans.forEach(plan => {
          plan.totalOperations = plan.operations?.length || 0;
        });

        this.isGeneratingPreview = false;
      },
      error: (error) => {
        console.error('❌ Error generating preview:', error);
        alert(this.t('errorGeneratingPreview') + ': ' + (error.error?.message || error.message));
        this.isGeneratingPreview = false;
      }
    });
  }

  /**
   * Confirm and persist the generated plans
   */
  confirmPlans(): void {
    if (!this.previewData || !this.targetDay || !this.selectedAlgorithm) {
      return;
    }

    const confirmMessage = this.t('confirmSavePlansMessage')
      .replace('{count}', this.previewData.plans.length.toString())
      .replace('{date}', this.formatDate(this.targetDay));

    if (!confirm(confirmMessage)) {
      return;
    }

    this.isConfirming = true;

    const requestData = {
      targetDay: this.targetDay,
      algorithm: this.selectedAlgorithm
    };

    this.operationPlanService.confirmOperationPlans(requestData).subscribe({
      next: (response) => {
        console.log('✅ Plans confirmed successfully:', response);
        const count = response.plansCreated || 0;
        alert(this.t('plansConfirmedSuccess')
          .replace('{count}', count.toString()));

        // Reset form
        this.previewData = null;
        this.expandedPlanIndex = null;
        this.expandedOperations.clear();
        this.isConfirming = false;
      },
      error: (error) => {
        console.error('❌ Error confirming plans:', error);
        alert(this.t('errorConfirmingPlans') + ': ' + (error.error?.message || error.message));
        this.isConfirming = false;
      }
    });
  }

  /**
   * Cancel preview and reset form
   */
  cancelPreview(): void {
    this.previewData = null;
    this.expandedPlanIndex = null;
    this.expandedOperations.clear();
  }

  /**
   * Toggle plan expansion to show operations
   */
  togglePlanExpansion(index: number): void {
    this.expandedPlanIndex = this.expandedPlanIndex === index ? null : index;
  }

  /**
   * Check if a plan is expanded
   */
  isPlanExpanded(index: number): boolean {
    return this.expandedPlanIndex === index;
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
   * Calculate duration in minutes between two dates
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
   * Translation helper
   */
  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}

