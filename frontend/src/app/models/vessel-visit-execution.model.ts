export interface ExecutedOperationDTO {
  sequenceNumber: number;
  taskType: string;
  plannedStart: string;
  plannedEnd: string;
  actualStart?: string | null;
  actualEnd?: string | null;
  plannedResources: any;
  actualResources?: any;
  status: 'PENDING' | 'STARTED' | 'COMPLETED' | 'DELAYED' | 'CANCELLED';
  notes?: string | null;
  operatorId?: string;
  lastUpdatedAt?: string;
  isDelayed?: boolean;
  delayMinutes?: number;
  actualDurationMinutes?: number;
  plannedDurationMinutes?: number;
}

export interface OperationUpdateDTO {
  operationId: string;
  sequenceNumber: number;
  taskType: string;
  actualStart?: string;
  actualEnd?: string;
  actualResources?: any;
  status: 'PENDING' | 'STARTED' | 'COMPLETED' | 'DELAYED' | 'CANCELLED';
  notes?: string;
  operatorId: string;
}

export interface UpdateExecutedOperationsDTO {
  identifier: string;
  operatorId: string;
  operations: OperationUpdateDTO[];
}

export interface UpdateExecutedOperationsResponseDTO {
  success: boolean;
  message: string;
  vveIdentifier: string;
  updatedOperations?: ExecutedOperationDTO[];
}

export interface InitializeOperationsDTO {
  identifier: string;
  operationPlanIdentifier: string;
}

export interface VesselVisitExecutionDTO {
  identifier: string;
  vvnId: string;
  operationPlanIdentifier?: string;
  actualArrival?: string;
  actualBerth?: string;
  actualUnberth?: string;
  actualDeparture?: string;
  actualBerthTime?: string; // US 4.1.8
  actualDockId?: string; // US 4.1.8
  plannedDockId?: string; // US 4.1.8
  warnings?: string[]; // US 4.1.8
  status?: string;
  totalTurnaroundTime?: number;
  berthOccupancyTime?: number;
  waitingTimeForBerthing?: number;
  arrivalDelay?: number;
  departureDelay?: number;
  operationDelays?: number;
  executedOperations?: ExecutedOperationDTO[];
  complementaryTasks?: any[]; // List of complementary tasks
}

export interface VesselVisitExecutionEditDTO {
  vvnId?: string;
  operationPlanIdentifier?: string;
  actualArrival?: string;
  actualBerth?: string;
  actualUnberth?: string;
  actualDeparture?: string;
}

export interface CompleteVesselVisitExecutionDTO {
  actualUnberth: string;
  actualDeparture: string;
}

// US 4.1.8 - Update berthing information
export interface UpdateBerthingDTO {
  actualBerthTime: string;
  actualDockId: string;
}

export interface UpdateBerthingResponseDTO {
  success: boolean;
  message: string;
  vve: VesselVisitExecutionDTO;
  warnings?: string[];
  plannedDockId?: string;
}

