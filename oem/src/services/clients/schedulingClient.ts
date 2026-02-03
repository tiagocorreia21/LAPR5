import axios from 'axios';
import config from '../../../config';
import { Result } from '../../core/logic/Result';
import { ISchedulingResult } from '../../domain/OperationPlan/operationPlanFactory';

/**
 * Backend VVN format for scheduler
 */
export interface IBackendVVN {
  vvnId: string;
  vesselId: string;
  vesselName: string;
  vesselType: string;
  vesselIMO: string;
  estimatedArrival: string; // ISO datetime
  estimatedDeparture?: string; // ISO datetime
  assignedDock?: string;
  status?: string;
  cargo?: {
    volume?: number;
  };
}

/**
 * Client for calling the Prolog Scheduler API
 */
export default class SchedulingClient {
  private readonly schedulerUrl: string;

  constructor() {
    this.schedulerUrl = config.schedulerUrl;
  }

  /**
   * Call the scheduler to generate operation plans
   * 
   * @param targetDay - The target day (ISO date string YYYY-MM-DD)
   * @param algorithm - Scheduling algorithm (OPTIMAL, HEURISTIC, GENETIC, AUTO)
   * @param vvns - Array of approved VVNs to schedule
   * @param bearerToken - Optional auth token for scheduler
   * @returns Result with ISchedulingResult containing schedules for all VVNs
   */
  public async runSchedule(
    targetDay: string,
    algorithm: string,
    vvns: IBackendVVN[],
    bearerToken?: string
  ): Promise<Result<ISchedulingResult>> {
    try {
      console.log(`[SchedulingClient] Calling scheduler for ${targetDay} with algorithm ${algorithm}`);
      console.log(`[SchedulingClient] VVNs to schedule: ${vvns.length}`);

      const payload = {
        targetDay,
        algorithm,
        vvns
      };

      const headers: any = {
        'Content-Type': 'application/json'
      };

      if (bearerToken) {
        headers['Authorization'] = `Bearer ${bearerToken}`;
      }

      const url = `${this.schedulerUrl}/api/schedule`;
      
      const response = await axios.post(url, payload, {
        headers,
        timeout: 120000 // 120 seconds timeout for Prolog processing
      });

      console.log(`[SchedulingClient] Scheduler responded with ${response.data.schedules?.length || 0} schedules`);
      
      // Validate response structure
      if (!response.data || !response.data.schedules) {
        return Result.fail<ISchedulingResult>('Invalid scheduler response: missing schedules');
      }

      const schedulingResult: ISchedulingResult = {
        success: response.data.success ?? true,
        targetDay: response.data.targetDay || targetDay,
        algorithm: algorithm,
        algorithmUsed: response.data.algorithmUsed || algorithm.toLowerCase(),
        schedules: response.data.schedules
      };

      return Result.ok<ISchedulingResult>(schedulingResult);

    } catch (error) {
      console.error('[SchedulingClient] Error calling scheduler:', error);
      
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED' || error.code === 'ETIMEDOUT') {
          console.warn('[SchedulingClient] Scheduler not available, using fallback mock scheduler');
          return this.useFallbackScheduler(targetDay, algorithm, vvns);
        }
        if (error.code === 'ECONNABORTED') {
          return Result.fail<ISchedulingResult>(
            'Scheduler request timed out. The scheduling problem may be too complex or the scheduler is overloaded.'
          );
        }
        if (error.response) {
          return Result.fail<ISchedulingResult>(
            `Scheduler error: ${error.response.status} - ${JSON.stringify(error.response.data)}`
          );
        }
      }

      return Result.fail<ISchedulingResult>(
        `Failed to call scheduler: ${error.message || error}`
      );
    }
  }

  /**
   * Fallback scheduler when Prolog scheduler is not available
   * Generates simplified schedules using FIFO (First In, First Out) algorithm
   */
  private useFallbackScheduler(
    targetDay: string,
    algorithm: string,
    vvns: IBackendVVN[]
  ): Result<ISchedulingResult> {
    console.log('[SchedulingClient] Using fallback mock scheduler');
    
    const schedules = vvns.map((vvn, index) => {
      // Simple FIFO scheduling: allocate 8 hours per vessel, starting at 8 AM
      const startHour = 8 + (index * 8);
      const endHour = startHour + 8;
      
      // Parse target day and create proper ISO timestamps
      const targetDate = new Date(targetDay);
      const startDate = new Date(targetDate);
      startDate.setUTCHours(startHour, 0, 0, 0);
      const endDate = new Date(targetDate);
      endDate.setUTCHours(endHour, 0, 0, 0);
      
      const startTime = startDate.toISOString();
      const endTime = endDate.toISOString();
      
      return {
        vvnId: vvn.vvnId,
        vesselName: vvn.vesselName,
        dockId: vvn.assignedDock || 'DOCK-A',
        plannedStart: startTime,
        plannedEnd: endTime,
        operations: [
          {
            sequenceNumber: 1,
            taskType: 'LOADING',
            plannedStart: startTime,
            plannedEnd: endTime,
            assignedCranes: ['CRANE-1', 'CRANE-2'],
            assignedTrucks: [],
            assignedStaff: [],
            notes: 'Auto-generated by fallback scheduler'
          }
        ],
        totalOperations: 1
      };
    });

    const schedulingResult: ISchedulingResult = {
      success: true,
      targetDay: targetDay,
      algorithm: 'FALLBACK_FIFO',
      algorithmUsed: 'fallback_fifo',
      schedules: schedules
    };

    console.log(`[SchedulingClient] Fallback scheduler generated ${schedules.length} schedules`);
    return Result.ok<ISchedulingResult>(schedulingResult);
  }
}

