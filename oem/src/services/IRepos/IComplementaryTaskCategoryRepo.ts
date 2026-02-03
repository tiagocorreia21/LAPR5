import { ComplementaryTaskCategory } from '../../domain/complementaryTaskCategories/complementaryTaskCategory';
import { ComplementaryTaskCategoryId } from '../../domain/complementaryTaskCategories/complementaryTaskCategoryId';
import { Repo } from '../../core/infra/Repo';

export default interface IComplementaryTaskCategoryRepo extends Repo<ComplementaryTaskCategory> {

  save(complementaryTaskCategory: ComplementaryTaskCategory): Promise<ComplementaryTaskCategory>;

  findByDomainId(categoryId: ComplementaryTaskCategoryId | string): Promise<ComplementaryTaskCategory>;

  findByIdentifier(identifier: string): Promise<ComplementaryTaskCategory>;

  getAll(): Promise<ComplementaryTaskCategory[]>;

  delete(complementaryTaskCategory: ComplementaryTaskCategory): Promise<void>;
}
