import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface IncidentTypeCodeProps {
  code: string;
}

export class IncidentTypeCode extends ValueObject<IncidentTypeCodeProps> {

  get value(): string {
    return this.props.code;
  }

  private constructor(props: IncidentTypeCodeProps) {
    super(props);
  }

  public static create(code: string): Result<IncidentTypeCode> {
    const guardResult = Guard.againstNullOrUndefined(code, 'code');

    if (!guardResult.succeeded) {
      return Result.fail<IncidentTypeCode>(guardResult.message);
    }

    // Validate format: T-INC followed by 3 digits
    const codeRegex = /^T-INC\d{3}$/;
    if (!codeRegex.test(code)) {
      return Result.fail<IncidentTypeCode>('Incident type code must follow format T-INC### (e.g., T-INC001)');
    }

    return Result.ok<IncidentTypeCode>(new IncidentTypeCode({ code }));
  }
}

