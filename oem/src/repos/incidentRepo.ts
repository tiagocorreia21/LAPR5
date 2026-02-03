import { Service } from 'typedi';
import IIncidentRepo from '../services/IRepos/IIncidentRepo';
import { Incident } from '../domain/incidents/incident';
import { IncidentId } from '../domain/incidents/incidentId';
import { IncidentMap } from '../mappers/IncidentMap';
import { IIncidentPersistence } from '../dataschema/IIncidentPersistence';
import incidentSchema from '../persistence/schemas/incidentSchema';

@Service()
export default class IncidentRepo implements IIncidentRepo {
  
  constructor() {}

  private createBaseQuery() {
    return incidentSchema;
  }

  public async exists(incident: Incident): Promise<boolean> {
    const idX = incident.id instanceof IncidentId 
      ? incident.id.toString() 
      : incident.id;

    const query = { domainId: idX };
    const incidentDocument = await this.createBaseQuery().findOne(query as any);

    return !!incidentDocument === true;
  }

  public async save(incident: Incident): Promise<Incident> {
    const query = { domainId: incident.id.toString() };

    const incidentDocument = await this.createBaseQuery().findOne(query);

    try {
      if (incidentDocument === null) {
        const rawIncident: any = IncidentMap.toPersistence(incident);

        const incidentCreated = await this.createBaseQuery().create(rawIncident);

        return IncidentMap.toDomain(incidentCreated);
      } else {
        incidentDocument.identifier = incident.identifier.value;
        incidentDocument.incidentTypeId = incident.incidentTypeId.id.toString();
        incidentDocument.startTime = incident.startTime;
        incidentDocument.endTime = incident.endTime;
        incidentDocument.severity = incident.severity.value;
        incidentDocument.description = incident.description.value;
        incidentDocument.responsibleUserId = incident.responsibleUserId;
        incidentDocument.status = incident.status.value;
        incidentDocument.affectedVVEs = incident.affectedVVEs || [];
        incidentDocument.affectsAllOngoing = incident.affectsAllOngoing;
        incidentDocument.affectsUpcoming = incident.affectsUpcoming;
        incidentDocument.duration = incident.duration;
        
        await incidentDocument.save();

        return incident;
      }
    } catch (err) {
      throw err;
    }
  }

  public async findByDomainId(id: IncidentId | string): Promise<Incident | null> {
    const query = { domainId: id.toString() };
    const incidentRecord = await this.createBaseQuery().findOne(query as any);

    if (incidentRecord != null) {
      return IncidentMap.toDomain(incidentRecord);
    }
    return null;
  }

  public async findByIdentifier(identifier: string): Promise<Incident | null> {
    const query = { identifier: identifier };
    const incidentRecord = await this.createBaseQuery().findOne(query as any);

    if (incidentRecord != null) {
      return IncidentMap.toDomain(incidentRecord);
    }
    return null;
  }

  public async findAll(): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({}).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findActive(): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({ status: 'ACTIVE' }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findResolved(): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({ status: 'RESOLVED' }).sort({ endTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findByIncidentType(incidentTypeId: string): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({ incidentTypeId }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findBySeverity(severity: string): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({ severity }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findByDateRange(startDate: Date, endDate: Date): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({
      startTime: { $gte: startDate, $lte: endDate }
    }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findByVVE(vveIdentifier: string): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({
      affectedVVEs: vveIdentifier
    }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findAffectingOngoing(): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({
      affectsAllOngoing: true,
      status: 'ACTIVE'
    }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async findAffectingUpcoming(): Promise<Incident[]> {
    const incidentRecords = await this.createBaseQuery().find({
      affectsUpcoming: true,
      status: 'ACTIVE'
    }).sort({ startTime: -1 });
    
    return incidentRecords
      .map(record => IncidentMap.toDomain(record))
      .filter(incident => incident !== null) as Incident[];
  }

  public async delete(identifier: string): Promise<boolean> {
    const query = { identifier: identifier };
    const result = await this.createBaseQuery().deleteOne(query);
    
    return result.deletedCount > 0;
  }

  public async getNextIdentifier(): Promise<string> {
    const currentYear = new Date().getFullYear();
    const prefix = `INC-${currentYear}-`;
    
    // Find all incidents for current year
    const incidents = await this.createBaseQuery()
      .find({ identifier: { $regex: `^${prefix}` } })
      .sort({ identifier: -1 })
      .limit(1);
    
    if (incidents.length === 0) {
      // First incident of the year
      return `${prefix}001`;
    }
    
    // Extract the number from the last identifier
    const lastIdentifier = incidents[0].identifier;
    const numberPart = lastIdentifier.split('-')[2];
    const nextNumber = parseInt(numberPart, 10) + 1;
    
    // Pad with zeros to maintain 3-digit format
    return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
  }
}

