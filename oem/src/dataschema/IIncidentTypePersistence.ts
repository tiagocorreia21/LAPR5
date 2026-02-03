export interface IIncidentTypePersistence {
  domainId: string;
  code: string;
  name: string;
  description: string;
  severity: string;
  parentTypeId?: string;
}

