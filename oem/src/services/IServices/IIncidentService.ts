import { Result } from '../../core/logic/Result';
import IIncidentDTO from '../../dto/IIncidentDTO';

export default interface IIncidentService {
  createIncident(incidentDTO: IIncidentDTO): Promise<Result<IIncidentDTO>>;
  updateIncident(incidentDTO: IIncidentDTO): Promise<Result<IIncidentDTO>>;
  getIncident(identifier: string): Promise<Result<IIncidentDTO>>;
  getAllIncidents(): Promise<Result<IIncidentDTO[]>>;
  getActiveIncidents(): Promise<Result<IIncidentDTO[]>>;
  getResolvedIncidents(): Promise<Result<IIncidentDTO[]>>;
  getIncidentsByType(incidentTypeId: string): Promise<Result<IIncidentDTO[]>>;
  getIncidentsBySeverity(severity: string): Promise<Result<IIncidentDTO[]>>;
  getIncidentsByDateRange(startDate: string, endDate: string): Promise<Result<IIncidentDTO[]>>;
  getIncidentsByVVE(vveIdentifier: string): Promise<Result<IIncidentDTO[]>>;
  getIncidentsAffectingOngoing(): Promise<Result<IIncidentDTO[]>>;
  getIncidentsAffectingUpcoming(): Promise<Result<IIncidentDTO[]>>;
  resolveIncident(identifier: string, endTime: string): Promise<Result<IIncidentDTO>>;
  reopenIncident(identifier: string): Promise<Result<IIncidentDTO>>;
  addAffectedVVE(identifier: string, vveIdentifier: string): Promise<Result<IIncidentDTO>>;
  removeAffectedVVE(identifier: string, vveIdentifier: string): Promise<Result<IIncidentDTO>>;
  deleteIncident(identifier: string): Promise<Result<void>>;
  getNextIdentifier(): Promise<Result<string>>;
}

