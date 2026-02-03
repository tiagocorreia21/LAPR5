export interface IIncidentPersistence {
  domainId: string;
  identifier: string;
  incidentTypeId: string;
  startTime: Date;
  endTime?: Date;
  severity: string;
  description: string;
  responsibleUserId: string;
  status: string;
  affectedVVEs?: string[];
  affectsAllOngoing: boolean;
  affectsUpcoming: boolean;
  duration?: number;
}

