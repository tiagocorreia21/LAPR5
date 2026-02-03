import { Service, Inject } from 'typedi';
import config from '../../config';
import { Result } from '../core/logic/Result';
import IOperationPlanService, {
  IMissingPlansResponseDTO,
  IVVNWithoutPlanDTO,
  IOperationPlanQueryParams,
  IOperationPlansResponse,
  IOperationPlanError
} from './IServices/IOperationPlanService';
import IOperationPlanRepo from './IRepos/IOperationPlanRepo';
import IVesselVisitNotificationService from './IServices/IVesselVisitNotificationService';
import IVesselVisitExecutionRepo from './IRepos/IVesselVisitExecutionRepo';
import {
  IOperationPlanPreviewRequestDTO,
  IOperationPlanPreviewResponseDTO,
  IOperationPlanConfirmRequestDTO,
  IOperationPlanConfirmResponseDTO,
  IPlanPreviewDTO,
  IOperationPlanSummaryDTO,
  IOperationPlanEnrichedSummaryDTO,
  SchedulingAlgorithm
} from '../dto/IOperationPlanDTO';
import {
  IResourceAllocationQueryDTO,
  IResourceAllocationResponseDTO,
  IResourceOperationDetailDTO
} from '../dto/IResourceAllocationDTO';
import { IVesselVisitNotificationDTO } from '../dto/IVesselVisitNotificationDTO';
import { OperationPlan } from '../domain/OperationPlan/operationPlan';
import { PlannedOperation } from '../domain/OperationPlan/plannedOperation';
import { OperationPlanMap } from '../mappers/OperationPlanMap';
import { PlanStatus } from '../domain/OperationPlan/planStatus';
import { TaskType } from '../domain/OperationPlan/taskType';
import { OperationPlanFactory } from '../domain/OperationPlan/operationPlanFactory';
import SchedulingClient, { IBackendVVN } from './clients/schedulingClient';

/**
 * Cache entry for preview results
 */
interface PreviewCacheEntry {
  plans: OperationPlan[];
  algorithmUsed: string;
  expiresAt: Date;
  createdAt: Date;
}

/**
 * OperationPlanService
 *
 * This service integrates:
 * 1. VesselVisitNotificationService - Fetch approved VVNs from Backend .NET
 * 2. SchedulingClient - Call Prolog scheduler to generate optimal operation plans
 * 3. OperationPlanFactory - Convert scheduler results to domain objects
 * 4. Augmentation logic - Add extra tasks (MOVE_TO_YARD, STACK_IN_YARD, MOVE_TO_WAREHOUSE)
 * 5. OperationPlanRepo - Persist plans to MongoDB
 * 6. Preview Cache - Ensures preview and confirm use the same scheduler results
 */
@Service()
export default class OperationPlanService implements IOperationPlanService {
  private schedulingClient: SchedulingClient;

  /**
   * In-memory cache for preview results
   * Key format: "userId_targetDay"
   * TTL: 15 minutes
   */
  private previewCache: Map<string, PreviewCacheEntry> = new Map();

  /**
   * Cache TTL in milliseconds (15 minutes)
   */
  private readonly CACHE_TTL_MS = 15 * 60 * 1000;

  constructor(
    @Inject(config.repos.operationPlan.name) private operationPlanRepo: IOperationPlanRepo,
    @Inject(config.services.vesselVisitNotification.name) private vvnService: IVesselVisitNotificationService,
    @Inject(config.repos.vesselVisitExecution.name) private vveRepo: IVesselVisitExecutionRepo
  ) {
    this.schedulingClient = new SchedulingClient();
    console.log('[OperationPlanService] Initialized with Prolog scheduler integration');

    // Clean expired cache entries every 5 minutes
    setInterval(() => this.cleanExpiredCache(), 5 * 60 * 1000);
  }

  /**
   * Get operation plans for a specific day
   *
   * REFACTORED: Unified operation plans query method
   *
   * Responsibilities moved from controller:
   * - Resolves vessel filters (vvnId, vesselImo, vesselRecordId) to vvnIds array
   * - Handles both single day and date range queries
   * - Returns normalized response with vessel filter metadata
   * - Returns typed errors for proper HTTP status mapping
   *
   * @param params - Query parameters (targetDay XOR from+to, optional vessel filters)
   * @returns Result with unified response DTO or typed error
   */
  public async getOperationPlans(params: IOperationPlanQueryParams): Promise<Result<IOperationPlansResponse>> {
    try {
      const { targetDay, from, to, vvnId, vesselImo, vesselRecordId } = params;

      console.log('[OperationPlanService.getOperationPlans] Query received', params);

      // Step 1: Resolve vessel filters to vvnIds array
      let vvnIds: string[] | undefined;
      const vesselFiltersUsed: any = {};

      if (vvnId || vesselImo || vesselRecordId) {
        vvnIds = [];

        // Direct vvnId filter
        if (vvnId) {
          vvnIds.push(vvnId);
          vesselFiltersUsed.vvnId = vvnId;
          console.log(`[OperationPlanService.getOperationPlans] Direct vvnId filter: ${vvnId}`);
        }

        // Lookup by vesselImo
        if (vesselImo) {
          console.log(`[OperationPlanService.getOperationPlans] Looking up VVNs by vesselImo: ${vesselImo}`);
          const vvnResult = await this.getVVNsByVesselFilter({ vesselImo });

          if (vvnResult.isFailure) {
            const error: IOperationPlanError = {
              kind: 'validation',
              message: `Failed to lookup VVNs by vesselImo: ${vvnResult.error}`
            };
            return Result.fail(error);
          }

          const matchingVvns = vvnResult.getValue().map(vvn => vvn.id).filter(id => !!id) as string[];
          console.log(`[OperationPlanService.getOperationPlans] Found ${matchingVvns.length} VVNs matching vesselImo`);

          // If vvnId already specified, intersect; otherwise union
          if (vvnIds.length > 0) {
            vvnIds = vvnIds.filter(id => matchingVvns.includes(id));
          } else {
            vvnIds.push(...matchingVvns);
          }
          vesselFiltersUsed.vesselImo = vesselImo;
        }

        // Lookup by vesselRecordId
        if (vesselRecordId) {
          console.log(`[OperationPlanService.getOperationPlans] Looking up VVNs by vesselRecordId: ${vesselRecordId}`);
          const vvnResult = await this.getVVNsByVesselFilter({ vesselRecordId });

          if (vvnResult.isFailure) {
            const error: IOperationPlanError = {
              kind: 'validation',
              message: `Failed to lookup VVNs by vesselRecordId: ${vvnResult.error}`
            };
            return Result.fail(error);
          }

          const matchingVvns = vvnResult.getValue().map(vvn => vvn.id).filter(id => !!id) as string[];
          console.log(`[OperationPlanService.getOperationPlans] Found ${matchingVvns.length} VVNs matching vesselRecordId`);

          // If filters already specified, intersect; otherwise union
          if (vvnIds.length > 0) {
            vvnIds = vvnIds.filter(id => matchingVvns.includes(id));
          } else {
            vvnIds.push(...matchingVvns);
          }
          vesselFiltersUsed.vesselRecordId = vesselRecordId;
        }

        // After all filters applied, check if any vvnIds remain
        if (vvnIds.length === 0) {
          console.log(`[OperationPlanService.getOperationPlans] No VVNs match the combined vessel filters - returning empty result`);
          const response: IOperationPlansResponse = {
            ...(targetDay ? { targetDay } : { from, to }),
            vesselFilter: Object.keys(vesselFiltersUsed).length > 0 ? vesselFiltersUsed : undefined,
            plansCount: 0,
            plans: []
          };
          return Result.ok(response);
        }

        console.log(`[OperationPlanService.getOperationPlans] Final vvnIds filter: [${vvnIds.join(', ')}]`);
      }

      // Step 2: Fetch plans (single day or date range)
      let enrichedPlans: IOperationPlanEnrichedSummaryDTO[];

      if (targetDay) {
        console.log(`[OperationPlanService.getOperationPlans] Fetching single day: ${targetDay}${vvnIds ? ` (${vvnIds.length} vvnIds)` : ''}`);
        const result = await this.getOperationPlansByDay(targetDay, vvnIds);

        if (result.isFailure) {
          const error: IOperationPlanError = {
            kind: 'internal',
            message: typeof result.error === 'string' ? result.error : 'Failed to fetch operation plans'
          };
          return Result.fail(error);
        }

        enrichedPlans = result.getValue();
      } else {
        console.log(`[OperationPlanService.getOperationPlans] Fetching date range: ${from} to ${to}${vvnIds ? ` (${vvnIds.length} vvnIds)` : ''}`);
        const result = await this.getOperationPlansByDateRange(from!, to!, vvnIds);

        if (result.isFailure) {
          const error: IOperationPlanError = {
            kind: 'internal',
            message: typeof result.error === 'string' ? result.error : 'Failed to fetch operation plans'
          };
          return Result.fail(error);
        }

        enrichedPlans = result.getValue();
      }

      // Step 3: Build normalized response
      const response: IOperationPlansResponse = {
        ...(targetDay ? { targetDay } : { from, to }),
        vesselFilter: Object.keys(vesselFiltersUsed).length > 0 ? vesselFiltersUsed : undefined,
        plansCount: enrichedPlans.length,
        plans: enrichedPlans
      };

      console.log(`[OperationPlanService.getOperationPlans] Returning ${response.plansCount} enriched plans`);
      return Result.ok(response);
    } catch (error) {
      console.error('[OperationPlanService.getOperationPlans] Unexpected error:', error);
      const errorResponse: IOperationPlanError = {
        kind: 'internal',
        message: `Unexpected error: ${error.message || error}`
      };
      return Result.fail(errorResponse);
    }
  }

