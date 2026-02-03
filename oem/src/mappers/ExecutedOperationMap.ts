import { Mapper } from '../core/infra/Mapper';
import { ExecutedOperation } from '../domain/vessel-visit-execution/executedOperation';
import { IExecutedOperationDTO } from '../dto/IExecutedOperationDTO';
import { OperationExecutionStatus } from '../domain/vessel-visit-execution/operationExecutionStatus';
import { TaskType } from '../domain/OperationPlan/taskType';

/**
 * Mapper for ExecutedOperation
 * Converts between domain objects and DTOs/persistence
 */
export class ExecutedOperationMap implements Mapper<ExecutedOperation> {
  
  /**
   * Convert domain object to DTO
   */
  public static toDTO(executedOp: ExecutedOperation): IExecutedOperationDTO {
    return {
      sequenceNumber: executedOp.sequenceNumber,
      taskType: executedOp.taskType,
      plannedStart: executedOp.plannedStart.toISOString(),
      plannedEnd: executedOp.plannedEnd.toISOString(),
      actualStart: executedOp.actualStart?.toISOString(),
      actualEnd: executedOp.actualEnd?.toISOString(),
      plannedResources: executedOp.plannedResources,
      actualResources: executedOp.actualResources,
      status: executedOp.status,
      notes: executedOp.notes,
      operatorId: executedOp.operatorId,
      lastUpdatedAt: executedOp.lastUpdatedAt?.toISOString(),
      isDelayed: executedOp.isDelayed,
      delayMinutes: executedOp.delayMinutes,
      actualDurationMinutes: executedOp.actualDurationMinutes,
      plannedDurationMinutes: executedOp.plannedDurationMinutes,
    };
  }

  /**
   * Convert DTO to domain object
   */
  public static toDomain(dto: IExecutedOperationDTO): ExecutedOperation {
    const executedOpOrError = ExecutedOperation.create({
      sequenceNumber: dto.sequenceNumber,
      taskType: dto.taskType as TaskType,
      plannedStart: new Date(dto.plannedStart),
      plannedEnd: new Date(dto.plannedEnd),
      actualStart: dto.actualStart ? new Date(dto.actualStart) : undefined,
      actualEnd: dto.actualEnd ? new Date(dto.actualEnd) : undefined,
      plannedResources: dto.plannedResources,
      actualResources: dto.actualResources,
      status: dto.status as OperationExecutionStatus,
      notes: dto.notes,
      operatorId: dto.operatorId,
      lastUpdatedAt: dto.lastUpdatedAt ? new Date(dto.lastUpdatedAt) : undefined,
    });

    if (executedOpOrError.isFailure) {
      throw new Error(`Failed to create ExecutedOperation: ${executedOpOrError.error}`);
    }

    return executedOpOrError.getValue();
  }

  /**
   * Convert persistence object to domain
   */
  public static toDomainFromPersistence(raw: any): ExecutedOperation {
    const executedOpOrError = ExecutedOperation.create({
      sequenceNumber: raw.sequenceNumber,
      taskType: raw.taskType as TaskType,
      plannedStart: new Date(raw.plannedStart),
      plannedEnd: new Date(raw.plannedEnd),
      actualStart: raw.actualStart ? new Date(raw.actualStart) : undefined,
      actualEnd: raw.actualEnd ? new Date(raw.actualEnd) : undefined,
      plannedResources: raw.plannedResources || {},
      actualResources: raw.actualResources,
      status: raw.status as OperationExecutionStatus,
      notes: raw.notes,
      operatorId: raw.operatorId,
      lastUpdatedAt: raw.lastUpdatedAt ? new Date(raw.lastUpdatedAt) : undefined,
    });

    if (executedOpOrError.isFailure) {
      throw new Error(`Failed to create ExecutedOperation from persistence: ${executedOpOrError.error}`);
    }

    return executedOpOrError.getValue();
  }

  /**
   * Convert domain to persistence
   */
  public static toPersistence(executedOp: ExecutedOperation): any {
    return {
      sequenceNumber: executedOp.sequenceNumber,
      taskType: executedOp.taskType,
      plannedStart: executedOp.plannedStart,
      plannedEnd: executedOp.plannedEnd,
      actualStart: executedOp.actualStart,
      actualEnd: executedOp.actualEnd,
      plannedResources: executedOp.plannedResources,
      actualResources: executedOp.actualResources,
      status: executedOp.status,
      notes: executedOp.notes,
      operatorId: executedOp.operatorId,
      lastUpdatedAt: executedOp.lastUpdatedAt,
    };
  }
}

