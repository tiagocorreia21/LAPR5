import { Service, Inject } from 'typedi';
import config from "../../../config";
import { IComplementaryTaskDTO } from '../../dto/IComplementaryTaskDTO';
import { ComplementaryTask } from "../../domain/complementary_tasks/complementaryTask";
import IComplementaryTaskRepo from '../IRepos/IComplementaryTaskRepo';
import IComplementaryTaskService from '../IServices/IComplementaryTaskService';
import { Result } from "../../core/logic/Result";
import { ComplementaryTaskMap } from "../../mappers/ComplementaryTaskMap";
import { ComplementaryTaskMode } from "../../domain/complementary_tasks/complementaryTaskMode";
import { ComplementaryTaskStatus } from "../../domain/complementary_tasks/complementaryTaskStatus";
import { ComplementaryTaskCategoryId } from "../../domain/complementaryTaskCategories/complementaryTaskCategoryId";
import { UniqueEntityID } from "../../core/domain/UniqueEntityID";

@Service()
export default class ComplementaryTaskService implements IComplementaryTaskService {
  constructor(
      @Inject(config.repos.complementaryTask.name) private complementaryTaskRepo : IComplementaryTaskRepo
  ) {}

  public async getComplementaryTask(identifier: string): Promise<Result<IComplementaryTaskDTO>> {

    try {

      const complementaryTask = await this.complementaryTaskRepo.findByIdentifier(identifier);

      if (complementaryTask === null) {
        return Result.fail<IComplementaryTaskDTO>("Complementary task not found");
      }
      else {
        const complementaryTaskDTOResult = ComplementaryTaskMap.toDTO(complementaryTask) as IComplementaryTaskDTO;
        return Result.ok<IComplementaryTaskDTO>(complementaryTaskDTOResult)
      }

    } catch (e) {
      throw e;
    }
  }

  public async createComplementaryTask(complementaryTaskDTO: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>> {

    try {
      console.log('📝 Creating complementary task with DTO:', JSON.stringify(complementaryTaskDTO, null, 2));

      const complementaryTaskOrError = await ComplementaryTask.create(complementaryTaskDTO, new UniqueEntityID());

      if (complementaryTaskOrError.isFailure) {
        console.error('❌ Failed to create complementary task domain object:', complementaryTaskOrError.errorValue());
        return Result.fail<IComplementaryTaskDTO>(complementaryTaskOrError.errorValue());
      }

      const complementaryTaskResult = complementaryTaskOrError.getValue();
      console.log('✅ Domain object created successfully');

      const savedComplementaryTask = await this.complementaryTaskRepo.save(complementaryTaskResult);
      console.log('✅ Task saved to database');

      const complementaryTaskDTOResult = ComplementaryTaskMap.toDTO(savedComplementaryTask) as IComplementaryTaskDTO;
      return Result.ok<IComplementaryTaskDTO>(complementaryTaskDTOResult)

    } catch (e) {
      console.error('❌ Exception in createComplementaryTask:', e);
      throw e;
    }
  }

  public async updateComplementaryTask(complementaryTaskDTO: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>> {

    try {
      const complementaryTask = await this.complementaryTaskRepo.findByIdentifier(complementaryTaskDTO.identifier);

      if (complementaryTask === null) {
        return Result.fail<IComplementaryTaskDTO>("Complementary task not found");

      } else {

        // Update responsible team
        const teamUpdateResult = complementaryTask.updateResponsibleTeam(complementaryTaskDTO.responsibleTeam);
        if (teamUpdateResult.isFailure) {
          return Result.fail<IComplementaryTaskDTO>(teamUpdateResult.error);
        }

        // Update mode
        const mode = complementaryTaskDTO.mode === 'PARALLEL' ? ComplementaryTaskMode.PARALLEL : ComplementaryTaskMode.BLOCKING;
        complementaryTask.updateMode(mode);

        // Update status
        const status = complementaryTaskDTO.status === 'COMPLETED' ? ComplementaryTaskStatus.Completed : ComplementaryTaskStatus.Ongoing;
        complementaryTask.updateStatus(status);

        // Update categoryId
        const categoryId = new ComplementaryTaskCategoryId(complementaryTaskDTO.categoryId);
        complementaryTask.updateCategoryId(categoryId);

        await this.complementaryTaskRepo.save(complementaryTask);

        const complementaryTaskDTOResult = ComplementaryTaskMap.toDTO(complementaryTask) as IComplementaryTaskDTO;
        return Result.ok<IComplementaryTaskDTO>(complementaryTaskDTOResult)
      }

    } catch (e) {
      throw e;
    }
  }

  public async getComplementaryTasks(): Promise<Result<IComplementaryTaskDTO[]>> {

    try {

      const complementaryTasks = await this.complementaryTaskRepo.getAll();

      const complementaryTaskDTOs = complementaryTasks.map(task => ComplementaryTaskMap.toDTO(task));

      return Result.ok<IComplementaryTaskDTO[]>(complementaryTaskDTOs);

    } catch (e) {
      throw e;
    }
  }

  public async deleteComplementaryTask(identifier: string): Promise<Result<IComplementaryTaskDTO>> {

    try {
      const complementaryTask = await this.complementaryTaskRepo.findByIdentifier(identifier);

      if (complementaryTask === null) {
        return Result.fail<IComplementaryTaskDTO>("Complementary task not found");
      }

      const complementaryTaskDTO = ComplementaryTaskMap.toDTO(complementaryTask);

      await this.complementaryTaskRepo.delete(complementaryTask);

      return Result.ok<IComplementaryTaskDTO>(complementaryTaskDTO);

    } catch (e) {
      throw e;
    }
  }
}
