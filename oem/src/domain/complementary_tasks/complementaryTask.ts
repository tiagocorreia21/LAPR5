import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { Result } from '../../core/logic/Result';
import { IComplementaryTaskDTO } from '../../dto/IComplementaryTaskDTO';
import { ResponsibleTeam } from './reponsibleTeam';
import { ComplementaryTaskMode } from './complementaryTaskMode';
import { ComplementaryTaskStatus } from './complementaryTaskStatus';
import { ComplementaryTaskCategoryId } from '../complementaryTaskCategories/complementaryTaskCategoryId';
import { Identifier } from '../shared/identifier';

interface ComplementaryTaskProps {
  identifier: Identifier,
  team: ResponsibleTeam,
  mode: ComplementaryTaskMode,
  status: ComplementaryTaskStatus,
  categoryId: ComplementaryTaskCategoryId,
  vesselVisitId?: string,
  startTime?: Date,
  endTime?: Date,
  notes?: string,
}

export class ComplementaryTask extends AggregateRoot<ComplementaryTaskProps> {

  get id (): UniqueEntityID {
    return this._id;
  }

  get complementaryTaskId (): UniqueEntityID {
    return this.id;
  }

  get identifier (): Identifier {
    return this.props.identifier;
  }

  get status (): ComplementaryTaskStatus {
    return this.props.status;
  }

  get mode (): ComplementaryTaskMode {
    return this.props.mode;
  }

  get responsibleTeam (): ResponsibleTeam {
    return this.props.team;
  }

  get categoryId (): ComplementaryTaskCategoryId {
    return this.props.categoryId;
  }

  get vesselVisitId (): string | undefined {
    return this.props.vesselVisitId;
  }

  get startTime (): Date | undefined {
    return this.props.startTime;
  }

  get endTime (): Date | undefined {
    return this.props.endTime;
  }

  get notes (): string | undefined {
    return this.props.notes;
  }

  public updateResponsibleTeam(responsibleTeam: string): Result<void> {
    const newTeam = ResponsibleTeam.create(responsibleTeam);
    if (newTeam.isFailure) {
      return Result.fail<void>(newTeam.error);
    }
    this.props.team = newTeam.getValue();
    return Result.ok<void>();
  }

  public updateMode(mode: ComplementaryTaskMode): Result<void> {
    this.props.mode = mode;
    return Result.ok<void>();
  }

  public updateStatus(status: ComplementaryTaskStatus): Result<void> {
    this.props.status = status;
    return Result.ok<void>();
  }

  public updateCategoryId(categoryId: ComplementaryTaskCategoryId): Result<void> {
    this.props.categoryId = categoryId;
    return Result.ok<void>();
  }

  private constructor (props: ComplementaryTaskProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create (complementaryTaskDTO: IComplementaryTaskDTO | ComplementaryTaskProps, id?: UniqueEntityID): Result<ComplementaryTask> {

    const isDTO = 'responsibleTeam' in complementaryTaskDTO;

    let identifier: Identifier;
    let team: ResponsibleTeam;
    let mode: ComplementaryTaskMode;
    let status: ComplementaryTaskStatus;
    let categoryId: ComplementaryTaskCategoryId;
    let vesselVisitId: string | undefined;
    let startTime: Date | undefined;
    let endTime: Date | undefined;
    let notes: string | undefined;

    if (isDTO) {

      const dto = complementaryTaskDTO as IComplementaryTaskDTO;

      // Create Identifier value object
      const identifierOrError = Identifier.create(dto.identifier);
      if (identifierOrError.isFailure) {
        return Result.fail<ComplementaryTask>(identifierOrError.error);
      }
      identifier = identifierOrError.getValue();

      // Create ResponsibleTeam value object
      const teamOrError = ResponsibleTeam.create(dto.responsibleTeam);
      if (teamOrError.isFailure) {
        return Result.fail<ComplementaryTask>(teamOrError.error);
      }
      team = teamOrError.getValue();

      // Parse mode
      mode = dto.mode === 'PARALLEL' ? ComplementaryTaskMode.PARALLEL : ComplementaryTaskMode.BLOCKING;

      // Parse status
      status = dto.status === 'COMPLETED' ? ComplementaryTaskStatus.Completed : ComplementaryTaskStatus.Ongoing;

      // Create categoryId
      categoryId = new ComplementaryTaskCategoryId(dto.categoryId);

      // Parse optional fields
      vesselVisitId = dto.vesselVisitId;
      startTime = dto.startTime ? new Date(dto.startTime) : undefined;
      endTime = dto.endTime ? new Date(dto.endTime) : undefined;
      notes = dto.notes;

    } else {
      const props = complementaryTaskDTO as ComplementaryTaskProps;

      identifier = props.identifier;
      team = props.team;
      mode = props.mode;
      status = props.status;
      categoryId = props.categoryId;
      vesselVisitId = props.vesselVisitId;
      startTime = props.startTime;
      endTime = props.endTime;
      notes = props.notes;
    }

    const complementaryTask = new ComplementaryTask({
      identifier,
      team,
      mode,
      status,
      categoryId,
      vesselVisitId,
      startTime,
      endTime,
      notes
    }, id);

    return Result.ok<ComplementaryTask>(complementaryTask);
  }

}
