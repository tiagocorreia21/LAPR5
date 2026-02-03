export interface IVesselVisitExecutionPersistence {
  _id: string;
  identifier: string;
  vvnId: string;
  vesselIdentifier: string;
  creatorUserId: string;
  operationPlanIdentifier?: string;
  actualArrival?: Date;
  actualBerth?: Date;
  actualUnberth?: Date;
  actualDeparture?: Date;
  status: string;
  totalTurnaroundTime?: number;
  berthOccupancyTime?: number;
  waitingTimeForBerthing?: number;
  arrivalDelay?: number;
  departureDelay?: number;
  operationDelays?: number;
  // Vessel information (for US 4.1.5 - Missing Operation Plans display)
  vesselName?: string;
  vesselType?: string;
  vesselIMO?: string;
  cargo?: string;
  agent?: string;
  assignedDock?: string;
  executedOperations?: any[];
  // Complementary tasks list - stored as array of IDs or embedded documents
  complementaryTasks?: any[];
  // US 4.1.8 - Berthing information and warnings
  actualDockId?: string;
  plannedDockId?: string; // Snapshot from Operation Plan at VVE creation
  warnings?: {
    id: string;
    type: string;
    message: string;
    timestamp: Date;
    createdBy: string;
  }[];
}

