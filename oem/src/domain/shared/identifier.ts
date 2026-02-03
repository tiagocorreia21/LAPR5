import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface IdentifierProps {
  identifier: string;
}

export class Identifier extends ValueObject<IdentifierProps> {

  get value () : string {
    return this.props.identifier;
  }

  constructor(props: IdentifierProps) {
    super(props);
  }

  public static create (identifier: string): Result<Identifier> {

    const validationResult = this.validateIdentifier(identifier);

    if (validationResult.isFailure) {
      return Result.fail<Identifier>(validationResult.error);
    }

    return Result.ok<Identifier>(new Identifier({ identifier: identifier }))
  }

  private static validateIdentifier (identifier: string) : Result<void> {

    const guardResult = Guard.againstNullOrUndefined(identifier, 'identifier');

    if (!guardResult.succeeded) {
      return Result.fail<void>(guardResult.message);
    }

    if (identifier.length === 0) {
      return Result.fail<void>('Identifier cannot be empty.');
    }

    return Result.ok<void>();
  }
}
