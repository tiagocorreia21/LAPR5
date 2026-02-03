import { Result } from '../../core/logic/Result';
import { IComplementaryTaskDTO } from '../../dto/IComplementaryTaskDTO';

export default interface IComplementaryTaskService {

  createComplementaryTask(complementaryTaskDTO: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>>;

  updateComplementaryTask(complementaryTaskDTO: IComplementaryTaskDTO): Promise<Result<IComplementaryTaskDTO>>;

  getComplementaryTasks(): Promise<Result<IComplementaryTaskDTO[]>>;

  getComplementaryTask(complementaryTaskId: string): Promise<Result<IComplementaryTaskDTO>>;

  deleteComplementaryTask(complementaryTaskId: string): Promise<Result<IComplementaryTaskDTO>>;
}
