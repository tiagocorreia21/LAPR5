export interface IncidentTypeDTO {
  id?: string;
  code: string;
  name: string;
  description: string;
  severity: SeverityType;
  parentTypeId?: string;
  parentTypeName?: string;
}

export interface IncidentTypeEditDTO {
  code?: string;
  name?: string;
  description?: string;
  severity?: SeverityType;
  parentTypeId?: string;
}

export enum SeverityType {
  Minor = 'Minor',
  Major = 'Major',
  Critical = 'Critical'
}

