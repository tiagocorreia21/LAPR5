import { ValueObject } from '../../core/domain/ValueObject';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';

interface ResponsibleTeamProps {
  responsibleTeam: string;
}

export class ResponsibleTeam extends ValueObject<ResponsibleTeamProps> {

  get value(): string {
    return this.props.responsibleTeam;
  }

  constructor(props: ResponsibleTeamProps) {
    super(props);
  }

  public static create (responsibleTeam: string): Result<ResponsibleTeam> {

    const validationResult = this.validateResponsibleTeam(responsibleTeam);

    if (validationResult.isFailure) {
      return Result.fail<ResponsibleTeam>(validationResult.error);
    }

    return Result.ok<ResponsibleTeam>(new ResponsibleTeam({ responsibleTeam: responsibleTeam }))
  }

  private static validateResponsibleTeam (responsibleTeam: string) : Result<void> {

    const guardResult = Guard.againstNullOrUndefined(responsibleTeam, 'responsibleTeam');

    if (!guardResult.succeeded) {
      return Result.fail<void>(guardResult.message);
    }

    if (responsibleTeam.length === 0) {
      return Result.fail<void>('Responsible Team cannot be empty.');
    }

    return Result.ok<void>();
  }
}
