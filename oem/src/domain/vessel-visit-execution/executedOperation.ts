import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { TaskType } from '../OperationPlan/taskType';
import { OperationExecutionStatus } from './operationExecutionStatus';
import { AssignedResources } from '../OperationPlan/plannedOperation';

/**
 * Props for ExecutedOperation
 * Represents an operation that has been or is being executed
 */
interface ExecutedOperationProps {
  sequenceNumber: number;
  taskType: TaskType;
  // Planned times (from the Operation Plan)
  plannedStart: Date;
  plannedEnd: Date;
  // Actual execution times
  actualStart?: Date;
  actualEnd?: Date;
  // Resources used (can differ from planned)
  actualResources?: AssignedResources;
  plannedResources: AssignedResources;
  // Execution status
  status: OperationExecutionStatus;
  // Notes about execution
  notes?: string;
  // Operator who recorded/updated this execution
  operatorId?: string;
  // Timestamp of last update
  lastUpdatedAt?: Date;
}

/**
 * ExecutedOperation Value Object
 * 
 * Represents the execution details of a planned operation.
 * Contains both planned and actual execution data for comparison.
 */
export class ExecutedOperation extends ValueObject<ExecutedOperationProps> {
  
  get sequenceNumber(): number {
    return this.props.sequenceNumber;
  }

  get taskType(): TaskType {
    return this.props.taskType;
  }

  get plannedStart(): Date {
    return this.props.plannedStart;
  }

  get plannedEnd(): Date {
    return this.props.plannedEnd;
  }

  get actualStart(): Date | undefined {
    return this.props.actualStart;
  }

  get actualEnd(): Date | undefined {
    return this.props.actualEnd;
  }

  get actualResources(): AssignedResources | undefined {
    return this.props.actualResources;
  }

  get plannedResources(): AssignedResources {
    return this.props.plannedResources;
  }

  get status(): OperationExecutionStatus {
    return this.props.status;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  get operatorId(): string | undefined {
    return this.props.operatorId;
  }

  get lastUpdatedAt(): Date | undefined {
    return this.props.lastUpdatedAt;
  }

  /**
   * Calculate if the operation is delayed
   */
  get isDelayed(): boolean {
    if (!this.props.actualStart) {
      // Not started yet, check if we're past planned start
      return new Date() > this.props.plannedStart && 
             this.props.status !== OperationExecutionStatus.COMPLETED &&
             this.props.status !== OperationExecutionStatus.CANCELLED;
    }
    
    if (this.props.actualEnd && this.props.actualEnd > this.props.plannedEnd) {
      return true; // Completed late
    }
    
    if (!this.props.actualEnd && new Date() > this.props.plannedEnd) {
      return true; // Still running past planned end
    }
    
    return false;
  }

  /**
   * Calculate delay in minutes
   */
  get delayMinutes(): number {
    if (!this.isDelayed) {
      return 0;
    }

    if (this.props.actualEnd) {
      // Completed - compare actual end to planned end
      return Math.round((this.props.actualEnd.getTime() - this.props.plannedEnd.getTime()) / 60000);
    }

    if (this.props.actualStart) {
      // Started but not completed - compare current time to planned end
      return Math.round((new Date().getTime() - this.props.plannedEnd.getTime()) / 60000);
    }

    // Not started - compare current time to planned start
    return Math.round((new Date().getTime() - this.props.plannedStart.getTime()) / 60000);
  }

  /**
   * Calculate actual duration in minutes
   */
  get actualDurationMinutes(): number | undefined {
    if (this.props.actualStart && this.props.actualEnd) {
      return Math.round((this.props.actualEnd.getTime() - this.props.actualStart.getTime()) / 60000);
    }
    return undefined;
  }

  /**
   * Calculate planned duration in minutes
   */
  get plannedDurationMinutes(): number {
    return Math.round((this.props.plannedEnd.getTime() - this.props.plannedStart.getTime()) / 60000);
  }

  private constructor(props: ExecutedOperationProps) {
    super(props);
  }

  /**
   * Create an ExecutedOperation from a PlannedOperation
   * Initial status is PLANNED
   */
  public static createFromPlanned(
    sequenceNumber: number,
    taskType: TaskType,
    plannedStart: Date,
    plannedEnd: Date,
    plannedResources: AssignedResources,
    notes?: string
  ): Result<ExecutedOperation> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: sequenceNumber, argumentName: 'sequenceNumber' },
      { argument: taskType, argumentName: 'taskType' },
      { argument: plannedStart, argumentName: 'plannedStart' },
      { argument: plannedEnd, argumentName: 'plannedEnd' },
      { argument: plannedResources, argumentName: 'plannedResources' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<ExecutedOperation>(guardResult.message);
    }

