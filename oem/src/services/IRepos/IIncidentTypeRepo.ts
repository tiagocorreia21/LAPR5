import { Repo } from "../../core/infra/Repo";
import { IncidentType } from "../../domain/incidents/incidentType";
import { IncidentTypeId } from "../../domain/incidents/incidentTypeId";

export default interface IIncidentTypeRepo extends Repo<IncidentType> {
  save(incidentType: IncidentType): Promise<IncidentType>;
  findByDomainId(id: IncidentTypeId | string): Promise<IncidentType | null>;
  findByCode(code: string): Promise<IncidentType | null>;
  findAll(): Promise<IncidentType[]>;
  findByParentTypeId(parentTypeId: string): Promise<IncidentType[]>;
  findRootTypes(): Promise<IncidentType[]>; // Types without parent
  exists(incidentType: IncidentType): Promise<boolean>;
  delete(code: string): Promise<boolean>;
  getNextCode(): Promise<string>;
}

