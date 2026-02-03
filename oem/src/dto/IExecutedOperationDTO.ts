import { TaskType } from '../domain/OperationPlan/taskType';
import { OperationExecutionStatus } from '../domain/vessel-visit-execution/operationExecutionStatus';
import { IAssignedResourcesDTO } from './IOperationPlanDTO';

/**
 * DTO for an executed operation
 * Used to transfer execution data between client and server
 */
export interface IExecutedOperationDTO {
  sequenceNumber: number;
  taskType: TaskType;
  // Planned times (from Operation Plan)
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  // Actual execution times
  actualStart?: string; // ISO datetime
  actualEnd?: string; // ISO datetime
  // Resources
  plannedResources: IAssignedResourcesDTO;
  actualResources?: IAssignedResourcesDTO;
  // Status and metadata
  status: OperationExecutionStatus;
  notes?: string;
  operatorId?: string;
  lastUpdatedAt?: string; // ISO datetime
  // Computed fields (read-only)
  isDelayed?: boolean;
  delayMinutes?: number;
  actualDurationMinutes?: number;
  plannedDurationMinutes?: number;
}

/**
 * Request DTO for updating executed operations in a VVE
 * Used by logistics operators to record execution progress
 */
export interface IUpdateExecutedOperationsRequestDTO {
  identifier: string; // VVE identifier
  operatorId: string; // ID of the operator making the update
  operations: IExecutedOperationDTO[];
}

/**
 * Response DTO for executed operations update
 */
export interface IUpdateExecutedOperationsResponseDTO {
  success: boolean;
  message: string;
  vveIdentifier: string;
  operationsUpdated: number;
  operationsStarted: number;
  operationsCompleted: number;
  operationsDelayed: number;
}

