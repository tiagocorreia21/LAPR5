import { OperationPlan } from './operationPlan';
import { PlannedOperation, AssignedResources } from './plannedOperation';
import { TaskType } from './taskType';
import { PlanStatus } from './planStatus';
import { Result } from '../../core/logic/Result';

/**
 * Scheduling result from scheduler service - single VVN
 */
export interface ISchedulingVVNResult {
  vvnId: string;
  dockId: string;
  vesselName?: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  operations: ISchedulingOperationResult[];
}

/**
 * Single operation from scheduler
 */
export interface ISchedulingOperationResult {
  sequenceNumber: number;
  taskType: string; // Will map to TaskType enum
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  assignedCranes?: string[];
  assignedTrucks?: string[];
  assignedStaff?: string[];
  storageAreaId?: string;
  notes?: string;
}

/**
 * Complete scheduling result from scheduler service
 */
export interface ISchedulingResult {
  success: boolean;
  targetDay: string;
  algorithm: string;
  algorithmUsed: string; // Actual algorithm used (e.g., when AUTO is selected)
  schedules: ISchedulingVVNResult[];
}

/**
 * Factory for creating OperationPlan domain objects from scheduler output
 */
export class OperationPlanFactory {
  
  /**
   * Create an OperationPlan from a scheduling result
   */
  public static createFromSchedulingResult(
    schedulingResult: ISchedulingVVNResult,
    targetDay: Date,
    algorithmUsed: string,
    createdBy: string,
    status: PlanStatus = PlanStatus.DRAFT
  ): Result<OperationPlan> {
    try {
      // Build planned operations
      const operationsResults: PlannedOperation[] = [];
      
      for (const opResult of schedulingResult.operations) {
        const operationResult = this.createPlannedOperation(opResult);
        if (operationResult.isFailure) {
          return Result.fail<OperationPlan>(operationResult.error);
        }
        operationsResults.push(operationResult.getValue());
      }

      // Create the operation plan
      const operationPlanResult = OperationPlan.create({
        vvnId: schedulingResult.vvnId,
        targetDay: targetDay,
        dockId: schedulingResult.dockId,
        status: status,
        createdAt: new Date(),
        createdBy: createdBy,
        algorithmUsed: algorithmUsed,
        plannedStart: new Date(schedulingResult.plannedStart),
        plannedEnd: new Date(schedulingResult.plannedEnd),
        totalOperations: operationsResults.length,
        operations: operationsResults
      });

      return operationPlanResult;
    } catch (error) {
      return Result.fail<OperationPlan>(`Error creating operation plan: ${error.message}`);
    }
  }

  /**
   * Create a PlannedOperation from scheduler operation result
   */
  private static createPlannedOperation(
    opResult: ISchedulingOperationResult
  ): Result<PlannedOperation> {
    try {
      // Map task type string to enum
      const taskType = this.mapTaskType(opResult.taskType);
      if (!taskType) {
        return Result.fail<PlannedOperation>(`Invalid task type: ${opResult.taskType}`);
      }

      // Build assigned resources
      const assignedResources: AssignedResources = {
        craneIds: opResult.assignedCranes,
        truckIds: opResult.assignedTrucks,
        staffIds: opResult.assignedStaff,
        storageAreaId: opResult.storageAreaId
      };

      // Create the planned operation
      return PlannedOperation.create({
        sequenceNumber: opResult.sequenceNumber,
        taskType: taskType,
        plannedStart: new Date(opResult.plannedStart),
        plannedEnd: new Date(opResult.plannedEnd),
        assignedResources: assignedResources,
        notes: opResult.notes
      });
    } catch (error) {
      return Result.fail<PlannedOperation>(`Error creating planned operation: ${error.message}`);
    }
  }

  /**
   * Map string task type to TaskType enum
   */
  private static mapTaskType(taskTypeStr: string): TaskType | null {
    const upperTaskType = taskTypeStr.toUpperCase().replace(/\s+/g, '_');
    
    switch (upperTaskType) {
      case 'UNLOAD_CONTAINER':
      case 'UNLOAD':
      case 'UNLOADING':
        return TaskType.UNLOAD_CONTAINER;
      
      case 'LOAD_CONTAINER':
      case 'LOAD':
      case 'LOADING':
        return TaskType.LOAD_CONTAINER;
      
      case 'MOVE_TO_YARD':
      case 'YARD_MOVE':
        return TaskType.MOVE_TO_YARD;
      
      case 'STACK_IN_YARD':
      case 'YARD_STACK':
      case 'STACKING':
        return TaskType.STACK_IN_YARD;
      
      case 'MOVE_TO_WAREHOUSE':
      case 'WAREHOUSE_MOVE':
        return TaskType.MOVE_TO_WAREHOUSE;
      
      default:
        return null;
    }
  }

  /**
   * Create multiple operation plans from complete scheduling result
   */
  public static createMultipleFromSchedulingResult(
    schedulingResult: ISchedulingResult,
    createdBy: string,
    status: PlanStatus = PlanStatus.DRAFT
  ): Result<OperationPlan[]> {
    try {
      const targetDay = new Date(schedulingResult.targetDay);
      const operationPlans: OperationPlan[] = [];

      for (const schedule of schedulingResult.schedules) {
        const planResult = this.createFromSchedulingResult(
          schedule,
          targetDay,
          schedulingResult.algorithmUsed,
          createdBy,
          status
        );

        if (planResult.isFailure) {
          return Result.fail<OperationPlan[]>(planResult.error);
        }

        operationPlans.push(planResult.getValue());
      }

      return Result.ok<OperationPlan[]>(operationPlans);
    } catch (error) {
      return Result.fail<OperationPlan[]>(`Error creating operation plans: ${error.message}`);
    }
  }
}

