import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface BerthOccupancyTimeProps {
  value: number;
}

export class BerthOccupancyTime extends ValueObject<BerthOccupancyTimeProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: BerthOccupancyTimeProps) {
    super(props);
  }

  public static create(value: number): Result<BerthOccupancyTime> {
    const guardResult = Guard.againstNullOrUndefined(value, 'berthOccupancyTime');
    if (!guardResult.succeeded) {
      return Result.fail<BerthOccupancyTime>(guardResult.message);
    }

    if (value < 0) {
      return Result.fail<BerthOccupancyTime>('Berth occupancy time must be non-negative');
    }

    return Result.ok<BerthOccupancyTime>(new BerthOccupancyTime({ value }));
  }
}
