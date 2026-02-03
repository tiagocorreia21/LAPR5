import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface TotalTurnaroundTimeProps {
  value: number;
}

export class TotalTurnaroundTime extends ValueObject<TotalTurnaroundTimeProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: TotalTurnaroundTimeProps) {
    super(props);
  }

  public static create(value: number): Result<TotalTurnaroundTime> {

    const guardResult = Guard.againstNullOrUndefined(value, 'totalTurnaroundTime');

    if (!guardResult.succeeded) {
      return Result.fail<TotalTurnaroundTime>(guardResult.message);
    }

    if (value < 0) {
      return Result.fail<TotalTurnaroundTime>('Total turnaround time must be non-negative');
    }

    return Result.ok<TotalTurnaroundTime>(new TotalTurnaroundTime({ value }));
  }
}
