import { Incident } from '../../domain/incidents/incident';
import { IncidentId } from '../../domain/incidents/incidentId';

export default interface IIncidentRepo {
  save(incident: Incident): Promise<Incident>;
  findByDomainId(id: IncidentId | string): Promise<Incident | null>;
  findByIdentifier(identifier: string): Promise<Incident | null>;
  findAll(): Promise<Incident[]>;
  findActive(): Promise<Incident[]>;
  findResolved(): Promise<Incident[]>;
  findByIncidentType(incidentTypeId: string): Promise<Incident[]>;
  findBySeverity(severity: string): Promise<Incident[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<Incident[]>;
  findByVVE(vveIdentifier: string): Promise<Incident[]>;
  findAffectingOngoing(): Promise<Incident[]>;
  findAffectingUpcoming(): Promise<Incident[]>;
  exists(incident: Incident): Promise<boolean>;
  delete(identifier: string): Promise<boolean>;
  getNextIdentifier(): Promise<string>;
}

