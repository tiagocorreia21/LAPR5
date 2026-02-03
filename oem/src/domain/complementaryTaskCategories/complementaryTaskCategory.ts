import { Description } from '../shared/description';
import { Name } from '../shared/name';
import { Duration } from './duration';
import { AggregateRoot } from '../../core/domain/AggregateRoot';
import { UniqueEntityID } from '../../core/domain/UniqueEntityID';
import { ComplementaryTaskCategoryId } from './complementaryTaskCategoryId';
import { Result } from '../../core/logic/Result';
import IComplementaryTaskCategoryDTO from '../../dto/IComplementaryTaskCategoryDTO';
import { Identifier } from '../shared/identifier';

interface ComplementaryTaskCategoryProps {
  identifier: Identifier
  name: Name,
  description: Description,
  duration: Duration
}

export class ComplementaryTaskCategory extends AggregateRoot<ComplementaryTaskCategoryProps> {

  get id (): UniqueEntityID {
    return this._id;
  }

  get complementaryTaskId (): ComplementaryTaskCategoryId {
    return new ComplementaryTaskCategoryId(this.id.toValue());
  }

  get identifier (): Identifier {
    return this.props.identifier;
  }

  get name (): Name {
    return this.props.name;
  }

  get description (): Description {
    return this.props.description;
  }

  get duration (): Duration {
    return this.props.duration;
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

  public updateDuration(duration: number): Result<void> {

    const newDuration = Duration.create(duration);

    if (newDuration.isFailure) {
      return Result.fail<void>(newDuration.error);
    }

    this.props.duration = newDuration.getValue();

    return Result.ok<void>();
  }

  constructor(props: ComplementaryTaskCategoryProps, id?: UniqueEntityID) {
    super(props, id);
  }

  public static create (complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO, id? :UniqueEntityID): Result<ComplementaryTaskCategory> {

    const identifier = complementaryTaskCategoryDTO.identifier;
    const name =  complementaryTaskCategoryDTO.name;
    const description = complementaryTaskCategoryDTO.description;
    const duration = complementaryTaskCategoryDTO.duration;

    const newIdentifier = Identifier.create(identifier);
    if (newIdentifier.isFailure) {
      return Result.fail<ComplementaryTaskCategory>(newIdentifier.error);
    }

    const newName = Name.create(name);
    if (newName.isFailure) {
      return Result.fail<ComplementaryTaskCategory>(newName.error);
    }

    const newDescription = Description.create(description);
    if (newDescription.isFailure) {
      return Result.fail<ComplementaryTaskCategory>(newDescription.error);
    }

    const newDuration = Duration.create(duration);

    if (newDuration.isFailure) {
      return Result.fail<ComplementaryTaskCategory>(newDuration.error);
    }

    const complementaryTaskCategory = new ComplementaryTaskCategory({
      identifier:  newIdentifier.getValue(),
      name: newName.getValue(),
      description: newDescription.getValue(),
      duration: newDuration.getValue()
    }, id);

    return Result.ok<ComplementaryTaskCategory>(complementaryTaskCategory)
  }

}
