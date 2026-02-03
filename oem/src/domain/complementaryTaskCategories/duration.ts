import { ValueObject } from '../../core/domain/ValueObject';
import { Guard } from '../../core/logic/Guard';
import { Result } from '../../core/logic/Result';

interface DurationProps {
  duration: number;
}

export class Duration extends ValueObject<DurationProps> {

  get duration() {
    return this.props.duration;
  }

  constructor(props: DurationProps) {
    super(props);
  }

  public static create (defaultDuration : number) {

    const validationResult = this.validateDuration(defaultDuration);

    if (validationResult.isFailure) {
      return Result.fail<Duration>(validationResult.error);
    }

    return Result.ok<Duration>(new Duration({ duration: defaultDuration }));
  }

  public static validateDuration (duration: number) : Result<void> {

    const guardResult = Guard.againstNullOrUndefined(duration, 'duration');

    if (!guardResult.succeeded) {
      return Result.fail<void>(guardResult.message);
    }

    if (isNaN(duration)) {
      return Result.fail<void>('Duration must be a valid number.');
    }

    if (duration < 0) {
      return Result.fail<void>('Duration must be a non-negative number.');
    }

    if(duration == 0) {
      return Result.fail<void>('Duration must be greater than zero.');
    }

    return Result.ok<void>();
  }
}