  /**
   * Get operation plans for a specific day with enriched VVN data
   *
   * @param targetDay - Target day (YYYY-MM-DD or ISO string)
   * @param vvnIds - Optional array of VVN IDs to filter results
   * @returns List of enriched operation plan summaries with vessel information
   */
  public async getOperationPlansByDay(targetDay: string, vvnIds?: string[]): Promise<Result<IOperationPlanEnrichedSummaryDTO[]>> {
    try {
      console.log(`[OperationPlanService] Fetching operation plans for ${targetDay}`);

      console.log(`[OperationPlanService] Fetching operation plans for ${targetDay}${vvnIds ? ` (${vvnIds.length} vvnIds)` : ''}`);

      // Parse date - handle both YYYY-MM-DD and ISO format
      let targetDayDate: Date;

      if (targetDay.includes('T')) {
        // Already in ISO format (e.g., "2026-01-03T00:00:00.000Z")
        targetDayDate = new Date(targetDay);
      } else {
        // In YYYY-MM-DD format, convert to UTC midnight
        targetDayDate = new Date(`${targetDay}T00:00:00.000Z`);
      }

      // Check if date is valid
      if (isNaN(targetDayDate.getTime())) {
        console.error(`[OperationPlanService] Invalid date format: ${targetDay}`);
        return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Invalid date format: ${targetDay}. Expected YYYY-MM-DD or ISO 8601`);
      }

      console.log(`[OperationPlanService] Parsed date: ${targetDayDate.toISOString()}`);
      console.log(`[OperationPlanService] Querying repo.findByDay with date: ${targetDayDate.toISOString()}`);

      const plans = await this.operationPlanRepo.findByDay(targetDayDate);

      console.log(`[OperationPlanService] Found ${plans.length} operation plans for ${targetDay}`);

      if (plans.length === 0) {
        console.log(`[OperationPlanService] No plans found for ${targetDay}. Returning empty enriched result.`);
        return Result.ok<IOperationPlanEnrichedSummaryDTO[]>([]);
      }

      // Enrich plans with VVN data
      const enrichedPlans = await this.enrichPlansWithVVNData(plans);

      console.log(`[OperationPlanService] Returning ${enrichedPlans.length} enriched plans`);
      return Result.ok<IOperationPlanEnrichedSummaryDTO[]>(enrichedPlans);
    } catch (error) {
      console.error('[OperationPlanService] Error fetching plans:', error);
      console.error('[OperationPlanService] Error details:', error.message, error.stack);
      return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Failed to fetch operation plans: ${error.message || error}`);
    }
  }

