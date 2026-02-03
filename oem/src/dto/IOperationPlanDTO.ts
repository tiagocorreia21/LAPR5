import { PlanStatus } from '../domain/OperationPlan/planStatus';
import { TaskType } from '../domain/OperationPlan/taskType';

/**
 * Algorithm types for scheduling
 */
export type SchedulingAlgorithm = 'OPTIMAL' | 'HEURISTIC' | 'GENETIC' | 'AUTO';

/**
 * Request DTO for previewing operation plans
 */
export interface IOperationPlanPreviewRequestDTO {
  targetDay: string; // ISO date format YYYY-MM-DD
  algorithm: SchedulingAlgorithm;
}

/**
 * Request DTO for confirming and persisting operation plans
 */
export interface IOperationPlanConfirmRequestDTO {
  targetDay: string; // ISO date format YYYY-MM-DD
  algorithm: SchedulingAlgorithm;
}

/**
 * Assigned resources for a planned operation
 */
export interface IAssignedResourcesDTO {
  craneIds?: string[];
  truckIds?: string[];
  staffIds?: string[];
  storageAreaId?: string;
}

/**
 * Planned operation DTO
 */
export interface IPlannedOperationDTO {
  sequenceNumber: number;
  taskType: TaskType;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  assignedResources: IAssignedResourcesDTO;
  notes?: string;
}

/**
 * Vessel information (from VVN)
 */
export interface IVesselInfoDTO {
  vesselId?: string;
  vesselName?: string;
  vesselType?: string;
  vesselIMO?: string;
}

/**
 * Preview of a single operation plan (not yet persisted)
 */
export interface IPlanPreviewDTO {
  vvnId: string;
  vesselInfo?: IVesselInfoDTO;
  dockId: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  algorithmUsed: string;
  totalOperations: number;
  operations: IPlannedOperationDTO[];
}

/**
 * Response DTO for operation plan preview
 */
export interface IOperationPlanPreviewResponseDTO {
  targetDay: string;
  algorithm: SchedulingAlgorithm;
  algorithmUsed: string; // Actual algorithm used (in case of AUTO)
  plansCount: number;
  plans: IPlanPreviewDTO[];
}

/**
 * Persisted operation plan DTO (with planId)
 */
export interface IOperationPlanDTO {
  planId: string;
  vvnId: string;
  targetDay: string; // ISO date
  dockId: string;
  status: PlanStatus;
  createdAt: string; // ISO datetime
  createdBy: string;
  algorithmUsed: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  totalOperations: number;
  operations: IPlannedOperationDTO[];
}

/**
 * Summary of a persisted operation plan (basic - for backward compatibility)
 */
export interface IOperationPlanSummaryDTO {
  planId: string;
  vvnId: string;
  dockId: string;
  plannedStart: string;
  plannedEnd: string;
  totalOperations: number;
  status: PlanStatus;
}

/**
 * Enriched summary of a persisted operation plan with VVN information
 * Used for list/search operations to show vessel details without full operations array
 */
export interface IOperationPlanEnrichedSummaryDTO {
  planId: string;
  vvnId: string;
  targetDay: string; // YYYY-MM-DD
  dockId: string;
  status: PlanStatus;
  algorithmUsed: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  totalOperations: number;
  createdAt?: string; // ISO datetime
  createdBy?: string;
  
  // Enriched VVN fields
  vesselName?: string | null;
  vesselImo?: string | null;
  vesselRecordId?: string | null;
  entryDate?: string | null; // ISO datetime
  exitDate?: string | null; // ISO datetime
  expectedDelayMin?: number | null; // Computed: difference between plannedStart and entryDate in minutes
}

/**
 * Response DTO for operation plan confirmation
 */
export interface IOperationPlanConfirmResponseDTO {
  success: boolean;
  message: string;
  targetDay: string;
  algorithmUsed: string;
  plansCreated: number;
  plansOverwritten: number;
  plans: IOperationPlanSummaryDTO[];
}

