import { ComplementaryTask } from '../../domain/complementary_tasks/complementaryTask';
import { Repo } from '../../core/infra/Repo';

export default interface IComplementaryTaskRepo extends Repo<ComplementaryTask> {

  save(complementaryTask: ComplementaryTask): Promise<ComplementaryTask>;

  findById(id: string): Promise<ComplementaryTask>;

  findByIdentifier(identifier: string): Promise<ComplementaryTask>;

  getAll(): Promise<ComplementaryTask[]>;

  delete(complementaryTask: ComplementaryTask): Promise<void>;
}
