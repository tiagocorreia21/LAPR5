import { Service, Inject } from 'typedi';
import IIncidentTypeRepo from '../services/IRepos/IIncidentTypeRepo';
import { IncidentType } from '../domain/incidents/incidentType';
import { IncidentTypeId } from '../domain/incidents/incidentTypeId';
import { IncidentTypeMap } from '../mappers/IncidentTypeMap';
import { IIncidentTypePersistence } from '../dataschema/IIncidentTypePersistence';
import incidentTypeSchema from '../persistence/schemas/incidentTypeSchema';

@Service()
export default class IncidentTypeRepo implements IIncidentTypeRepo {
  
  constructor() {}

  private createBaseQuery() {
    return incidentTypeSchema;
  }

  public async exists(incidentType: IncidentType): Promise<boolean> {
    const idX = incidentType.id instanceof IncidentTypeId 
      ? incidentType.id.toString() 
      : incidentType.id;

    const query = { domainId: idX };
    const incidentTypeDocument = await this.createBaseQuery().findOne(query as any);

    return !!incidentTypeDocument === true;
  }

  public async save(incidentType: IncidentType): Promise<IncidentType> {
    const query = { domainId: incidentType.id.toString() };

    const incidentTypeDocument = await this.createBaseQuery().findOne(query);

    try {
      if (incidentTypeDocument === null) {
        const rawIncidentType: any = IncidentTypeMap.toPersistence(incidentType);

        const incidentTypeCreated = await this.createBaseQuery().create(rawIncidentType);

        return IncidentTypeMap.toDomain(incidentTypeCreated);
      } else {
        incidentTypeDocument.code = incidentType.code.value;
        incidentTypeDocument.name = incidentType.name.value;
        incidentTypeDocument.description = incidentType.description.value;
        incidentTypeDocument.severity = incidentType.severity.value;
        incidentTypeDocument.parentTypeId = incidentType.parentTypeId?.id.toString();
        await incidentTypeDocument.save();

        return incidentType;
      }
    } catch (err) {
      throw err;
    }
  }

  public async findByDomainId(id: IncidentTypeId | string): Promise<IncidentType | null> {
    const query = { domainId: id.toString() };
    const incidentTypeRecord = await this.createBaseQuery().findOne(query as any);

    if (incidentTypeRecord != null) {
      return IncidentTypeMap.toDomain(incidentTypeRecord);
    }
    return null;
  }

  public async findByCode(code: string): Promise<IncidentType | null> {
    const query = { code: code };
    const incidentTypeRecord = await this.createBaseQuery().findOne(query as any);

    if (incidentTypeRecord != null) {
      return IncidentTypeMap.toDomain(incidentTypeRecord);
    }
    return null;
  }

  public async findAll(): Promise<IncidentType[]> {
    const incidentTypeRecords = await this.createBaseQuery().find({});
    
    return incidentTypeRecords
      .map(record => IncidentTypeMap.toDomain(record))
      .filter(incidentType => incidentType !== null) as IncidentType[];
  }

  public async findByParentTypeId(parentTypeId: string): Promise<IncidentType[]> {
    const query = { parentTypeId: parentTypeId };
    const incidentTypeRecords = await this.createBaseQuery().find(query);

    return incidentTypeRecords
      .map(record => IncidentTypeMap.toDomain(record))
      .filter(incidentType => incidentType !== null) as IncidentType[];
  }

  public async findRootTypes(): Promise<IncidentType[]> {
    const query = { $or: [{ parentTypeId: null }, { parentTypeId: { $exists: false } }] };
    const incidentTypeRecords = await this.createBaseQuery().find(query);

    return incidentTypeRecords
      .map(record => IncidentTypeMap.toDomain(record))
      .filter(incidentType => incidentType !== null) as IncidentType[];
  }

  public async delete(code: string): Promise<boolean> {
    const query = { code: code };
    const result = await this.createBaseQuery().deleteOne(query);
    return result.deletedCount > 0;
  }

  public async getNextCode(): Promise<string> {
    const prefix = 'T-INC';
    
    // Find all incident types with T-INC prefix
    const types = await this.createBaseQuery()
      .find({ code: { $regex: `^${prefix}` } })
      .sort({ code: -1 })
      .limit(1);
    
    if (types.length === 0) {
      // First incident type
      return `${prefix}001`;
    }
    
    // Extract the number from the last code
    const lastCode = types[0].code;
    const numberPart = lastCode.replace(prefix, '');
    const nextNumber = parseInt(numberPart, 10) + 1;
    
    // Pad with zeros to maintain 3-digit format
    return `${prefix}${nextNumber.toString().padStart(3, '0')}`;
  }
}

