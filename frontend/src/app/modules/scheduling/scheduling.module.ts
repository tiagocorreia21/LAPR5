import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { SchedulingService } from '../../services/scheduling-playground.service';
import {
  RunScheduleRequestDto,
  RunScheduleResponseDto,
  SchedulingAlgorithm,
  VesselScheduleDto
} from '../../models/scheduling-playground.model';

export interface ScheduledTask {
  id: string;
  vesselName: string;
  visitId: string;
  dock: string;
  startTime: string;
  endTime: string;
  assignedResources: string[];
  assignedStaff: number;
  multiCrane: boolean;
  status: 'Scheduled' | 'In Progress' | 'Completed' | 'Delayed';
  delayMinutes: number;
}

export interface PlanMetrics {
  totalDelay: number;
  operationsCount: number;
  resourcesUsed: number;
  staffUsed: number;
  multiCraneOps: number;
  computationTime: number;
}

export interface InfeasibilityMessage {
  severity: 'error' | 'warning' | 'info';
  operation: string;
  message: string;
  timestamp: Date;
}

@Component({
  selector: 'app-scheduling',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './scheduling.html',
  styleUrls: ['./scheduling.scss']
})
export class SchedulingModule implements OnInit {
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Planning date
  selectedDate: string = new Date().toISOString().split('T')[0];
  planningMode: 'heuristic' | 'optimal' | 'genetic' | 'bruteforce' = 'heuristic';

  // Genetic Algorithm parameters
  maxIterations: number = 50;
  timeLimitSeconds: number = 30;

  // Scheduled tasks
  scheduledTasks: ScheduledTask[] = [];

  // Plan metrics
  currentPlanMetrics: PlanMetrics = {
    totalDelay: 0,
    operationsCount: 0,
    resourcesUsed: 0,
    staffUsed: 0,
    multiCraneOps: 0,
    computationTime: 0
  };

  heuristicPlanMetrics: PlanMetrics | null = null;
  optimalPlanMetrics: PlanMetrics | null = null;

  infeasibilityMessages: InfeasibilityMessage[] = [];
  showComparison = false;

  constructor(
    public permissionsService: PermissionsService,
    private schedulingService: SchedulingService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
  }

  /**
   * Generates the daily plan using the selected algorithm.
   */
  async generateDailyPlan(): Promise<void> {
    this.loading = true;
    this.successMessage = '';
    this.errorMessage = '';
    this.infeasibilityMessages = [];
    this.showComparison = false;

    let algorithmEnum: SchedulingAlgorithm;
    switch (this.planningMode) {
      case 'optimal':
        algorithmEnum = SchedulingAlgorithm.Optimal;
        break;
      case 'genetic':
        algorithmEnum = SchedulingAlgorithm.Genetic;
        break;
      case 'heuristic':
      default:
        algorithmEnum = SchedulingAlgorithm.Heuristic;
        break;
    }

    const request: RunScheduleRequestDto = {
      targetDate: this.selectedDate,
      algorithm: algorithmEnum,
      multiCraneMode: true,
      maxCranes: 5
    };

    // Add GA parameters if using genetic algorithm
    if (algorithmEnum === SchedulingAlgorithm.Genetic) {
      request.maxIterations = this.maxIterations;
      request.timeLimitSeconds = this.timeLimitSeconds;
    }

    try {
      const result = await this.schedulingService.runSchedule(request);

      this.mapResponseToUI(result);
      this.successMessage = `Daily plan generated successfully using ${this.planningMode} algorithm`;

      // Auto-hide success message
      setTimeout(() => this.successMessage = '', 5000);

    } catch (error: any) {
      console.error('Error generating plan:', error);
      this.errorMessage = error?.error?.detail || 'Failed to generate schedule. Is the Prolog server running?';
    } finally {
      this.loading = false;
    }
  }

  /**
   * Compares Heuristic vs Optimal solutions by running both.
   */
  async compareSolutions(): Promise<void> {
    this.loading = true;
    this.errorMessage = '';
    this.successMessage = '';

    const baseRequest: RunScheduleRequestDto = {
      targetDate: this.selectedDate,
      algorithm: SchedulingAlgorithm.Heuristic,
      multiCraneMode: true,
      maxCranes: 5
    };

    try {
      const [heuristicResult, optimalResult] = await Promise.all([
        this.schedulingService.runSchedule({ ...baseRequest, algorithm: SchedulingAlgorithm.Heuristic }),
        this.schedulingService.runSchedule({ ...baseRequest, algorithm: SchedulingAlgorithm.Optimal })
      ]);

      this.heuristicPlanMetrics = this.extractMetrics(heuristicResult);
      this.optimalPlanMetrics = this.extractMetrics(optimalResult);

      this.showComparison = true;
      this.successMessage = 'Solution comparison completed';

    } catch (error: any) {
      console.error('Comparison failed:', error);
      this.errorMessage = 'Failed to compare solutions. Ensure backend services are available.';
    } finally {
      this.loading = false;
    }
  }


  private mapResponseToUI(response: RunScheduleResponseDto): void {
    this.scheduledTasks = response.items.map((item, index) => ({
      id: `TASK-${index + 1}`,
      vesselName: item.vesselName,
      visitId: `VV-${this.selectedDate}-${index + 1}`,
      dock: 'Dock A',
      startTime: new Date(item.plannedStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      endTime: new Date(item.plannedEnd).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      assignedResources: ['CRN-01', 'TRK-01'],
      assignedStaff: 4,
      multiCrane: false,
      status: item.delayMinutes > 0 ? 'Delayed' : 'Scheduled',
      delayMinutes: item.delayMinutes
    }));

    this.currentPlanMetrics = this.extractMetrics(response);

    if (response.summary.totalDelayMinutes > 0) {
      this.infeasibilityMessages.push({
        severity: 'warning',
        operation: 'Global',
        message: `Total schedule delay is ${response.summary.totalDelayMinutes} minutes.`,
        timestamp: new Date()
      });
    }
  }

  private extractMetrics(response: RunScheduleResponseDto): PlanMetrics {
    return {
      totalDelay: response.summary.totalDelayMinutes,
      operationsCount: response.summary.vesselCount,
      resourcesUsed: 10,
      staffUsed: 25,
      multiCraneOps: 0,
      computationTime: response.summary.computationTimeMs
    };
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'Scheduled': return 'status-scheduled';
      case 'In Progress': return 'status-progress';
      case 'Completed': return 'status-completed';
      case 'Delayed': return 'status-delayed';
      default: return '';
    }
  }

  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'error': return 'severity-error';
      case 'warning': return 'severity-warning';
      case 'info': return 'severity-info';
      default: return '';
    }
  }

  formatTime(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }
}
