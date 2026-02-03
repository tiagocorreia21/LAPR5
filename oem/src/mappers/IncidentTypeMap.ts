import { Mapper } from "../core/infra/Mapper";
import { IncidentType } from "../domain/incidents/incidentType";
import { IIncidentTypePersistence } from "../dataschema/IIncidentTypePersistence";
import IIncidentTypeDTO from "../dto/IIncidentTypeDTO";
import { UniqueEntityID } from "../core/domain/UniqueEntityID";

export class IncidentTypeMap extends Mapper<IncidentType> {
  
  public static toDTO(incidentType: IncidentType): IIncidentTypeDTO {
    return {
      id: incidentType.id.toString(),
      code: incidentType.code.value,
      name: incidentType.name.value,
      description: incidentType.description.value,
      severity: incidentType.severity.value,
      parentTypeId: incidentType.parentTypeId?.id.toString()
    };
  }

  public static toDomain(raw: IIncidentTypePersistence): IncidentType | null {
    const incidentTypeOrError = IncidentType.create(
      {
        code: raw.code,
        name: raw.name,
        description: raw.description,
        severity: raw.severity,
        parentTypeId: raw.parentTypeId
      },
      new UniqueEntityID(raw.domainId)
    );

    return incidentTypeOrError.isSuccess ? incidentTypeOrError.getValue() : null;
  }

  public static toPersistence(incidentType: IncidentType): IIncidentTypePersistence {
    return {
      domainId: incidentType.id.toString(),
      code: incidentType.code.value,
      name: incidentType.name.value,
      description: incidentType.description.value,
      severity: incidentType.severity.value,
      parentTypeId: incidentType.parentTypeId?.id.toString()
    };
  }
}

