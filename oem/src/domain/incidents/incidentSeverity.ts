import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

export enum SeverityLevel {
  MINOR = 'Minor',
  MAJOR = 'Major',
  CRITICAL = 'Critical'
}

interface IncidentSeverityProps {
  severity: SeverityLevel;
}

export class IncidentSeverity extends ValueObject<IncidentSeverityProps> {

  get value(): SeverityLevel {
    return this.props.severity;
  }

  private constructor(props: IncidentSeverityProps) {
    super(props);
  }

  public static create(severity: string): Result<IncidentSeverity> {
    const guardResult = Guard.againstNullOrUndefined(severity, 'severity');

    if (!guardResult.succeeded) {
      return Result.fail<IncidentSeverity>(guardResult.message);
    }

    // Check if severity is a valid enum value
    const validSeverities = Object.values(SeverityLevel);
    if (!validSeverities.includes(severity as SeverityLevel)) {
      return Result.fail<IncidentSeverity>(
        `Severity must be one of: ${validSeverities.join(', ')}`
      );
    }

    return Result.ok<IncidentSeverity>(
      new IncidentSeverity({ severity: severity as SeverityLevel })
    );
  }

  public isMinor(): boolean {
    return this.props.severity === SeverityLevel.MINOR;
  }

  public isMajor(): boolean {
    return this.props.severity === SeverityLevel.MAJOR;
  }

  public isCritical(): boolean {
    return this.props.severity === SeverityLevel.CRITICAL;
  }
}

