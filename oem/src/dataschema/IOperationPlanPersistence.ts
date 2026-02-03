export interface IOperationPlanPersistence {
  _id: string;
  vvnId: string;
  targetDay: Date;
  dockId: string;
  status: string;
  createdAt: Date;
  createdBy: string;
  algorithmUsed: string;
  plannedStart: Date;
  plannedEnd: Date;
  totalOperations: number;
  operations: IPlannedOperationPersistence[];
}

export interface IPlannedOperationPersistence {
  sequenceNumber: number;
  taskType: string;
  plannedStart: Date;
  plannedEnd: Date;
  assignedResources: {
    craneIds?: string[];
    truckIds?: string[];
    staffIds?: string[];
    storageAreaId?: string;
  };
  notes?: string;
}
