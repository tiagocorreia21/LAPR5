/**
 * Scheduling algorithm options.
 * Corresponds to Domain.DTO.Scheduling.SchedulingAlgorithm
 */
export enum SchedulingAlgorithm {
  Optimal = 'Optimal',
  Heuristic = 'Heuristic',
  Genetic = 'Genetic',
  Auto = 'Auto'
}


export interface VesselScheduleDto {
  vesselName: string;
  plannedStart: string;
  plannedEnd: string;
  delayMinutes: number;
  [key: string]: any;
}

export interface ScheduleSummaryDto {
  vesselCount: number;
  totalDelayMinutes: number;
  computationTimeMs: number;
  [key: string]: any;
}

export interface ScheduleScenarioDto {
  craneCount: number;
  totalDelayMinutes: number;
  [key: string]: any;
}

/**
 * Request to run the scheduling algorithm.
 * Corresponds to Domain.DTO.Scheduling.RunScheduleRequestDto
 */
export interface RunScheduleRequestDto {
  targetDate: string; // 'YYYY-MM-DD' (DateOnly serializes to string)
  algorithm: SchedulingAlgorithm;
  maxIterations?: number;
  timeLimitSeconds?: number;
  multiCraneMode: boolean;
  maxCranes?: number;
}

/**
 * Response from the scheduling playground.
 * Corresponds to Domain.DTO.Scheduling.RunScheduleResponseDto
 */
export interface RunScheduleResponseDto {
  mode: string;
  algorithm: string;
  items: VesselScheduleDto[];
  summary: ScheduleSummaryDto;
  scenarios?: ScheduleScenarioDto[];
}