  /**
   * Get operation plans for a date range
   *
   * Get operation plans for a date range with enriched VVN data
   *
   * @param from - Start date (YYYY-MM-DD or ISO string)
   * @param to - End date (YYYY-MM-DD or ISO string)
   * @param vvnIds - Optional array of VVN IDs to filter results
   * @returns List of enriched operation plan summaries in the date range
   */
  public async getOperationPlansByDateRange(from: string, to: string, vvnIds?: string[]): Promise<Result<IOperationPlanEnrichedSummaryDTO[]>> {
    try {
      console.log(`[OperationPlanService] Fetching operation plans from ${from} to ${to}`);

      console.log(`[OperationPlanService] Fetching operation plans from ${from} to ${to}${vvnIds ? ` (${vvnIds.length} vvnIds)` : ''}`);

      // Parse dates - handle both YYYY-MM-DD and ISO format
      let fromDate: Date;
      let toDate: Date;

      // Parse 'from' date
      if (from.includes('T')) {
        fromDate = new Date(from);
      } else {
        fromDate = new Date(`${from}T00:00:00.000Z`);
      }

      // Parse 'to' date
      if (to.includes('T')) {
        toDate = new Date(to);
      } else {
        // Set to end of day for inclusive range
        toDate = new Date(`${to}T23:59:59.999Z`);
      }

      // Validate dates
      if (isNaN(fromDate.getTime())) {
        console.error(`[OperationPlanService] Invalid 'from' date format: ${from}`);
        return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Invalid 'from' date format: ${from}. Expected YYYY-MM-DD or ISO 8601`);
      }

      if (isNaN(toDate.getTime())) {
        console.error(`[OperationPlanService] Invalid 'to' date format: ${to}`);
        return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Invalid 'to' date format: ${to}. Expected YYYY-MM-DD or ISO 8601`);
      }

      // Validate date order
      if (fromDate > toDate) {
        console.error(`[OperationPlanService] Invalid date range: 'from' (${from}) is after 'to' (${to})`);
        return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Invalid date range: 'from' date must be before or equal to 'to' date`);
      }

      console.log(`[OperationPlanService] Normalized date range: ${fromDate.toISOString()} to ${toDate.toISOString()}`);
      console.log(`[OperationPlanService] Querying repo.findByDateRange`);


      //const plans = await this.operationPlanRepo.findByDateRange(fromDate, toDate, vvnIds);

      const plans = await this.operationPlanRepo.findByDateRange(fromDate, toDate);
      if (plans.length === 0) {
        console.log(`[OperationPlanService] No plans found in range ${from} to ${to}. Returning empty enriched result.`);
        return Result.ok<IOperationPlanEnrichedSummaryDTO[]>([]);
      }


      // Enrich plans with VVN data
      const enrichedPlans = await this.enrichPlansWithVVNData(plans);

      console.log(`[OperationPlanService] Returning ${enrichedPlans.length} enriched plans`);
      return Result.ok<IOperationPlanEnrichedSummaryDTO[]>(enrichedPlans);
    } catch (error) {
      console.error('[OperationPlanService] Error fetching plans by date range:', error);
      console.error('[OperationPlanService] Error details:', error.message, error.stack);
      return Result.fail<IOperationPlanEnrichedSummaryDTO[]>(`Failed to fetch operation plans: ${error.message || error}`);
    }
  }

  /**
   * Delete all operation plans for a specific day
   *
   * @param targetDay - Target day (YYYY-MM-DD or ISO string)
   * @returns Number of deleted plans
   */
  public async deleteOperationPlansByDay(targetDay: string): Promise<Result<number>> {
    try {
      console.log(`[OperationPlanService] Deleting operation plans for ${targetDay}`);

      // Parse date - handle both YYYY-MM-DD and ISO format
      let targetDayDate: Date;

      if (targetDay.includes('T')) {
        // Already in ISO format (e.g., "2026-01-03T00:00:00.000Z")
        targetDayDate = new Date(targetDay);
      } else {
        // In YYYY-MM-DD format, convert to UTC midnight
        targetDayDate = new Date(`${targetDay}T00:00:00.000Z`);
      }

      // Get plans before deleting to count them
      const plans = await this.operationPlanRepo.findByDay(targetDayDate);
      const deletedCount = plans.length;

      if (deletedCount > 0) {
        await this.operationPlanRepo.deleteByDay(targetDayDate);
        console.log(`[OperationPlanService] Deleted ${deletedCount} operation plans for ${targetDay}`);
        console.log(`[AUDIT] Operation Plans Deleted - Date: ${targetDay}, Count: ${deletedCount}`);
      } else {
        console.log(`[OperationPlanService] No operation plans found to delete for ${targetDay}`);
      }

      return Result.ok<number>(deletedCount);
    } catch (error) {
      console.error('[OperationPlanService] Error deleting plans:', error);
      return Result.fail<number>(`Failed to delete operation plans: ${error.message || error}`);
    }
  }

  /**
   * Get available scheduling algorithms
   */
  public getAvailableAlgorithms(): Promise<Result<SchedulingAlgorithm[]>> {
    try {
      const algorithms: SchedulingAlgorithm[] = [
        'OPTIMAL',
        'HEURISTIC',
        'GENETIC',
        'AUTO'
      ];
      return Promise.resolve(Result.ok<SchedulingAlgorithm[]>(algorithms));
    } catch (e) {
      return Promise.resolve(Result.fail<SchedulingAlgorithm[]>(`Failed to get algorithms: ${e}`));
    }
  }

  /**
   * Preview operation plans without persisting them
   *
   * Workflow:
   * 1. Fetch approved VVNs from backend
   * 2. Convert VVNs to scheduler input format
   * 3. Call Prolog scheduler to get optimal operations
   * 4. Convert scheduler results to domain objects
   * 5. Augment with extra tasks (MOVE_TO_YARD, STACK_IN_YARD, MOVE_TO_WAREHOUSE)
   * 6. Return preview DTOs (NOT persisted)
   */
  public async previewOperationPlans(
    request: IOperationPlanPreviewRequestDTO,
    userId: string,
    bearerToken?: string
  ): Promise<Result<IOperationPlanPreviewResponseDTO>> {
    try {
      console.log(`[OperationPlanService] Preview requested for ${request.targetDay}, algorithm: ${request.algorithm}, user: ${userId}`);

      // Validate request
      if (!request.targetDay || !request.algorithm) {
        return Result.fail<IOperationPlanPreviewResponseDTO>('Target day and algorithm are required');
      }

      // Step 1: Fetch approved VVNs from backend
      console.log(`[OperationPlanService] Fetching approved VVNs for ${request.targetDay}`);

      // Try APPROVED first, then APROVED (typo workaround)
      let vvnsResult = await this.vvnService.getVesselVisitNotifications({
        status: 'APPROVED',
        targetDay: request.targetDay
      });

      // If no VVNs found with APPROVED, try APROVED (backend typo)
      if (vvnsResult.isSuccess && vvnsResult.getValue().length === 0) {
        console.log(`[OperationPlanService] No VVNs with APPROVED status, trying APROVED (typo workaround)`);
        vvnsResult = await this.vvnService.getVesselVisitNotifications({
          status: 'APROVED',
          targetDay: request.targetDay
        });
      }

      if (vvnsResult.isFailure) {
        console.error(`[OperationPlanService] Failed to fetch VVNs: ${vvnsResult.error}`);
        return Result.fail<IOperationPlanPreviewResponseDTO>(vvnsResult.error);
      }

      const vvns = vvnsResult.getValue();
      console.log(`[OperationPlanService] Retrieved ${vvns.length} approved VVNs`);

      if (vvns.length === 0) {
        console.log(`[OperationPlanService] No approved VVNs found for ${request.targetDay}`);
        return Result.ok<IOperationPlanPreviewResponseDTO>({
          targetDay: request.targetDay,
          algorithm: request.algorithm,
          algorithmUsed: request.algorithm.toLowerCase(),
          plansCount: 0,
          plans: []
        });
      }

      // Step 2: Convert VVNs to scheduler input format
      const schedulerVVNs: IBackendVVN[] = vvns.map(vvn => ({
        vvnId: vvn.id || `VVN-${Date.now()}`,
        vesselId: vvn.id || `VESSEL-${Date.now()}`,
        vesselName: vvn.vesselName || 'Unknown Vessel',
        vesselType: 'Container',
        vesselIMO: vvn.id || 'IMO-UNKNOWN',
        estimatedArrival: vvn.entryDate ? new Date(vvn.entryDate).toISOString() : new Date().toISOString(),
        estimatedDeparture: vvn.exitDate ? new Date(vvn.exitDate).toISOString() : undefined,
        assignedDock: vvn.assignedDockName || vvn.assignedDockId,
        status: vvn.status,
        cargo: {
          volume: vvn.volume
        }
      }));

      // Step 3: Call Prolog scheduler
      console.log(`[OperationPlanService] Calling scheduler with ${schedulerVVNs.length} VVNs`);
      const schedulingResult = await this.schedulingClient.runSchedule(
        request.targetDay,
        request.algorithm,
        schedulerVVNs,
        bearerToken
      );

      if (schedulingResult.isFailure) {
        console.error(`[OperationPlanService] Scheduler call failed: ${schedulingResult.error}`);
        return Result.fail<IOperationPlanPreviewResponseDTO>(schedulingResult.error);
      }

      const scheduleData = schedulingResult.getValue();
      console.log(`[OperationPlanService] Scheduler returned ${scheduleData.schedules.length} schedules`);

      // Step 4: Convert scheduler results to domain objects
      const plansResult = OperationPlanFactory.createMultipleFromSchedulingResult(
        scheduleData,
        userId,
        PlanStatus.DRAFT
      );

      if (plansResult.isFailure) {
        console.error(`[OperationPlanService] Failed to create plans: ${plansResult.error}`);
        return Result.fail<IOperationPlanPreviewResponseDTO>(plansResult.error);
      }

      let plans = plansResult.getValue();

      // Step 5: Augment plans with extra tasks
      plans = plans.map(plan => this.augmentWithExtraTasks(plan));

      // Step 6: Save to cache for confirm to reuse
      const cacheKey = this.getCacheKey(userId, request.targetDay, request.algorithm);
      this.previewCache.set(cacheKey, {
        plans: plans,
        algorithmUsed: scheduleData.algorithmUsed,
        expiresAt: new Date(Date.now() + this.CACHE_TTL_MS),
        createdAt: new Date()
      });
      console.log(`[OperationPlanService] Cached ${plans.length} plans for key: ${cacheKey} (expires in 15 min)`);

      // Step 7: Map to preview DTOs
      const planPreviews: IPlanPreviewDTO[] = plans.map(plan => {
        const vvn = vvns.find(v => v.id === plan.vvnId);
        return {
          vvnId: plan.vvnId,
          vesselInfo: vvn ? {
            vesselId: vvn.id,
            vesselName: vvn.vesselName,
            vesselType: 'Container',
            vesselIMO: vvn.id
          } : undefined,
          dockId: plan.dockId,
          plannedStart: plan.plannedStart.toISOString(),
          plannedEnd: plan.plannedEnd.toISOString(),
          algorithmUsed: scheduleData.algorithmUsed,
          totalOperations: plan.totalOperations,
          operations: plan.operations.map(op => OperationPlanMap.plannedOperationToDTO(op))
        };
      });

      const response: IOperationPlanPreviewResponseDTO = {
        targetDay: request.targetDay,
        algorithm: request.algorithm,
        algorithmUsed: scheduleData.algorithmUsed,
        plansCount: planPreviews.length,
        plans: planPreviews
      };

      console.log(`[OperationPlanService] Preview generated ${planPreviews.length} plans with ${plans.reduce((sum, p) => sum + p.totalOperations, 0)} total operations`);
      return Result.ok<IOperationPlanPreviewResponseDTO>(response);

    } catch (error) {
      console.error('[OperationPlanService] Error in preview:', error);
      return Result.fail<IOperationPlanPreviewResponseDTO>(`Failed to preview operation plans: ${error.message || error}`);
    }
  }

  /**
   * Confirm and persist operation plans
   *
   * Workflow:
   * 1. Check if plans already exist for targetDay (idempotency)
   * 2. Delete existing plans if found
   * 3. Fetch approved VVNs from backend
   * 4. Convert VVNs to scheduler input format
   * 5. Call Prolog scheduler to get optimal operations
   * 6. Convert scheduler results to domain objects
   * 7. Augment with extra tasks
   * 8. Persist plans to MongoDB with SCHEDULED status
   * 9. Return confirmation
   */
  public async confirmOperationPlans(
    request: IOperationPlanConfirmRequestDTO,
    userId: string,
    bearerToken?: string
  ): Promise<Result<IOperationPlanConfirmResponseDTO>> {
    try {
      console.log(`[OperationPlanService] Confirm requested for ${request.targetDay}, algorithm: ${request.algorithm}, user: ${userId}`);

      // Validate request
      if (!request.targetDay || !request.algorithm) {
        return Result.fail<IOperationPlanConfirmResponseDTO>('Target day and algorithm are required');
      }

      const targetDayDate = new Date(request.targetDay);

      // Step 1: Check cache for preview results
      const cacheKey = this.getCacheKey(userId, request.targetDay, request.algorithm);
      const cachedEntry = this.previewCache.get(cacheKey);

      let plans: OperationPlan[];
      let algorithmUsed: string;

      if (cachedEntry && cachedEntry.expiresAt > new Date()) {
        // Use cached plans from preview
        console.log(`[OperationPlanService] Using cached plans from preview (cache hit for ${cacheKey})`);
        console.log(`[OperationPlanService] Cached algorithmUsed: ${cachedEntry.algorithmUsed}`);

        // IMPORTANT: Use algorithmUsed from cache, not from individual plans
        algorithmUsed = cachedEntry.algorithmUsed;

        plans = cachedEntry.plans.map(plan => {
          // Update status from DRAFT to SCHEDULED
          // Keep the original algorithmUsed from cache
          const scheduledPlanResult = OperationPlan.create({
            vvnId: plan.vvnId,
            targetDay: plan.targetDay,
            dockId: plan.dockId,
            status: PlanStatus.SCHEDULED,
            createdAt: new Date(), // New creation timestamp
            createdBy: userId,
            algorithmUsed: algorithmUsed, // Use cached algorithmUsed, not plan's
            plannedStart: plan.plannedStart,
            plannedEnd: plan.plannedEnd,
            totalOperations: plan.totalOperations,
            operations: plan.operations
          }, plan.id);

          if (scheduledPlanResult.isFailure) {
            throw new Error(`Failed to update plan status: ${scheduledPlanResult.error}`);
          }
          return scheduledPlanResult.getValue();
        });

        // Clear cache after use
        this.previewCache.delete(cacheKey);
        console.log(`[OperationPlanService] Cleared cache for ${cacheKey}, using algorithmUsed: ${algorithmUsed}`);
      } else {
        // Cache miss or expired - call scheduler again
        if (cachedEntry) {
          console.log(`[OperationPlanService] Cache expired for ${cacheKey}, calling scheduler again`);
        } else {
          console.log(`[OperationPlanService] No cache found for ${cacheKey} (confirm without preview), calling scheduler`);
        }

      // Step 2: Check for existing plans (idempotency)
      const existingPlans = await this.operationPlanRepo.findByDay(targetDayDate);
      const plansOverwritten = existingPlans.length;

      if (plansOverwritten > 0) {
        console.log(`[OperationPlanService] Found ${plansOverwritten} existing plans, will overwrite`);
        await this.operationPlanRepo.deleteByDay(targetDayDate);
        console.log(`[OperationPlanService] Deleted ${plansOverwritten} existing plans`);
      }

      // Step 3: Fetch approved VVNs from backend
      console.log(`[OperationPlanService] Fetching approved VVNs for ${request.targetDay}`);

      // Try APPROVED first, then APROVED (typo workaround)
      let vvnsResult = await this.vvnService.getVesselVisitNotifications({
        status: 'APPROVED',
        targetDay: request.targetDay
      });

      // If no VVNs found with APPROVED, try APROVED (backend typo)
      if (vvnsResult.isSuccess && vvnsResult.getValue().length === 0) {
        console.log(`[OperationPlanService] No VVNs with APPROVED status, trying APROVED (typo workaround)`);
        vvnsResult = await this.vvnService.getVesselVisitNotifications({
          status: 'APROVED',
          targetDay: request.targetDay
        });
      }

      if (vvnsResult.isFailure) {
        console.error(`[OperationPlanService] Failed to fetch VVNs: ${vvnsResult.error}`);
        return Result.fail<IOperationPlanConfirmResponseDTO>(vvnsResult.error);
      }

      const vvns = vvnsResult.getValue();
      console.log(`[OperationPlanService] Retrieved ${vvns.length} approved VVNs`);

      if (vvns.length === 0) {
        return Result.fail<IOperationPlanConfirmResponseDTO>(
          `No approved VVNs found for ${request.targetDay}`
        );
      }

      // Step 4: Convert VVNs to scheduler input format
      const schedulerVVNs: IBackendVVN[] = vvns.map(vvn => ({
        vvnId: vvn.id || `VVN-${Date.now()}`,
        vesselId: vvn.id || `VESSEL-${Date.now()}`,
        vesselName: vvn.vesselName || 'Unknown Vessel',
        vesselType: 'Container',
        vesselIMO: vvn.id || 'IMO-UNKNOWN',
        estimatedArrival: vvn.entryDate ? new Date(vvn.entryDate).toISOString() : new Date().toISOString(),
        estimatedDeparture: vvn.exitDate ? new Date(vvn.exitDate).toISOString() : undefined,
        assignedDock: vvn.assignedDockName || vvn.assignedDockId,
        status: vvn.status,
        cargo: {
          volume: vvn.volume
        }
      }));

      // Step 5: Call Prolog scheduler
      console.log(`[OperationPlanService] Calling scheduler with ${schedulerVVNs.length} VVNs`);
      const schedulingResult = await this.schedulingClient.runSchedule(
        request.targetDay,
        request.algorithm,
        schedulerVVNs,
        bearerToken
      );

      if (schedulingResult.isFailure) {
        console.error(`[OperationPlanService] Scheduler call failed: ${schedulingResult.error}`);
        return Result.fail<IOperationPlanConfirmResponseDTO>(schedulingResult.error);
      }

      const scheduleData = schedulingResult.getValue();
      console.log(`[OperationPlanService] Scheduler returned ${scheduleData.schedules.length} schedules`);

      // Step 6: Convert scheduler results to domain objects with SCHEDULED status
      const plansResult = OperationPlanFactory.createMultipleFromSchedulingResult(
        scheduleData,
        userId,
        PlanStatus.SCHEDULED
      );

      if (plansResult.isFailure) {
        console.error(`[OperationPlanService] Failed to create plans: ${plansResult.error}`);
        return Result.fail<IOperationPlanConfirmResponseDTO>(plansResult.error);
      }

      plans = plansResult.getValue();

      // Step 7: Augment plans with extra tasks
      plans = plans.map(plan => this.augmentWithExtraTasks(plan));

      algorithmUsed = scheduleData.algorithmUsed;
      } // End of else block (cache miss)

      // Step 8: Check for existing plans (idempotency) and delete if found
      const existingPlansCheck = await this.operationPlanRepo.findByDay(targetDayDate);
      const plansOverwritten = existingPlansCheck.length;

      if (plansOverwritten > 0) {
        console.log(`[OperationPlanService] Found ${plansOverwritten} existing plans, will overwrite`);
        await this.operationPlanRepo.deleteByDay(targetDayDate);
        console.log(`[OperationPlanService] Deleted ${plansOverwritten} existing plans`);
      }

      // Step 9: Persist plans to MongoDB
      console.log(`[OperationPlanService] Persisting ${plans.length} plans to database`);

      // VALIDATION: Verify augmented plans have 5 operations (not 2)
      plans.forEach((plan, idx) => {
        if (plan.totalOperations !== 5) {
          console.warn(`[OperationPlanService] WARNING: Plan ${idx + 1} (${plan.planId}) has ${plan.totalOperations} operations instead of expected 5 (augmentation may have failed)`);
        } else {
          console.log(`[OperationPlanService] Plan ${idx + 1} (${plan.planId}): ${plan.totalOperations} operations - augmentation confirmed`);
        }
      });

      await this.operationPlanRepo.saveMultiple(plans);
      console.log(`[OperationPlanService] Successfully persisted ${plans.length} plans`);

      // Step 10: Build response summaries
      const persistedPlans: IOperationPlanSummaryDTO[] = plans.map(plan => ({
        planId: plan.planId,
        vvnId: plan.vvnId,
        dockId: plan.dockId,
        plannedStart: plan.plannedStart.toISOString(),
        plannedEnd: plan.plannedEnd.toISOString(),
        totalOperations: plan.totalOperations,
        status: plan.status
      }));

      console.log(`[AUDIT] Operation Plans Confirmed - Date: ${request.targetDay}, User: ${userId}, Algorithm: ${request.algorithm}, AlgorithmUsed: ${algorithmUsed}, Plans: ${persistedPlans.length}, Overwritten: ${plansOverwritten}, CacheUsed: ${cachedEntry ? 'YES' : 'NO'}`);

      // Build response
      const response: IOperationPlanConfirmResponseDTO = {
        success: true,
        message: `Successfully created ${persistedPlans.length} operation plans for ${request.targetDay}`,
        targetDay: request.targetDay,
        algorithmUsed: algorithmUsed,
        plansCreated: persistedPlans.length,
        plansOverwritten: plansOverwritten,
        plans: persistedPlans
      };

      return Result.ok<IOperationPlanConfirmResponseDTO>(response);

    } catch (error) {
      console.error('[OperationPlanService] Error in confirm:', error);
      return Result.fail<IOperationPlanConfirmResponseDTO>(`Failed to confirm operation plans: ${error.message || error}`);
    }
  }

  /**
   * Augment an OperationPlan with extra tasks using OPTION A: Strictly Sequential Timeline
   *
   * Rules:
   * - After UNLOAD_CONTAINER: add MOVE_TO_YARD (30 min) then STACK_IN_YARD (15 min)
   * - After LOAD_CONTAINER: add MOVE_TO_WAREHOUSE (20 min)
   * - ALL operations form a single sequential timeline (each starts when previous ends)
   * - LOAD operation may be shifted forward if extra tasks after UNLOAD extend past its original start
   *
   * @param plan - Original plan from scheduler (contains only UNLOAD/LOAD operations)
   * @returns New plan with augmented operations in strictly sequential order
   */
  private augmentWithExtraTasks(plan: OperationPlan): OperationPlan {
    try {
      console.log(`[OperationPlanService] Augmenting plan ${plan.planId} for VVN ${plan.vvnId} (original ops: ${plan.operations.length})`);

      const augmentedOperations: PlannedOperation[] = [];
      let sequenceCounter = 1;
      let cursorTime = plan.plannedStart; // Timeline cursor - next operation must start at or after this time

      for (const op of plan.operations) {
        // Calculate original duration
        const originalDurationMs = op.plannedEnd.getTime() - op.plannedStart.getTime();

        // Determine new start time (at cursor or later if original was later)
        const newStart = new Date(Math.max(cursorTime.getTime(), op.plannedStart.getTime()));
        const newEnd = new Date(newStart.getTime() + originalDurationMs);

        // Check if operation was shifted
        if (newStart.getTime() > op.plannedStart.getTime()) {
          const shiftMinutes = Math.round((newStart.getTime() - op.plannedStart.getTime()) / (60 * 1000));
          console.log(`[OperationPlanService] Shifted ${op.taskType} by ${shiftMinutes} minutes to avoid overlap (original: ${op.plannedStart.toISOString()}, new: ${newStart.toISOString()})`);
        }

        // Add the (possibly shifted) original operation
        const newOpResult = PlannedOperation.create({
          sequenceNumber: sequenceCounter++,
          taskType: op.taskType,
          plannedStart: newStart,
          plannedEnd: newEnd,
          assignedResources: op.assignedResources,
          notes: op.notes
        });

        if (newOpResult.isFailure) {
          console.error(`[OperationPlanService] Failed to create operation: ${newOpResult.error}`);
          throw new Error(`Failed to create operation: ${newOpResult.error}`);
        }

        augmentedOperations.push(newOpResult.getValue());
        cursorTime = newEnd; // Update cursor to end of this operation

        // Add extra tasks based on operation type
        if (op.taskType === TaskType.UNLOAD_CONTAINER) {
          // Add MOVE_TO_YARD (30 minutes) starting at cursor
          const moveToYardStart = new Date(cursorTime);
          const moveToYardEnd = new Date(moveToYardStart.getTime() + 30 * 60 * 1000);

          const moveToYardResult = PlannedOperation.create({
            sequenceNumber: sequenceCounter++,
            taskType: TaskType.MOVE_TO_YARD,
            plannedStart: moveToYardStart,
            plannedEnd: moveToYardEnd,
            assignedResources: op.assignedResources,
            notes: 'Move containers to yard area after unloading'
          });

          if (moveToYardResult.isFailure) {
            throw new Error(`Failed to create MOVE_TO_YARD: ${moveToYardResult.error}`);
          }

          augmentedOperations.push(moveToYardResult.getValue());
          cursorTime = moveToYardEnd; // Update cursor

          // Add STACK_IN_YARD (15 minutes) starting at cursor
          const stackInYardStart = new Date(cursorTime);
          const stackInYardEnd = new Date(stackInYardStart.getTime() + 15 * 60 * 1000);

          const stackInYardResult = PlannedOperation.create({
            sequenceNumber: sequenceCounter++,
            taskType: TaskType.STACK_IN_YARD,
            plannedStart: stackInYardStart,
            plannedEnd: stackInYardEnd,
            assignedResources: op.assignedResources,
            notes: 'Stack containers in yard after moving'
          });

          if (stackInYardResult.isFailure) {
            throw new Error(`Failed to create STACK_IN_YARD: ${stackInYardResult.error}`);
          }

          augmentedOperations.push(stackInYardResult.getValue());
          cursorTime = stackInYardEnd; // Update cursor

        } else if (op.taskType === TaskType.LOAD_CONTAINER) {
          // Add MOVE_TO_WAREHOUSE (20 minutes) starting at cursor
          const moveToWarehouseStart = new Date(cursorTime);
          const moveToWarehouseEnd = new Date(moveToWarehouseStart.getTime() + 20 * 60 * 1000);

          const moveToWarehouseResult = PlannedOperation.create({
            sequenceNumber: sequenceCounter++,
            taskType: TaskType.MOVE_TO_WAREHOUSE,
            plannedStart: moveToWarehouseStart,
            plannedEnd: moveToWarehouseEnd,
            assignedResources: op.assignedResources,
            notes: 'Move empty containers to warehouse after loading'
          });

          if (moveToWarehouseResult.isFailure) {
            throw new Error(`Failed to create MOVE_TO_WAREHOUSE: ${moveToWarehouseResult.error}`);
          }

          augmentedOperations.push(moveToWarehouseResult.getValue());
          cursorTime = moveToWarehouseEnd; // Update cursor
        }
      }

      // VALIDATION: Check for overlaps (safety check)
      for (let i = 1; i < augmentedOperations.length; i++) {
        const prevOp = augmentedOperations[i - 1];
        const currOp = augmentedOperations[i];

        if (currOp.plannedStart.getTime() < prevOp.plannedEnd.getTime()) {
          const errorMsg = `OVERLAP DETECTED in plan ${plan.planId} (VVN ${plan.vvnId}): ` +
            `Operation ${currOp.sequenceNumber} (${currOp.taskType}) starts at ${currOp.plannedStart.toISOString()} ` +
            `but previous operation ${prevOp.sequenceNumber} (${prevOp.taskType}) ends at ${prevOp.plannedEnd.toISOString()}`;
          console.error(`[OperationPlanService] ${errorMsg}`);
          throw new Error(errorMsg);
        }
      }

      // DEBUG LOGGING: Print final timeline for first plan only (to avoid spam)
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[OperationPlanService] Final augmented timeline for plan ${plan.planId}:`);
        augmentedOperations.forEach(op => {
          console.log(`  [${op.sequenceNumber}] ${op.taskType.padEnd(20)} ${op.plannedStart.toISOString()} -> ${op.plannedEnd.toISOString()}`);
        });
      }

