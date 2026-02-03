import { UniqueEntityID} from '../../core/domain/UniqueEntityID';
import { Entity } from '../../core/domain/Entity';

export class ComplementaryTaskId extends Entity<any> {

  get id (): UniqueEntityID {
    return this.id;
  }

  private constructor (id?: UniqueEntityID) {
    super(null, id);
  }
}
