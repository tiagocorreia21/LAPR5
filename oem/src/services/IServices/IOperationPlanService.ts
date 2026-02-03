import { Result } from '../../core/logic/Result';
import {
  IOperationPlanPreviewRequestDTO,
  IOperationPlanPreviewResponseDTO,
  IOperationPlanConfirmRequestDTO,
  IOperationPlanConfirmResponseDTO,
  IOperationPlanEnrichedSummaryDTO,
  SchedulingAlgorithm
} from '../../dto/IOperationPlanDTO';
import {
  IResourceAllocationQueryDTO,
  IResourceAllocationResponseDTO
} from '../../dto/IResourceAllocationDTO';
import { IVesselVisitNotificationDTO } from '../../dto/IVesselVisitNotificationDTO';
import { OperationPlan } from '../../domain/OperationPlan/operationPlan';

/**
 * Error types for Result pattern with HTTP status mapping
 * - 'validation': 400 Bad Request (invalid input)
 * - 'not-found': 404 Not Found (resource doesn't exist)
 * - 'internal': 500 Internal Server Error (unexpected failures)
 */
export type OperationPlanErrorKind = 'validation' | 'not-found' | 'internal';

export interface IOperationPlanError {
  kind: OperationPlanErrorKind;
  message: string;
}

/**
 * Query parameters for getOperationPlans
 * Supports either targetDay OR (from + to) with optional vessel filters
 */
export interface IOperationPlanQueryParams {
  targetDay?: string;
  from?: string;
  to?: string;
  vvnId?: string;
  vesselImo?: string;
  vesselRecordId?: string;
}

/**
 * Unified response DTO for getOperationPlans
 * Includes date range, filters used, and enriched plan data
 */
export interface IOperationPlansResponse {
  targetDay?: string;
  from?: string;
  to?: string;
  vesselFilter?: {
    vvnId?: string;
    vesselImo?: string;
    vesselRecordId?: string;
  };
  plansCount: number;
  plans: IOperationPlanEnrichedSummaryDTO[];
}

/**
 * DTO representing a VVN without an operation plan
 */
export interface IVVNWithoutPlanDTO {
  vvnId: string;
  vesselName: string;
  date: string; // ISO date string
  arrivalTime: string;
  departureTime: string;
}

/**
 * Response DTO for missing plans endpoint
 */
export interface IMissingPlansResponseDTO {
  totalCount: number;
  vvns: IVVNWithoutPlanDTO[];
}

/**
 * Vessel filter for looking up VVNs
 */
export interface IVesselFilter {
  vesselImo?: string;
  vesselRecordId?: string;
}

export default interface IOperationPlanService {
  /**
   * REFACTORED: Unified method for getting operation plans
   * Handles both single day and date range queries with optional vessel filtering.
   * Resolves vessel filters internally (vvnId, vesselImo, vesselRecordId -> vvnIds array).
   *
   * @param params - Query parameters (targetDay XOR from+to, optional vessel filters)
   * @returns Result with enriched plans response or typed error
   */
  getOperationPlans(params: IOperationPlanQueryParams): Promise<Result<IOperationPlansResponse>>;

  /**
   * DEPRECATED: Use getOperationPlans() instead
   * Get operation plans for a specific day with enriched VVN data
   * @param targetDay - Target day (YYYY-MM-DD or ISO string)
   * @param vvnIds - Optional array of VVN IDs to filter results
   * @returns Enriched operation plan summaries with vessel information
   */
  getOperationPlansByDay(targetDay: string, vvnIds?: string[]): Promise<Result<IOperationPlanEnrichedSummaryDTO[]>>;

  /**
   * Get operation plans for a date range with enriched VVN data
   * @param from - Start date (YYYY-MM-DD or ISO string)
   * @param to - End date (YYYY-MM-DD or ISO string)
   * @param vvnIds - Optional array of VVN IDs to filter results
   * @returns Enriched operation plan summaries with vessel information
   */
  getOperationPlansByDateRange(from: string, to: string, vvnIds?: string[]): Promise<Result<IOperationPlanEnrichedSummaryDTO[]>>;

  /**
   * Get VVNs matching vessel filters
   * @param filter - Vessel filter criteria (vesselImo or vesselRecordId)
   * @returns Matching VVNs
   */
  getVVNsByVesselFilter(filter: IVesselFilter): Promise<Result<IVesselVisitNotificationDTO[]>>;

  /**
   * Delete all operation plans for a specific day
   */
  deleteOperationPlansByDay(targetDay: string): Promise<Result<number>>;

  /**
   * Preview operation plans without persisting them
   */
  previewOperationPlans(
    request: IOperationPlanPreviewRequestDTO,
    userId: string,
    bearerToken?: string
  ): Promise<Result<IOperationPlanPreviewResponseDTO>>;

  /**
   * Confirm and persist operation plans
   */
  confirmOperationPlans(
    request: IOperationPlanConfirmRequestDTO,
    userId: string,
    bearerToken?: string
  ): Promise<Result<IOperationPlanConfirmResponseDTO>>;

  /**
   * Get available scheduling algorithms
   */
  getAvailableAlgorithms(): Promise<Result<SchedulingAlgorithm[]>>;

  /**
   * Query resource allocation for a specific resource in a given period
   */
  getResourceAllocation(
    query: IResourceAllocationQueryDTO
  ): Promise<Result<IResourceAllocationResponseDTO>>;

  /**
   * Get VVNs that do not have an operation plan
   */
  getVVNsWithoutPlans(): Promise<Result<IMissingPlansResponseDTO>>;
}

