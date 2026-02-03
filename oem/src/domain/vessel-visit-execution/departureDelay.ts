import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface DepartureDelayProps {
  value: number;
}

export class DepartureDelay extends ValueObject<DepartureDelayProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: DepartureDelayProps) {
    super(props);
  }

  public static create(value: number): Result<DepartureDelay> {

    const guardResult = Guard.againstNullOrUndefined(value, 'departureDelay');

    if (!guardResult.succeeded) {
      return Result.fail<DepartureDelay>(guardResult.message);
    }

    return Result.ok<DepartureDelay>(new DepartureDelay({ value }));
  }
}
