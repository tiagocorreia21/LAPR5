import { Result } from '../../core/logic/Result';
import { IVesselVisitExecutionDTO } from '../../dto/IVesselVisitExecutionDTO';
import { IUpdateExecutedOperationsRequestDTO, IUpdateExecutedOperationsResponseDTO } from '../../dto/IExecutedOperationDTO';
import { IBerthingUpdateDTO } from '../../dto/IBerthingUpdateDTO';

export interface IVesselVisitExecutionFilters {
  dateFrom?: string;
  dateTo?: string;
  vvnId?: string;
  status?: string;
}

export default interface IVesselVisitExecutionService {
  createVesselVisitExecution(dto: IVesselVisitExecutionDTO): Promise<Result<IVesselVisitExecutionDTO>>;
  updateVesselVisitExecution(dto: IVesselVisitExecutionDTO): Promise<Result<IVesselVisitExecutionDTO>>;
  getVesselVisitExecution(identifier: string): Promise<Result<IVesselVisitExecutionDTO>>;
  getVesselVisitExecutionByVvnId(vvnId: string): Promise<Result<IVesselVisitExecutionDTO>>;
  getAllVesselVisitExecutions(filters?: IVesselVisitExecutionFilters): Promise<Result<IVesselVisitExecutionDTO[]>>;
  deleteVesselVisitExecution(identifier: string): Promise<Result<void>>;
  completeVesselVisitExecution(identifier: string, actualUnberth: string, actualDeparture: string): Promise<Result<IVesselVisitExecutionDTO>>;
  initializeExecutedOperationsFromPlan(vveIdentifier: string, operationPlanId: string): Promise<Result<IVesselVisitExecutionDTO>>;
  updateExecutedOperations(request: IUpdateExecutedOperationsRequestDTO): Promise<Result<IUpdateExecutedOperationsResponseDTO>>;
  // US 4.1.8 - Update berthing information
  updateBerthing(identifier: string, berthingData: IBerthingUpdateDTO, userId: string): Promise<Result<IVesselVisitExecutionDTO>>;
}