    if (sequenceNumber < 1) {
      return Result.fail<ExecutedOperation>('Sequence number must be positive');
    }

    if (plannedStart >= plannedEnd) {
      return Result.fail<ExecutedOperation>('Planned start must be before planned end');
    }

    const operation = new ExecutedOperation({
      sequenceNumber,
      taskType,
      plannedStart,
      plannedEnd,
      plannedResources,
      status: OperationExecutionStatus.PLANNED,
      notes,
    });

    return Result.ok<ExecutedOperation>(operation);
  }

  /**
   * Create an ExecutedOperation with full execution details
   */
  public static create(props: ExecutedOperationProps): Result<ExecutedOperation> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.sequenceNumber, argumentName: 'sequenceNumber' },
      { argument: props.taskType, argumentName: 'taskType' },
      { argument: props.plannedStart, argumentName: 'plannedStart' },
      { argument: props.plannedEnd, argumentName: 'plannedEnd' },
      { argument: props.plannedResources, argumentName: 'plannedResources' },
      { argument: props.status, argumentName: 'status' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<ExecutedOperation>(guardResult.message);
    }

    if (props.sequenceNumber < 1) {
      return Result.fail<ExecutedOperation>('Sequence number must be positive');
    }

    if (props.plannedStart >= props.plannedEnd) {
      return Result.fail<ExecutedOperation>('Planned start must be before planned end');
    }

    // Validate actual times if provided
    if (props.actualStart && props.actualEnd && props.actualStart >= props.actualEnd) {
      return Result.fail<ExecutedOperation>('Actual start must be before actual end');
    }

    const operation = new ExecutedOperation({
      ...props,
      lastUpdatedAt: props.lastUpdatedAt || new Date(),
    });

    return Result.ok<ExecutedOperation>(operation);
  }

  /**
   * Update execution status and times
   */
  public updateExecution(
    status: OperationExecutionStatus,
    actualStart?: Date,
    actualEnd?: Date,
    actualResources?: AssignedResources,
    notes?: string,
    operatorId?: string
  ): Result<ExecutedOperation> {
    // Validate state transitions
    if (this.props.status === OperationExecutionStatus.COMPLETED && 
        status !== OperationExecutionStatus.COMPLETED) {
      return Result.fail<ExecutedOperation>('Cannot change status of a completed operation');
    }

    if (this.props.status === OperationExecutionStatus.CANCELLED && 
        status !== OperationExecutionStatus.CANCELLED) {
      return Result.fail<ExecutedOperation>('Cannot change status of a cancelled operation');
    }

    // Validate times
    if (actualStart && actualEnd && actualStart >= actualEnd) {
      return Result.fail<ExecutedOperation>('Actual start must be before actual end');
    }

    // If completing, must have both start and end times
    if (status === OperationExecutionStatus.COMPLETED) {
      const startTime = actualStart || this.props.actualStart;
      const endTime = actualEnd || this.props.actualEnd;
      
      if (!startTime || !endTime) {
        return Result.fail<ExecutedOperation>('Completed operations must have both start and end times');
      }
    }

    return ExecutedOperation.create({
      ...this.props,
      status,
      actualStart: actualStart || this.props.actualStart,
      actualEnd: actualEnd || this.props.actualEnd,
      actualResources: actualResources || this.props.actualResources,
      notes: notes !== undefined ? notes : this.props.notes,
      operatorId: operatorId || this.props.operatorId,
      lastUpdatedAt: new Date(),
    });
  }

  public toJSON() {
    return {
      sequenceNumber: this.sequenceNumber,
      taskType: this.taskType,
      plannedStart: this.plannedStart.toISOString(),
      plannedEnd: this.plannedEnd.toISOString(),
      actualStart: this.actualStart?.toISOString(),
      actualEnd: this.actualEnd?.toISOString(),
      plannedResources: this.plannedResources,
      actualResources: this.actualResources,
      status: this.status,
      notes: this.notes,
      operatorId: this.operatorId,
      lastUpdatedAt: this.lastUpdatedAt?.toISOString(),
      isDelayed: this.isDelayed,
      delayMinutes: this.delayMinutes,
      actualDurationMinutes: this.actualDurationMinutes,
      plannedDurationMinutes: this.plannedDurationMinutes,
    };
  }
}

