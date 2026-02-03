import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { PlannedOperation } from './plannedOperation';
import { PlanStatus } from './planStatus';

interface OperationPlanProps {
  vvnId: string;
  targetDay: Date;
  dockId: string;
  status: PlanStatus;
  createdAt: Date;
  createdBy: string;
  algorithmUsed: string;
  plannedStart: Date;
  plannedEnd: Date;
  totalOperations: number;
  operations: PlannedOperation[];
}

export class OperationPlan extends AggregateRoot<OperationPlanProps> {
  
  get id(): UniqueEntityID {
    return this._id;
  }

  get planId(): string {
    return this._id.toString();
  }

  get vvnId(): string {
    return this.props.vvnId;
  }

  get targetDay(): Date {
    return this.props.targetDay;
  }

  get dockId(): string {
    return this.props.dockId;
  }

  get status(): PlanStatus {
    return this.props.status;
  }

  get createdAt(): Date {
    return this.props.createdAt;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  get algorithmUsed(): string {
    return this.props.algorithmUsed;
  }

  get plannedStart(): Date {
    return this.props.plannedStart;
  }

  get plannedEnd(): Date {
    return this.props.plannedEnd;
  }

  get totalOperations(): number {
    return this.props.totalOperations;
  }

  get operations(): PlannedOperation[] {
    return this.props.operations;
  }

  private constructor(props: OperationPlanProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create(props: OperationPlanProps, id?: UniqueEntityID): Result<OperationPlan> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.vvnId, argumentName: 'vvnId' },
      { argument: props.targetDay, argumentName: 'targetDay' },
      { argument: props.dockId, argumentName: 'dockId' },
      { argument: props.createdBy, argumentName: 'createdBy' },
      { argument: props.algorithmUsed, argumentName: 'algorithmUsed' },
      { argument: props.plannedStart, argumentName: 'plannedStart' },
      { argument: props.plannedEnd, argumentName: 'plannedEnd' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<OperationPlan>(guardResult.message);
    }

    // Validate plannedStart <= plannedEnd
    if (props.plannedStart > props.plannedEnd) {
      return Result.fail<OperationPlan>('Planned start must be before or equal to planned end');
    }

    // Validate unique sequence numbers
    if (props.operations && props.operations.length > 0) {
      const sequenceNumbers = props.operations.map(op => op.sequenceNumber);
      const uniqueSequenceNumbers = new Set(sequenceNumbers);
      if (sequenceNumbers.length !== uniqueSequenceNumbers.size) {
        return Result.fail<OperationPlan>('All operations must have unique sequence numbers');
      }
    }

    const defaultProps: OperationPlanProps = {
      ...props,
      status: props.status || PlanStatus.DRAFT,
      createdAt: props.createdAt || new Date(),
      operations: props.operations || [],
      totalOperations: props.operations ? props.operations.length : 0,
      targetDay: new Date(props.targetDay.toISOString().split('T')[0]) // Normalize to date only
    };

    const operationPlan = new OperationPlan(defaultProps, id);
    return Result.ok<OperationPlan>(operationPlan);
  }

  public addOperation(operation: PlannedOperation): Result<void> {
    // Check if sequence number already exists
    const existingOperation = this.props.operations.find(
      op => op.sequenceNumber === operation.sequenceNumber
    );

    if (existingOperation) {
      return Result.fail<void>(`Operation with sequence ${operation.sequenceNumber} already exists`);
    }

    this.props.operations.push(operation);
    this.props.totalOperations = this.props.operations.length;
    return Result.ok<void>();
  }

  public setStatus(status: PlanStatus): void {
    this.props.status = status;
  }

  public updateMetadata(createdBy: string, algorithmUsed: string): void {
    this.props.createdBy = createdBy;
    this.props.algorithmUsed = algorithmUsed;
    this.props.createdAt = new Date();
  }
}

