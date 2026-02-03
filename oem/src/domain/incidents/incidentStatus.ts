import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

export type StatusType = 'ACTIVE' | 'RESOLVED';

interface IncidentStatusProps {
  value: StatusType;
}

export class IncidentStatus extends ValueObject<IncidentStatusProps> {
  
  get value(): StatusType {
    return this.props.value;
  }

  private constructor(props: IncidentStatusProps) {
    super(props);
  }

  public static create(status: string): Result<IncidentStatus> {
    const guardResult = Guard.againstNullOrUndefined(status, 'status');
    if (!guardResult.succeeded) {
      return Result.fail<IncidentStatus>(guardResult.message);
    }

    const upperStatus = status.toUpperCase();
    
    if (upperStatus !== 'ACTIVE' && upperStatus !== 'RESOLVED') {
      return Result.fail<IncidentStatus>('Invalid incident status. Must be ACTIVE or RESOLVED');
    }

    return Result.ok<IncidentStatus>(
      new IncidentStatus({ value: upperStatus as StatusType })
    );
  }
}

