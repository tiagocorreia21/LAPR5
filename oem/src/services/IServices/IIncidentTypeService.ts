import { Result } from "../../core/logic/Result";
import IIncidentTypeDTO from "../../dto/IIncidentTypeDTO";

export default interface IIncidentTypeService {
  createIncidentType(incidentTypeDTO: IIncidentTypeDTO): Promise<Result<IIncidentTypeDTO>>;
  updateIncidentType(incidentTypeDTO: IIncidentTypeDTO): Promise<Result<IIncidentTypeDTO>>;
  getIncidentType(code: string): Promise<Result<IIncidentTypeDTO>>;
  getAllIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>>;
  getIncidentTypesByParent(parentTypeId: string): Promise<Result<IIncidentTypeDTO[]>>;
  getRootIncidentTypes(): Promise<Result<IIncidentTypeDTO[]>>;
  getIncidentTypeHierarchy(): Promise<Result<any>>;
  deleteIncidentType(code: string): Promise<Result<void>>;
  getNextCode(): Promise<Result<string>>;
}

