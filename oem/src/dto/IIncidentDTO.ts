export default interface IIncidentDTO {
  id?: string;
  identifier: string;
  incidentTypeId: string;
  incidentTypeCode?: string; // For display purposes
  incidentTypeName?: string; // For display purposes
  startTime: string | Date;
  endTime?: string | Date;
  severity: string; // 'Minor', 'Major', or 'Critical'
  description: string;
  responsibleUserId: string;
  responsibleUserName?: string; // For display purposes
  status: string; // 'ACTIVE' or 'RESOLVED'
  affectedVVEs?: string[]; // Array of VVE identifiers
  affectsAllOngoing?: boolean;
  affectsUpcoming?: boolean;
  duration?: number; // Computed in minutes when resolved
  createdAt?: string;
  updatedAt?: string;
}

