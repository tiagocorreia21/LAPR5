import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { Guard } from '../../core/logic/Guard';
import { IncidentTypeId } from './incidentTypeId';
import { IncidentTypeCode } from './incidentTypeCode';
import { Name } from '../shared/name';
import { Description } from '../shared/description';
import { IncidentSeverity, SeverityLevel } from './incidentSeverity';
import IIncidentTypeDTO from '../../dto/IIncidentTypeDTO';

interface IncidentTypeProps {
  code: IncidentTypeCode;
  name: Name;
  description: Description;
  severity: IncidentSeverity;
  parentTypeId?: IncidentTypeId;
}

export class IncidentType extends AggregateRoot<IncidentTypeProps> {

  get id(): UniqueEntityID {
    return this._id;
  }

  get incidentTypeId(): IncidentTypeId {
    return IncidentTypeId.create(this.id);
  }

  get code(): IncidentTypeCode {
    return this.props.code;
  }

  get name(): Name {
    return this.props.name;
  }

  get description(): Description {
    return this.props.description;
  }

  get severity(): IncidentSeverity {
    return this.props.severity;
  }

  get parentTypeId(): IncidentTypeId | undefined {
    return this.props.parentTypeId;
  }

  get hasParent(): boolean {
    return !!this.props.parentTypeId;
  }

  private constructor(props: IncidentTypeProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public updateName(name: string): Result<void> {
    const newName = Name.create(name);

    if (newName.isFailure) {
      return Result.fail<void>(newName.error);
    }

    this.props.name = newName.getValue();
    return Result.ok<void>();
  }

  public updateDescription(description: string): Result<void> {
    const newDescription = Description.create(description);

    if (newDescription.isFailure) {
      return Result.fail<void>(newDescription.error);
    }

    this.props.description = newDescription.getValue();
    return Result.ok<void>();
  }

  public updateSeverity(severity: string): Result<void> {
    const newSeverity = IncidentSeverity.create(severity);

    if (newSeverity.isFailure) {
      return Result.fail<void>(newSeverity.error);
    }

    this.props.severity = newSeverity.getValue();
    return Result.ok<void>();
  }

  public updateParentType(parentTypeId?: string): Result<void> {
    if (parentTypeId) {
      this.props.parentTypeId = IncidentTypeId.create(new UniqueEntityID(parentTypeId));
    } else {
      this.props.parentTypeId = undefined;
    }
    return Result.ok<void>();
  }

  public static create(incidentTypeDTO: IIncidentTypeDTO, id?: UniqueEntityID): Result<IncidentType> {
    
    const guardResult = Guard.againstNullOrUndefinedBulk([
      { argument: incidentTypeDTO.code, argumentName: 'code' },
      { argument: incidentTypeDTO.name, argumentName: 'name' },
      { argument: incidentTypeDTO.description, argumentName: 'description' },
      { argument: incidentTypeDTO.severity, argumentName: 'severity' }
    ]);

    if (!guardResult.succeeded) {
      return Result.fail<IncidentType>(guardResult.message);
    }

    const codeOrError = IncidentTypeCode.create(incidentTypeDTO.code);
    const nameOrError = Name.create(incidentTypeDTO.name);
    const descriptionOrError = Description.create(incidentTypeDTO.description);
    const severityOrError = IncidentSeverity.create(incidentTypeDTO.severity);

    const combinedResult = Result.combine([
      codeOrError,
      nameOrError,
      descriptionOrError,
      severityOrError
    ]);

    if (combinedResult.isFailure) {
      return Result.fail<IncidentType>(combinedResult.error);
    }

    const incidentType = new IncidentType(
      {
        code: codeOrError.getValue(),
        name: nameOrError.getValue(),
        description: descriptionOrError.getValue(),
        severity: severityOrError.getValue(),
        parentTypeId: incidentTypeDTO.parentTypeId 
          ? IncidentTypeId.create(new UniqueEntityID(incidentTypeDTO.parentTypeId))
          : undefined
      },
      id
    );

    return Result.ok<IncidentType>(incidentType);
  }
}

