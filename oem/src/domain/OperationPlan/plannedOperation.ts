import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { TaskType } from './taskType';

interface PlannedOperationProps {
  sequenceNumber: number;
  taskType: TaskType;
  plannedStart: Date;
  plannedEnd: Date;
  assignedResources: AssignedResources;
  notes?: string;
}

interface AssignedResources {
  craneIds?: string[];
  truckIds?: string[];
  staffIds?: string[];
  storageAreaId?: string;
}

export class PlannedOperation extends ValueObject<PlannedOperationProps> {
  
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

  get assignedResources(): AssignedResources {
    return this.props.assignedResources;
  }

  get notes(): string | undefined {
    return this.props.notes;
  }

  private constructor(props: PlannedOperationProps) {
    super(props);
  }

  public static create(props: PlannedOperationProps): Result<PlannedOperation> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.sequenceNumber, argumentName: 'sequenceNumber' },
      { argument: props.taskType, argumentName: 'taskType' },
      { argument: props.plannedStart, argumentName: 'plannedStart' },
      { argument: props.plannedEnd, argumentName: 'plannedEnd' },
      { argument: props.assignedResources, argumentName: 'assignedResources' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<PlannedOperation>(guardResult.message);
    }

    // Validate plannedStart <= plannedEnd
    if (props.plannedStart > props.plannedEnd) {
      return Result.fail<PlannedOperation>('Planned start must be before or equal to planned end');
    }

    // Validate sequence number is positive
    if (props.sequenceNumber < 1) {
      return Result.fail<PlannedOperation>('Sequence number must be positive');
    }

    const operation = new PlannedOperation(props);
    return Result.ok<PlannedOperation>(operation);
  }

  public toJSON() {
    return {
      sequenceNumber: this.sequenceNumber,
      taskType: this.taskType,
      plannedStart: this.plannedStart.toISOString(),
      plannedEnd: this.plannedEnd.toISOString(),
      assignedResources: this.assignedResources,
      notes: this.notes
    };
  }
}

export { AssignedResources };

