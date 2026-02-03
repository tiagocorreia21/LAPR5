
import { IExecutedOperationDTO } from './IExecutedOperationDTO';
import { IWarningDTO } from './IWarningDTO';

export interface IVesselVisitExecutionDTO {
  identifier?: string; 
  vvnId: string;
  vesselIdentifier?: string;
  creatorUserId: string;
  operationPlanIdentifier?: string;
  actualArrival?: string;
  actualBerth?: string;
  actualUnberth?: string;
  actualDeparture?: string;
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
  // Complementary tasks list
  complementaryTasks?: any[]; // Array of ComplementaryTask DTOs
  // US 4.1.8 - Berthing information and warnings
  actualDockId?: string;
  plannedDockId?: string; // Snapshot from Operation Plan at VVE creation
  warnings?: IWarningDTO[];
}
