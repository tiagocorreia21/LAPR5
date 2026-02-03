import { Service, Inject } from 'typedi';
import config from '../../../config';
import IIncidentDTO from '../../dto/IIncidentDTO';
import { Incident } from '../../domain/incidents/incident';
import IIncidentRepo from '../IRepos/IIncidentRepo';
import IIncidentTypeRepo from '../IRepos/IIncidentTypeRepo';
import IVesselVisitExecutionRepo from '../IRepos/IVesselVisitExecutionRepo';
import IIncidentService from '../IServices/IIncidentService';
import { Result } from '../../core/logic/Result';
import { IncidentMap } from '../../mappers/IncidentMap';
import { ExecutionStatus } from '../../domain/vessel-visit-execution/executionStatus';

@Service()
export default class IncidentService implements IIncidentService {
  constructor(
    @Inject(config.repos.incident.name) private incidentRepo: IIncidentRepo,
    @Inject(config.repos.incidentType.name) private incidentTypeRepo: IIncidentTypeRepo,
    @Inject(config.repos.vesselVisitExecution.name) private vveRepo: IVesselVisitExecutionRepo
  ) {}

  public async getIncident(identifier: string): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      const incidentDTO = IncidentMap.toDTO(incident);

      // Enrich with incident type information
      const incidentType = await this.incidentTypeRepo.findByDomainId(incidentDTO.incidentTypeId);
      if (incidentType) {
        incidentDTO.incidentTypeCode = incidentType.code.value;
        incidentDTO.incidentTypeName = incidentType.name.value;
      }

