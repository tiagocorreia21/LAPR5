import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface WaitingTimeForBerthingProps {
  value: number;
}

export class WaitingTimeForBerthing extends ValueObject<WaitingTimeForBerthingProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: WaitingTimeForBerthingProps) {
    super(props);
  }

  public static create(value: number): Result<WaitingTimeForBerthing> {

    const guardResult = Guard.againstNullOrUndefined(value, 'waitingTimeForBerthing');

    if (!guardResult.succeeded) {
      return Result.fail<WaitingTimeForBerthing>(guardResult.message);
    }

    if (value < 0) {
      return Result.fail<WaitingTimeForBerthing>('Waiting time for berthing must be non-negative');
    }

    return Result.ok<WaitingTimeForBerthing>(new WaitingTimeForBerthing({ value }));
  }
}

