import { Service, Inject } from 'typedi';
import config from "../../../config";
import IComplementaryTaskCategoryDTO from '../../dto/IComplementaryTaskCategoryDTO';
import { ComplementaryTaskCategory } from "../../domain/complementaryTaskCategories/complementaryTaskCategory";
import IComplementaryTaskCategoryRepo from '../IRepos/IComplementaryTaskCategoryRepo';
import IComplementaryTaskCategoryService from '../IServices/IComplementaryTaskCategoryService';
import { Result } from "../../core/logic/Result";
import { ComplementaryTaskCategoryMap } from "../../mappers/ComplementaryTaskCategoryMap";

@Service()
export default class ComplementaryTaskCategoryService implements IComplementaryTaskCategoryService {
  constructor(
      @Inject(config.repos.complementaryTaskCategory.name) private complementaryTaskCategoryRepo : IComplementaryTaskCategoryRepo
  ) {}

  public async getComplementaryTaskCategory(identifier: string): Promise<Result<IComplementaryTaskCategoryDTO>> {

    try {

      const complementaryTaskCategory = await this.complementaryTaskCategoryRepo.findByIdentifier(identifier);

      if (complementaryTaskCategory === null) {
        return Result.fail<IComplementaryTaskCategoryDTO>("Complementary task category not found");
      }
      else {

        const complementaryTaskCategoryDTOResult = ComplementaryTaskCategoryMap.toDTO(complementaryTaskCategory) as IComplementaryTaskCategoryDTO;

        return Result.ok<IComplementaryTaskCategoryDTO>(complementaryTaskCategoryDTOResult)
      }

    } catch (e) {
      throw e;
    }
  }

  public async createComplementaryTaskCategory(complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>> {

    try {

      const complementaryTaskCategoryOrError = await ComplementaryTaskCategory.create(complementaryTaskCategoryDTO);

      if (complementaryTaskCategoryOrError.isFailure) {
        return Result.fail<IComplementaryTaskCategoryDTO>(complementaryTaskCategoryOrError.errorValue());
      }

      const complementaryTaskCategoryResult = complementaryTaskCategoryOrError.getValue();

      const savedComplementaryTaskCategory = await this.complementaryTaskCategoryRepo.save(complementaryTaskCategoryResult);

      const complementaryTaskCategoryDTOResult = ComplementaryTaskCategoryMap.toDTO(savedComplementaryTaskCategory) as IComplementaryTaskCategoryDTO;

      return Result.ok<IComplementaryTaskCategoryDTO>(complementaryTaskCategoryDTOResult)

    } catch (e) {
      throw e;
    }
  }

  public async updateComplementaryTaskCategory(complementaryTaskCategoryDTO: IComplementaryTaskCategoryDTO): Promise<Result<IComplementaryTaskCategoryDTO>> {

    try {
      console.log('📝 Service: Updating category with identifier:', complementaryTaskCategoryDTO.identifier);

      const complementaryTaskCategory = await this.complementaryTaskCategoryRepo.findByIdentifier(complementaryTaskCategoryDTO.identifier);

      if (complementaryTaskCategory === null) {
        console.error('❌ Service: Category not found:', complementaryTaskCategoryDTO.identifier);
        return Result.fail<IComplementaryTaskCategoryDTO>("Complementary task category not found");

      } else {

        const nameResult = complementaryTaskCategory.updateName(complementaryTaskCategoryDTO.name);
        if (nameResult.isFailure) {
          return Result.fail<IComplementaryTaskCategoryDTO>(nameResult.error);
        }

        const descriptionResult = complementaryTaskCategory.updateDescription(complementaryTaskCategoryDTO.description);
        if (descriptionResult.isFailure) {
          return Result.fail<IComplementaryTaskCategoryDTO>(descriptionResult.error);
        }

        const durationResult = complementaryTaskCategory.updateDuration(complementaryTaskCategoryDTO.duration);
        if (durationResult.isFailure) {
          return Result.fail<IComplementaryTaskCategoryDTO>(durationResult.error);
        }

        await this.complementaryTaskCategoryRepo.save(complementaryTaskCategory);

        const complementaryTaskCategoryDTOResult = ComplementaryTaskCategoryMap.toDTO(complementaryTaskCategory) as IComplementaryTaskCategoryDTO;

        return Result.ok<IComplementaryTaskCategoryDTO>(complementaryTaskCategoryDTOResult)
      }

    } catch (e) {
      throw e;
    }
  }

  public async getComplementaryTaskCategories(): Promise<Result<IComplementaryTaskCategoryDTO[]>> {

    try {

      const complementaryTaskCategories = await this.complementaryTaskCategoryRepo.getAll();

      const complementaryTaskCategoryDTOs = complementaryTaskCategories.map(category => ComplementaryTaskCategoryMap.toDTO(category));

      return Result.ok<IComplementaryTaskCategoryDTO[]>(complementaryTaskCategoryDTOs);

    } catch (e) {
      throw e;
    }
  }

  public async deleteComplementaryTaskCategory(identifier: string): Promise<Result<IComplementaryTaskCategoryDTO>> {

    try {

      const complementaryTaskCategory = await this.complementaryTaskCategoryRepo.findByIdentifier(identifier);

      if (complementaryTaskCategory === null) {
        return Result.fail<IComplementaryTaskCategoryDTO>("Complementary task category not found");
      }

      const complementaryTaskCategoryDTO = ComplementaryTaskCategoryMap.toDTO(complementaryTaskCategory);

      await this.complementaryTaskCategoryRepo.delete(complementaryTaskCategory);

      return Result.ok<IComplementaryTaskCategoryDTO>(complementaryTaskCategoryDTO);

    } catch (e) {
      throw e;
    }
  }
}
