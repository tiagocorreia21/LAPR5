import { Result } from '../../core/logic/Result';
import IComplementaryTaskCategoryDTO from '../../dto/IComplementaryTaskCategoryDTO';

export default interface IComplementaryTaskCategoryService {

  createComplementaryTaskCategory(complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>>;

  updateComplementaryTaskCategory(complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>>;

  getComplementaryTaskCategory(categoryId: string): Promise<Result<IComplementaryTaskCategoryDTO>>;

  getComplementaryTaskCategories(): Promise<Result<IComplementaryTaskCategoryDTO[]>>;

  deleteComplementaryTaskCategory(categoryId: string): Promise<Result<IComplementaryTaskCategoryDTO>>;
}

