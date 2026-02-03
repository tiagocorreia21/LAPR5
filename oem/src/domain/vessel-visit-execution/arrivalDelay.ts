import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface ArrivalDelayProps {
  value: number;
}

export class ArrivalDelay extends ValueObject<ArrivalDelayProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: ArrivalDelayProps) {
    super(props);
  }

  public static create(value: number): Result<ArrivalDelay> {

    const guardResult = Guard.againstNullOrUndefined(value, 'arrivalDelay');

    if (!guardResult.succeeded) {
      return Result.fail<ArrivalDelay>(guardResult.message);
    }

    return Result.ok<ArrivalDelay>(new ArrivalDelay({ value }));
  }
}