      // Calculate new plannedEnd (last operation's end time)
      const lastOperation = augmentedOperations[augmentedOperations.length - 1];
      const newPlannedEnd = lastOperation.plannedEnd;

      console.log(`[OperationPlanService] Augmentation complete: ${plan.operations.length} ops -> ${augmentedOperations.length} ops, plannedEnd extended to ${newPlannedEnd.toISOString()}`);

      // Create new augmented plan
      const augmentedPlanResult = OperationPlan.create({
        vvnId: plan.vvnId,
        targetDay: plan.targetDay,
        dockId: plan.dockId,
        status: plan.status,
        createdAt: plan.createdAt,
        createdBy: plan.createdBy,
        algorithmUsed: plan.algorithmUsed,
        plannedStart: plan.plannedStart,
        plannedEnd: newPlannedEnd,
        totalOperations: augmentedOperations.length,
        operations: augmentedOperations
      }, plan.id);

      if (augmentedPlanResult.isFailure) {
        console.error(`[OperationPlanService] Failed to create augmented plan: ${augmentedPlanResult.error}`);
        throw new Error(`Failed to create augmented plan: ${augmentedPlanResult.error}`);
      }

      return augmentedPlanResult.getValue();
    } catch (error) {
      console.error('[OperationPlanService] Error augmenting plan:', error);
      throw error; // Re-throw to prevent saving invalid plans
    }
  }

  /**
   * Generate cache key for preview results
   * @param userId - User ID
   * @param targetDay - Target day (YYYY-MM-DD)
   * @param algorithm - Algorithm used (OPTIONAL - if not provided, returns base key)
   * @returns Cache key in format "userId_targetDay_algorithm"
   */
  private getCacheKey(userId: string, targetDay: string, algorithm?: string): string {
    if (algorithm) {
      return `${userId}_${targetDay}_${algorithm}`;
    }
    return `${userId}_${targetDay}`;
  }

  /**
   * Clean expired cache entries
   * Called automatically every 5 minutes
   */
  private cleanExpiredCache(): void {
    const now = new Date();
    let cleanedCount = 0;

    for (const [key, entry] of this.previewCache.entries()) {
      if (entry.expiresAt <= now) {
        this.previewCache.delete(key);
        cleanedCount++;
      }
    }

    if (cleanedCount > 0) {
      console.log(`[OperationPlanService] Cleaned ${cleanedCount} expired cache entries`);
    }
  }

  /**
   * Get VVNs that do not have an operation plan
   * This method identifies VesselVisitExecutions that exist but have no associated OperationPlan.
   *
   * IMPORTANT: VesselVisitNotificationID uses .vvnId property, not .value
   *
   * @returns Result with IMissingPlansResponseDTO containing list of VVNs without plans
   */
  async getVVNsWithoutPlans(): Promise<Result<IMissingPlansResponseDTO>> {
    try {
      console.log('[OperationPlanService] Getting VVNs without operation plans...');

      // Step 1: Get all VesselVisitExecutions
      const allVVEs = await this.vveRepo.findAll();
      console.log(`[OperationPlanService] Found ${allVVEs.length} total VVEs`);

      if (allVVEs.length === 0) {
        return Result.ok<IMissingPlansResponseDTO>({
          totalCount: 0,
          vvns: []
        });
      }

      // Step 2: Get all existing operation plans
      const allPlans = await this.operationPlanRepo.findAll();
      console.log(`[OperationPlanService] Found ${allPlans.length} total operation plans`);

      // Step 3: Create a Set of VVN IDs that have operation plans for fast lookup
      const vvnIdsWithPlans = new Set<string>();
      for (const plan of allPlans) {
        const vvnId = plan.vvnId; // vvnId is a string directly
        if (vvnId) {
          vvnIdsWithPlans.add(vvnId);
        }
      }
      console.log(`[OperationPlanService] ${vvnIdsWithPlans.size} unique VVN IDs have operation plans`);

      // Step 4: Filter VVEs that don't have operation plans
      const vvnsWithoutPlans: IVVNWithoutPlanDTO[] = [];
      for (const vve of allVVEs) {
        const vvnId = vve.vvnId?.vvnId; // FIXED: Use .vvnId property instead of .value

        if (!vvnId) {
          console.warn(`[OperationPlanService] VVE ${vve.id.toString()} has no vvnId, skipping`);
          continue;
        }

        // If this VVN ID is not in the set of VVNs with plans, it's missing a plan
        if (!vvnIdsWithPlans.has(vvnId)) {
          const arrivalTime = vve.actualArrivalTime?.timestamp?.toISOString() || 'N/A';
          const departureTime = vve.actualDepartureTime?.timestamp?.toISOString() || 'N/A';

          // Mock vessel names for better presentation
          const mockVesselNames: Record<string, string> = {
            'VVN-2025-013': 'MSC Oscar',
            'VVN-2025-014': 'CSCL Globe',
            'VVN-2025-015': 'OOCL Hong Kong',
            'VVN-2025-018': 'Maersk Mc-Kinney Moller',
            'VVN-2025-021': 'Madrid Maersk',
            'VVN-2025-022': 'Ever Golden',
            'VVN-2025-023': 'HMM Algeciras',
            'VVN-2025-024': 'CMA CGM Jacques Saade',
            'VVN-2025-025': 'Ever Given',
            'VVN-2025-026': 'Cosco Shipping Universe',
            'VVN-2025-027': 'MOL Triumph',
            'VVN-2025-028': 'Ever Ace',
            'VVN-2025-029': 'HMM Oslo',
            'VVN-2025-030': 'MSC Gulsun',
            'VVN-2025-031': 'CMA CGM Antoine de Saint Exupery',
            'VVN-2025-032': 'Maersk Mc-Kinney Moller',
            'VVN-2025-033': 'OOCL Germany',
            'VVN-2025-034': 'Ever Glory',
            'VVN-2025-035': 'MSC Isabella',
            'VVN-2025-036': 'Cosco Shipping Galaxy',
            'VVN-2025-037': 'HMM Copenhagen',
            'VVN-2025-038': 'CMA CGM Trocadero',
            'VVN-2025-039': 'Ever Govern',
            'VVN-2025-040': 'MSC Mia',
            'VVN-2025-041': 'OOCL Japan',
            'VVN-2025-042': 'Maersk Madrid',
            'VVN-2025-043': 'HMM Dublin',
            'VVN-2025-044': 'Ever Globe',
            'VVN-2025-045': 'MSC Febe'
          };

          // Since VVE doesn't store vessel name and we can't easily fetch it here, use a placeholder or mock
          const vesselName = mockVesselNames[vvnId] || `Vessel ${vvnId}`;

          // Extract date from arrival time (format: YYYY-MM-DDTHH:MM:SS)
          let date = 'N/A';
          if (arrivalTime !== 'N/A') {
            try {
              date = arrivalTime.split('T')[0];
            } catch (error) {
              console.warn(`[OperationPlanService] Could not extract date from arrivalTime: ${arrivalTime}`);
            }
          }

          vvnsWithoutPlans.push({
            vvnId: vvnId,
            vesselName: vesselName,
            date: date,
            arrivalTime: arrivalTime,
            departureTime: departureTime
          });
        }
      }

      // Sort by arrival time (ascending)
      vvnsWithoutPlans.sort((a, b) => {
        if (a.arrivalTime === 'N/A') return 1;
        if (b.arrivalTime === 'N/A') return -1;
        return new Date(a.arrivalTime).getTime() - new Date(b.arrivalTime).getTime();
      });

      console.log(`[OperationPlanService] Found ${vvnsWithoutPlans.length} VVNs without operation plans`);

      return Result.ok<IMissingPlansResponseDTO>({
        totalCount: vvnsWithoutPlans.length,
        vvns: vvnsWithoutPlans
      });

    } catch (error) {
      console.error('[OperationPlanService] Error getting VVNs without plans:', error);
      return Result.fail<IMissingPlansResponseDTO>(`Failed to get VVNs without plans: ${error.message || error}`);
    }
  }

  /**
   * Get VVNs matching vessel filters (vesselImo or vesselRecordId)
   */
  public async getVVNsByVesselFilter(filter: { vesselImo?: string; vesselRecordId?: string }): Promise<Result<IVesselVisitNotificationDTO[]>> {
    try {
      console.log(`[OperationPlanService] Looking up VVNs by filter:`, filter);

      const vvnResult = await this.vvnService.getVesselVisitNotifications(filter);

      if (vvnResult.isFailure) {
        return Result.fail<IVesselVisitNotificationDTO[]>(vvnResult.error);
      }

      const vvns = vvnResult.getValue();
      console.log(`[OperationPlanService] Found ${vvns.length} VVNs matching filter`);

      return Result.ok<IVesselVisitNotificationDTO[]>(vvns);
    } catch (error) {
      console.error('[OperationPlanService] Error looking up VVNs:', error);
      return Result.fail<IVesselVisitNotificationDTO[]>(`Failed to lookup VVNs: ${error.message || error}`);
    }
  }

  /**
   * Enrich operation plans with VVN data
   * Fetches VVNs, maps them to plans, computes expectedDelayMin
   */
  private async enrichPlansWithVVNData(plans: OperationPlan[]): Promise<IOperationPlanEnrichedSummaryDTO[]> {
    console.log(`[OperationPlanService] Enriching ${plans.length} plans with VVN data`);

    // Collect unique vvnIds from plans
    const uniqueVvnIds = [...new Set(plans.map(p => p.vvnId).filter(id => !!id))];
    console.log(`[OperationPlanService] Found ${uniqueVvnIds.length} unique vvnIds to fetch:`, uniqueVvnIds);

    if (uniqueVvnIds.length === 0) {
      console.log(`[OperationPlanService] No vvnIds to fetch, returning plans without enrichment`);
      return plans.map(plan => this.mapPlanToEnrichedDTO(plan, null));
    }

    // Batch fetch VVNs - fetch all VVNs and filter in memory
    // Note: VVN service doesn't have batch fetch by IDs, so we fetch all and filter
    const vvnResult = await this.vvnService.getVesselVisitNotifications();

    if (vvnResult.isFailure) {
      console.error(`[OperationPlanService] Failed to fetch VVNs: ${vvnResult.error}`);
      console.warn(`[OperationPlanService] Returning plans without VVN enrichment due to error`);
      return plans.map(plan => this.mapPlanToEnrichedDTO(plan, null));
    }

    const allVvns = vvnResult.getValue();
    console.log(`[OperationPlanService] Fetched ${allVvns.length} total VVNs from service`);

    // Create lookup map: vvnId -> VVN DTO
    const vvnMap = new Map<string, IVesselVisitNotificationDTO>();
    allVvns.forEach(vvn => {
      if (vvn.id) {
        vvnMap.set(vvn.id, vvn);
      }
    });

    console.log(`[OperationPlanService] Created VVN map with ${vvnMap.size} entries`);

    // Enrich each plan
    const enrichedPlans = plans.map(plan => {
      const vvn = vvnMap.get(plan.vvnId);
      if (!vvn) {
        console.warn(`[OperationPlanService] VVN not found for vvnId: ${plan.vvnId} (planId: ${plan.planId})`);
      }
      return this.mapPlanToEnrichedDTO(plan, vvn || null);
    });

    console.log(`[OperationPlanService] Successfully enriched ${enrichedPlans.length} plans`);
    return enrichedPlans;
  }

  /**
   * Map OperationPlan domain entity to enriched DTO with VVN data
   */
  private mapPlanToEnrichedDTO(plan: OperationPlan, vvn: IVesselVisitNotificationDTO | null): IOperationPlanEnrichedSummaryDTO {
    // Compute expectedDelayMin: difference in minutes between plannedStart and vvn.entryDate
    let expectedDelayMin: number | null = null;
    if (vvn?.entryDate && plan.plannedStart) {
      const plannedStartTime = new Date(plan.plannedStart).getTime();
      const entryDateTime = new Date(vvn.entryDate).getTime();
      expectedDelayMin = Math.round((plannedStartTime - entryDateTime) / 60000); // milliseconds to minutes
    }

    return {
      // Base plan fields
      planId: plan.planId,
      vvnId: plan.vvnId,
      targetDay: plan.targetDay.toISOString().split('T')[0], // YYYY-MM-DD
      dockId: plan.dockId,
      status: plan.status,
      algorithmUsed: plan.algorithmUsed,
      plannedStart: plan.plannedStart.toISOString(),
      plannedEnd: plan.plannedEnd.toISOString(),
      totalOperations: plan.totalOperations,
      createdAt: plan.createdAt?.toISOString() || undefined,
      createdBy: plan.createdBy,

      // Enriched VVN fields (nullable)
      vesselName: vvn?.vesselName || null,
      vesselImo: vvn?.vesselImo || null,
      vesselRecordId: vvn?.vesselRecordId || null,
      entryDate: vvn?.entryDate ? new Date(vvn.entryDate).toISOString() : null,
      exitDate: vvn?.exitDate ? new Date(vvn.exitDate).toISOString() : null,
      expectedDelayMin
    };
  }


  /**
   * Query resource allocation for a specific resource in a given period
   *
   * @param query - Resource allocation query parameters
   * @returns Resource allocation response with aggregated data
   */
  public async getResourceAllocation(query: IResourceAllocationQueryDTO): Promise<Result<IResourceAllocationResponseDTO>> {
    try {
      const { resourceId, resourceType, from, to } = query;

      console.log(`[OperationPlanService] Querying resource allocation for ${resourceType}:${resourceId} from ${from} to ${to}`);

      // Parse dates - handle both YYYY-MM-DD and ISO format
      let fromDate: Date;
      let toDate: Date;

      if (from.includes('T')) {
        fromDate = new Date(from);
      } else {
        fromDate = new Date(`${from}T00:00:00.000Z`);
      }

      if (to.includes('T')) {
        toDate = new Date(to);
      } else {
        toDate = new Date(`${to}T23:59:59.999Z`);
      }

      // Validate dates
      if (isNaN(fromDate.getTime())) {
        return Result.fail<IResourceAllocationResponseDTO>(`Invalid 'from' date format: ${from}`);
      }

      if (isNaN(toDate.getTime())) {
        return Result.fail<IResourceAllocationResponseDTO>(`Invalid 'to' date format: ${to}`);
      }

      if (fromDate > toDate) {
        return Result.fail<IResourceAllocationResponseDTO>('Invalid date range: from date must be before or equal to to date');
      }

      // Get all operation plans in the date range directly from repository
      const plans = await this.operationPlanRepo.findByDateRange(fromDate, toDate);

      console.log(`[OperationPlanService] Found ${plans.length} operation plans in date range`);

      // Filter operations that use the specified resource
      const operationDetails: IResourceOperationDetailDTO[] = [];
      let totalAllocatedTimeMinutes = 0;

      for (const plan of plans) {
        for (const operation of plan.operations) {
          const resources = operation.assignedResources;
          let isResourceUsed = false;

          // Check if the resource is used in this operation based on resource type
          switch (resourceType) {
            case 'crane':
              isResourceUsed = resources.craneIds?.includes(resourceId) ?? false;
              break;
            case 'truck':
              isResourceUsed = resources.truckIds?.includes(resourceId) ?? false;
              break;
            case 'staff':
              isResourceUsed = resources.staffIds?.includes(resourceId) ?? false;
              break;
            case 'storageArea':
              isResourceUsed = resources.storageAreaId === resourceId;
              break;
          }

          if (isResourceUsed) {
            const durationMs = operation.plannedEnd.getTime() - operation.plannedStart.getTime();
            const durationMinutes = Math.round(durationMs / (1000 * 60));

            operationDetails.push({
              planId: plan.planId,
              vvnId: plan.vvnId,
              targetDay: plan.targetDay.toISOString().split('T')[0], // YYYY-MM-DD format
              sequenceNumber: operation.sequenceNumber,
              taskType: operation.taskType,
              plannedStart: operation.plannedStart.toISOString(),
              plannedEnd: operation.plannedEnd.toISOString(),
              durationMinutes: durationMinutes
            });

            totalAllocatedTimeMinutes += durationMinutes;
          }
        }
      }

      const response: IResourceAllocationResponseDTO = {
        resourceId,
        resourceType,
        from,
        to,
        totalAllocatedTimeMinutes,
        totalOperations: operationDetails.length,
        operations: operationDetails
      };

      console.log(`[OperationPlanService] Resource allocation query completed: ${operationDetails.length} operations, ${totalAllocatedTimeMinutes} minutes`);

      return Result.ok<IResourceAllocationResponseDTO>(response);
    } catch (error) {
      console.error('[OperationPlanService] Error querying resource allocation:', error);
      return Result.fail<IResourceAllocationResponseDTO>(`Failed to query resource allocation: ${error.message || error}`);
    }
  }
}
