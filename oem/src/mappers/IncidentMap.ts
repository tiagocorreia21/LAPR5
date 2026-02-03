import { Mapper } from '../core/infra/Mapper';
import { Incident } from '../domain/incidents/incident';
import { UniqueEntityID } from '../core/domain/UniqueEntityID';
import IIncidentDTO from '../dto/IIncidentDTO';
import { IIncidentPersistence } from '../dataschema/IIncidentPersistence';

export class IncidentMap implements Mapper<Incident> {
  
  public static toDTO(incident: Incident): IIncidentDTO {
    return {
      id: incident.id.toString(),
      identifier: incident.identifier.value,
      incidentTypeId: incident.incidentTypeId.id.toString(),
      startTime: incident.startTime.toISOString(),
      endTime: incident.endTime?.toISOString(),
      severity: incident.severity.value,
      description: incident.description.value,
      responsibleUserId: incident.responsibleUserId,
      status: incident.status.value,
      affectedVVEs: incident.affectedVVEs,
      affectsAllOngoing: incident.affectsAllOngoing,
      affectsUpcoming: incident.affectsUpcoming,
      duration: incident.duration,
    };
  }

  public static toDomain(raw: any): Incident {
    const incidentOrError = Incident.create(
      {
        identifier: raw.identifier,
        incidentTypeId: raw.incidentTypeId,
        startTime: raw.startTime,
        endTime: raw.endTime,
        severity: raw.severity,
        description: raw.description,
        responsibleUserId: raw.responsibleUserId,
        status: raw.status,
        affectedVVEs: raw.affectedVVEs,
        affectsAllOngoing: raw.affectsAllOngoing,
        affectsUpcoming: raw.affectsUpcoming,
      },
      new UniqueEntityID(raw.domainId)
    );

    if (incidentOrError.isFailure) {
      console.error('Error creating incident domain object:', incidentOrError.error);
      throw new Error(String(incidentOrError.error));
    }

    return incidentOrError.getValue();
  }

  public static toPersistence(incident: Incident): IIncidentPersistence {
    return {
      domainId: incident.id.toString(),
      identifier: incident.identifier.value,
      incidentTypeId: incident.incidentTypeId.id.toString(),
      startTime: incident.startTime,
      endTime: incident.endTime,
      severity: incident.severity.value,
      description: incident.description.value,
      responsibleUserId: incident.responsibleUserId,
      status: incident.status.value,
      affectedVVEs: incident.affectedVVEs || [],
      affectsAllOngoing: incident.affectsAllOngoing,
      affectsUpcoming: incident.affectsUpcoming,
      duration: incident.duration,
    };
  }
}

