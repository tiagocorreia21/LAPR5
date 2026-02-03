import { Result } from '../../core/logic/Result';
import { IVvnWithoutPlanDTO, IRegeneratePlansRequestDTO, IRegeneratePlansResponseDTO, IVvnsByDateDTO } from '../../dto/IMissingOperationPlansDTO';

export default interface IMissingOperationPlansService {
  getVvnsWithoutPlans(date?: string): Promise<Result<IVvnWithoutPlanDTO[]>>;
  getVvnsWithoutPlansByDate(): Promise<Result<IVvnsByDateDTO[]>>;
  regeneratePlansForDate(request: IRegeneratePlansRequestDTO): Promise<Result<IRegeneratePlansResponseDTO>>;
  getAvailableAlgorithms(): Promise<Result<string[]>>;
}
