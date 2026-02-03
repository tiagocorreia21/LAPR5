import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface DescriptionProps {
  description: string;
}

export class Description extends ValueObject<DescriptionProps> {

  get value(): string {
    return this.props.description;
  }

  get description() {
    return this.props.description;
  }

  constructor(props: DescriptionProps) {
    super(props);
  }

  public static create (description: string): Result<Description> {

    const validationResult = this.validateDescription(description);

    if (validationResult.isFailure) {
      return Result.fail<Description>(validationResult.error);
    }

    return Result.ok<Description>(new Description({ description: description }))
  }

  private static validateDescription (description: string) : Result<void> {

    const guardResult = Guard.againstNullOrUndefined(description, 'description');

    if (!guardResult.succeeded) {
      return Result.fail<void>(guardResult.message);
    }

    if (description.length === 0) {
      return Result.fail<void>('Description cannot be empty.');
    }

    return Result.ok<void>();
  }
}
