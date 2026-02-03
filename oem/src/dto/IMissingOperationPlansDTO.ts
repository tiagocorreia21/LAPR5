
/**
 * Priority levels for missing operation plans
 */
export type PriorityLevel = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

/**
 * VVN without Operation Plan DTO
 */
export interface IVvnWithoutPlanDTO {
  vvnId: string;
  vesselName: string;
  vesselType?: string;
  vesselIMO?: string;
  estimatedArrival: string;
  estimatedDeparture: string;
  assignedDock?: string;
  cargo?: string;
  submittedBy?: string;
  submittedDate: string;
  status: string;
  priority?: PriorityLevel;
  daysUntilArrival?: number;
}

/**
 * VVNs grouped by date with summary
 */
export interface IVvnsByDateDTO {
  date: string;
  dateFormatted: string;
  vvnsCount: number;
  priority: PriorityLevel;
  daysUntilDate: number;
  vvns: IVvnWithoutPlanDTO[];
}

/**
 * Plan Regeneration Metadata DTO
 */
export interface IPlanRegenerationMetadataDTO {
  date: string;
  algorithm: string;
  author: string;
  createdAt: string;
  vvnsCount: number;
}

/**
 * Regenerate Plans Request DTO
 */
export interface IRegeneratePlansRequestDTO {
  date: string;
  algorithm: string;
  author: string;
}

/**
 * Regenerate Plans Response DTO
 */
export interface IRegeneratePlansResponseDTO {
  success: boolean;
  message: string;
  metadata: IPlanRegenerationMetadataDTO;
  overwrittenPlans: number;
}