      return Result.ok<IIncidentDTO>(incidentDTO);
    } catch (e) {
      throw e;
    }
  }

  public async createIncident(incidentDTO: IIncidentDTO): Promise<Result<IIncidentDTO>> {
    try {
      // Auto-generate identifier if not provided
      if (!incidentDTO.identifier || incidentDTO.identifier.trim() === '') {
        incidentDTO.identifier = await this.incidentRepo.getNextIdentifier();
      }

      // Check if identifier already exists
      const existingIncident = await this.incidentRepo.findByIdentifier(incidentDTO.identifier);
      if (existingIncident !== null) {
        return Result.fail<IIncidentDTO>('Incident identifier already exists');
      }

      // Validate incident type exists
      const incidentType = await this.incidentTypeRepo.findByDomainId(incidentDTO.incidentTypeId);
      if (incidentType === null) {
        return Result.fail<IIncidentDTO>('Incident type not found');
      }

      // Auto-populate affectedVVEs if affectsAllOngoing is true
      if (incidentDTO.affectsAllOngoing) {
        const ongoingVVEs = await this.getOngoingVVEIdentifiers();
        // Merge with any manually added VVEs (keep unique)
        const existingVVEs = incidentDTO.affectedVVEs || [];
        incidentDTO.affectedVVEs = [...new Set([...ongoingVVEs, ...existingVVEs])];
      }

      const incidentOrError = await Incident.create(incidentDTO);

      if (incidentOrError.isFailure) {
        return Result.fail<IIncidentDTO>(incidentOrError.errorValue());
      }

      const incidentResult = incidentOrError.getValue();

      const savedIncident = await this.incidentRepo.save(incidentResult);

      const resultDTO = IncidentMap.toDTO(savedIncident);
      
      // Enrich with incident type information
      resultDTO.incidentTypeCode = incidentType.code.value;
      resultDTO.incidentTypeName = incidentType.name.value;

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async updateIncident(incidentDTO: IIncidentDTO): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(incidentDTO.identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      // Validate incident type exists if changed
      const incidentType = await this.incidentTypeRepo.findByDomainId(incidentDTO.incidentTypeId);
      if (incidentType === null) {
        return Result.fail<IIncidentDTO>('Incident type not found');
      }

      // Auto-populate affectedVVEs if affectsAllOngoing is true
      let affectedVVEs = incident.affectedVVEs;
      if (incidentDTO.affectsAllOngoing) {
        const ongoingVVEs = await this.getOngoingVVEIdentifiers();
        // Merge with existing VVEs (keep unique)
        affectedVVEs = [...new Set([...ongoingVVEs, ...affectedVVEs])];
      }

      const descriptionResult = incident.updateDescription(incidentDTO.description);
      if (descriptionResult.isFailure) {
        return Result.fail<IIncidentDTO>(descriptionResult.error);
      }

      const severityResult = incident.updateSeverity(incidentDTO.severity);
      if (severityResult.isFailure) {
        return Result.fail<IIncidentDTO>(severityResult.error);
      }

      // Update affects flags
      incident.setAffectsAllOngoing(incidentDTO.affectsAllOngoing || false);
      incident.setAffectsUpcoming(incidentDTO.affectsUpcoming || false);
      
      // Update affected VVEs with auto-populated ones if applicable
      incident.setAffectedVVEs(affectedVVEs);

      await this.incidentRepo.save(incident);

      const resultDTO = IncidentMap.toDTO(incident);
      
      // Enrich with incident type information
      resultDTO.incidentTypeCode = incidentType.code.value;
      resultDTO.incidentTypeName = incidentType.name.value;

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async getAllIncidents(): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findAll();

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getActiveIncidents(): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findActive();

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getResolvedIncidents(): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findResolved();

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsByType(incidentTypeId: string): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findByIncidentType(incidentTypeId);

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsBySeverity(severity: string): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findBySeverity(severity);

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsByDateRange(startDate: string, endDate: string): Promise<Result<IIncidentDTO[]>> {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        return Result.fail<IIncidentDTO[]>('Invalid date format');
      }

      if (start > end) {
        return Result.fail<IIncidentDTO[]>('Start date must be before end date');
      }

      const incidents = await this.incidentRepo.findByDateRange(start, end);

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsByVVE(vveIdentifier: string): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findByVVE(vveIdentifier);

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsAffectingOngoing(): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findAffectingOngoing();

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async getIncidentsAffectingUpcoming(): Promise<Result<IIncidentDTO[]>> {
    try {
      const incidents = await this.incidentRepo.findAffectingUpcoming();

      const incidentDTOs = await this.enrichIncidentsWithTypeInfo(incidents);

      return Result.ok<IIncidentDTO[]>(incidentDTOs);
    } catch (e) {
      throw e;
    }
  }

  public async resolveIncident(identifier: string, endTime: string): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      if (incident.isResolved) {
        return Result.fail<IIncidentDTO>('Incident is already resolved');
      }

      const endDate = new Date(endTime);
      if (isNaN(endDate.getTime())) {
        return Result.fail<IIncidentDTO>('Invalid end time format');
      }

      const resolveResult = incident.resolve(endDate);
      if (resolveResult.isFailure) {
        return Result.fail<IIncidentDTO>(resolveResult.error);
      }

      await this.incidentRepo.save(incident);

      const resultDTO = IncidentMap.toDTO(incident);

      // Enrich with incident type information
      const incidentType = await this.incidentTypeRepo.findByDomainId(resultDTO.incidentTypeId);
      if (incidentType) {
        resultDTO.incidentTypeCode = incidentType.code.value;
        resultDTO.incidentTypeName = incidentType.name.value;
      }

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async reopenIncident(identifier: string): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      const reopenResult = incident.reopen();
      if (reopenResult.isFailure) {
        return Result.fail<IIncidentDTO>(reopenResult.error);
      }

      await this.incidentRepo.save(incident);

      const resultDTO = IncidentMap.toDTO(incident);

      // Enrich with incident type information
      const incidentType = await this.incidentTypeRepo.findByDomainId(resultDTO.incidentTypeId);
      if (incidentType) {
        resultDTO.incidentTypeCode = incidentType.code.value;
        resultDTO.incidentTypeName = incidentType.name.value;
      }

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async addAffectedVVE(identifier: string, vveIdentifier: string): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      const addResult = incident.addAffectedVVE(vveIdentifier);
      if (addResult.isFailure) {
        return Result.fail<IIncidentDTO>(addResult.error);
      }

      await this.incidentRepo.save(incident);

      const resultDTO = IncidentMap.toDTO(incident);

      // Enrich with incident type information
      const incidentType = await this.incidentTypeRepo.findByDomainId(resultDTO.incidentTypeId);
      if (incidentType) {
        resultDTO.incidentTypeCode = incidentType.code.value;
        resultDTO.incidentTypeName = incidentType.name.value;
      }

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async removeAffectedVVE(identifier: string, vveIdentifier: string): Promise<Result<IIncidentDTO>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<IIncidentDTO>('Incident not found');
      }

      const removeResult = incident.removeAffectedVVE(vveIdentifier);
      if (removeResult.isFailure) {
        return Result.fail<IIncidentDTO>(removeResult.error);
      }

      await this.incidentRepo.save(incident);

      const resultDTO = IncidentMap.toDTO(incident);

      // Enrich with incident type information
      const incidentType = await this.incidentTypeRepo.findByDomainId(resultDTO.incidentTypeId);
      if (incidentType) {
        resultDTO.incidentTypeCode = incidentType.code.value;
        resultDTO.incidentTypeName = incidentType.name.value;
      }

      return Result.ok<IIncidentDTO>(resultDTO);
    } catch (e) {
      throw e;
    }
  }

  public async deleteIncident(identifier: string): Promise<Result<void>> {
    try {
      const incident = await this.incidentRepo.findByIdentifier(identifier);

      if (incident === null) {
        return Result.fail<void>('Incident not found');
      }

      const deleted = await this.incidentRepo.delete(identifier);

      if (!deleted) {
        return Result.fail<void>('Failed to delete incident');
      }

      return Result.ok<void>();
    } catch (e) {
      throw e;
    }
  }

  private async enrichIncidentsWithTypeInfo(incidents: Incident[]): Promise<IIncidentDTO[]> {
    const incidentDTOs = incidents.map(i => IncidentMap.toDTO(i));

    for (const dto of incidentDTOs) {
      const incidentType = await this.incidentTypeRepo.findByDomainId(dto.incidentTypeId);
      if (incidentType) {
        dto.incidentTypeCode = incidentType.code.value;
        dto.incidentTypeName = incidentType.name.value;
      }
    }

    return incidentDTOs;
  }

  /**
   * Helper method to get identifiers of all currently ongoing VVEs
   * @returns Array of VVE identifiers with IN_PROGRESS status
   */
  private async getOngoingVVEIdentifiers(): Promise<string[]> {
    try {
      const allVVEs = await this.vveRepo.findAll();
      
      // Filter VVEs with IN_PROGRESS status and extract identifiers as strings
      const ongoingIdentifiers = allVVEs
        .filter(vve => vve.status === ExecutionStatus.IN_PROGRESS)
        .map(vve => vve.identifier.value); // Extract string value from Identifier value object

      return ongoingIdentifiers;
    } catch (e) {
      console.error('Error fetching ongoing VVEs:', e);
      return []; // Return empty array on error to not break incident creation/update
    }
  }

  /**
   * Get the next available incident identifier in format INC-YYYY-NNN
   * @returns Next identifier to use
   */
  public async getNextIdentifier(): Promise<Result<string>> {
    try {
      const nextIdentifier = await this.incidentRepo.getNextIdentifier();
      return Result.ok<string>(nextIdentifier);
    } catch (e) {
      console.error('Error generating next incident identifier:', e);
      return Result.fail<string>('Failed to generate identifier');
    }
  }
}
