export interface IVesselVisitNotificationDTO {
  id?: string; // VVN ID
  vesselName?: string;
  vesselImo?: string; // IMO number
  vesselRecordId?: string; // UUID of vessel record
  assignedDockId?: string;
  assignedDockName?: string;
  entryDate: Date;
  exitDate?: Date;
  status?: string;
  volume?: number;
  cargoManifest?: {
    manifestType: string;
    getTotalContainers: () => number;
  };
}

export interface IVVNQueryParams {
  status?: string;
  startDate?: string;
  endDate?: string;
  targetDay?: string; // vou buscar VVNs de um dia específico (OperationPlanService)
  vesselImo?: string; // Filter by vessel IMO
  vesselRecordId?: string; // Filter by vessel record UUID
}

