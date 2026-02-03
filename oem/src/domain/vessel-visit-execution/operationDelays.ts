import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface OperationDelaysProps {
  value: number;
}

export class OperationDelays extends ValueObject<OperationDelaysProps> {
  get value(): number {
    return this.props.value;
  }

  private constructor(props: OperationDelaysProps) {
    super(props);
  }

  public static create(value: number): Result<OperationDelays> {

    const guardResult = Guard.againstNullOrUndefined(value, 'operationDelays');

    if (!guardResult.succeeded) {
      return Result.fail<OperationDelays>(guardResult.message);
    }

    if (value < 0) {
      return Result.fail<OperationDelays>('Operation delays must be non-negative');
    }

    return Result.ok<OperationDelays>(new OperationDelays({ value }));
  }
}
