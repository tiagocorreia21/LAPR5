export interface IncidentDTO {
  id?: string;
  identifier: string;
  incidentTypeId: string;
  incidentTypeCode?: string;
  incidentTypeName?: string;
  startTime: string | Date;
  endTime?: string | Date;
  severity: 'Minor' | 'Major' | 'Critical';
  description: string;
  responsibleUserId: string;
  responsibleUserName?: string;
  status: 'ACTIVE' | 'RESOLVED';
  affectedVVEs?: string[];
  affectsAllOngoing?: boolean;
  affectsUpcoming?: boolean;
  duration?: number; // in minutes
  createdAt?: string;
  updatedAt?: string;
}

export interface IncidentEditDTO {
  identifier?: string;
  incidentTypeId?: string;
  startTime?: string | Date;
  endTime?: string | Date;
  severity?: 'Minor' | 'Major' | 'Critical';
  description?: string;
  responsibleUserId?: string;
  status?: 'ACTIVE' | 'RESOLVED';
  affectedVVEs?: string[];
  affectsAllOngoing?: boolean;
  affectsUpcoming?: boolean;
}

export type IncidentStatus = 'ACTIVE' | 'RESOLVED';
export type IncidentSeverity = 'Minor' | 'Major' | 'Critical';

