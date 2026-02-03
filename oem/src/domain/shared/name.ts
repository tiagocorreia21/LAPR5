import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface NameProps {
  name: string;
}

export class Name extends ValueObject<NameProps> {

  get value () : string {
    return this.props.name;
  }

  constructor(props: NameProps) {
    super(props);
  }

  public static create (name: string): Result<Name> {

    const validationResult = this.validateName(name);

    if (validationResult.isFailure) {
      return Result.fail<Name>(validationResult.error);
    }

    return Result.ok<Name>(new Name({ name: name }))
  }

  private static validateName (name: string) : Result<void> {

    const guardResult = Guard.againstNullOrUndefined(name, 'name');

    if (!guardResult.succeeded) {
      return Result.fail<void>(guardResult.message);
    }

    if (name.length === 0) {
      return Result.fail<void>('Name cannot be empty.');
    }

    if (name.length > 255) {
      return Result.fail<void>('Name cannot exceed 255 characters.');
    }

    return Result.ok<void>();
  }
}
