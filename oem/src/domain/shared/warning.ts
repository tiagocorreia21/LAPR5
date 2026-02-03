import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { v4 as uuidv4 } from 'uuid';

export enum WarningType {
  DOCK_MISMATCH = 'DOCK_MISMATCH',
  DELAY = 'DELAY',
  OTHER = 'OTHER',
}

interface WarningProps {
  id: string;
  type: WarningType;
  message: string;
  timestamp: Date;
  createdBy: string;
}

export class Warning extends ValueObject<WarningProps> {
  get id(): string {
    return this.props.id;
  }

  get type(): WarningType {
    return this.props.type;
  }

  get message(): string {
    return this.props.message;
  }

  get timestamp(): Date {
    return this.props.timestamp;
  }

  get createdBy(): string {
    return this.props.createdBy;
  }

  private constructor(props: WarningProps) {
    super(props);
  }

  public static create(props: Omit<WarningProps, 'id'>): Result<Warning> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.type, argumentName: 'type' },
      { argument: props.message, argumentName: 'message' },
      { argument: props.timestamp, argumentName: 'timestamp' },
      { argument: props.createdBy, argumentName: 'createdBy' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<Warning>(guardResult.message!);
    }

    const warning = new Warning({
      id: uuidv4(),
      type: props.type,
      message: props.message,
      timestamp: props.timestamp,
      createdBy: props.createdBy,
    });

    return Result.ok<Warning>(warning);
  }

  public static createFromPersistence(props: WarningProps): Result<Warning> {
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: props.id, argumentName: 'id' },
      { argument: props.type, argumentName: 'type' },
      { argument: props.message, argumentName: 'message' },
      { argument: props.timestamp, argumentName: 'timestamp' },
      { argument: props.createdBy, argumentName: 'createdBy' },
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<Warning>(guardResult.message!);
    }

    return Result.ok<Warning>(new Warning(props));
  }
}
