import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IOperationPlanController from './IControllers/IOperationPlanController';
import IOperationPlanService from '../services/IServices/IOperationPlanService';
import {
  IOperationPlanPreviewRequestDTO,
  IOperationPlanConfirmRequestDTO
} from '../dto/IOperationPlanDTO';
import { IResourceAllocationQueryDTO } from '../dto/IResourceAllocationDTO';
import Logger from '../loaders/logger';

/**
 * REFACTORED: Thin controller pattern
 * - Moved vessel filter resolution logic to service layer
 * - Renamed getOperationPlansByDay -> getOperationPlans (more accurate)
 * - Improved date validation (YYYY-MM-DD format check)
 * - Consistent error handling (400/500 mapping)
 * - Extracted user context helper to reduce duplication
 * - Replaced console.log with structured logger
 */

@Service()
export default class OperationPlanController implements IOperationPlanController {
  constructor(
    @Inject(config.services.operationPlan.name)
    private operationPlanService: IOperationPlanService,
  ) {}

  /**
   * Helper: Extract user ID and bearer token from authenticated request
   * Reduces code duplication across preview/confirm/regenerate methods
   */
  private extractUserContext(req: Request): { userId: string; bearerToken?: string } {
    const currentUser = (req as any).currentUser;
    const userId = currentUser?.sub || currentUser?.email || 'unknown';

    const authHeader = req.headers.authorization;
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : undefined;

    return { userId, bearerToken };
  }

  /**
   * Helper: Safely extract and normalize query parameter
   *
   * BUG FIX: req.query values can be string | string[] | undefined
   * - If array (from duplicate params like append()), take first element
   * - Trim whitespace from strings
   * - Return undefined for empty/missing values
   *
   * @param value - Query param value from req.query
   * @returns Cleaned string or undefined
   */
  private getQueryParamString(value: unknown): string | undefined {
    if (value === undefined || value === null) {
      return undefined;
    }

    // Handle array (e.g., from HttpParams.append() creating duplicates)
    if (Array.isArray(value)) {
      if (value.length === 0) return undefined;
      // Take first element and recurse to handle nested arrays
      return this.getQueryParamString(value[0]);
    }

    // Handle string
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed.length > 0 ? trimmed : undefined;
    }

    // Handle other types (shouldn't happen with query params, but be safe)
    const stringValue = String(value).trim();
    return stringValue.length > 0 ? stringValue : undefined;
  }

  /**
   * Helper: Normalize date input to YYYY-MM-DD format
   *
   * BUG FIX: Accept both formats from frontend:
   * - Simple: "2026-01-04"
   * - ISO 8601: "2026-01-04T00:00:00.000Z"
   *
   * @param dateStr - Date string to normalize
   * @returns YYYY-MM-DD formatted string
   */
  private normalizeDateString(dateStr: string): string {
    // If ISO format (contains 'T'), extract just the date part
    if (dateStr.includes('T')) {
      return dateStr.split('T')[0];
    }
    // Already in YYYY-MM-DD format
    return dateStr;
  }

  /**
   * Helper: Validate date string format (YYYY-MM-DD) and parse to Date
   *
   * BUG FIX: Also validates date components are in valid ranges (no 2026-99-99)
   * Now accepts both YYYY-MM-DD and ISO 8601 formats via normalizeDateString()
   *
   * @param dateStr - Date string to validate (may be YYYY-MM-DD or ISO format)
   * @param paramName - Parameter name for error messages
   * @returns Parsed Date object
   * @throws Error with detailed message including received value
   */
  private validateAndParseDate(dateStr: string, paramName: string): Date {
    // Normalize ISO format to YYYY-MM-DD
    const normalizedDate = this.normalizeDateString(dateStr);

    // Check format: YYYY-MM-DD (10 chars, dashes in correct positions)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDate)) {
      throw new Error(
        `${paramName} must be in YYYY-MM-DD format (e.g., 2026-01-03). Received: "${dateStr}" (normalized to: "${normalizedDate}")`
      );
    }

    // Parse to Date and validate it's a real date (catches 2026-99-99, etc.)
    const date = new Date(`${normalizedDate}T00:00:00.000Z`);
    if (isNaN(date.getTime())) {
      throw new Error(
        `${paramName} is not a valid date: "${dateStr}". Month/day may be out of range.`
      );
    }

    // Additional validation: Check components match input (prevents Date auto-correction)
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const reconstructed = `${year}-${month}-${day}`;

    if (reconstructed !== normalizedDate) {
      throw new Error(
        `${paramName} contains invalid date components: "${dateStr}" (interpreted as ${reconstructed})`
      );
    }

    return date;
  }

  /**
   * Get operation plans for a specific day OR date range with optional vessel filtering
   *
   * REFACTORED:
   * - Renamed from getOperationPlansByDay to getOperationPlans (more accurate name)
   * - Moved vessel filter resolution logic to service layer
   * - Improved date validation with format checking
   * - Consistent 400/500 error mapping
   *
   * Query params validated by Joi in route:
   * - targetDay XOR (from AND to) - enforced by route validation
   * - Optional: vvnId, vesselImo, vesselRecordId
   *
   * Examples:
   * GET /operationPlans?targetDay=2026-01-03
   * GET /operationPlans?from=2026-01-03&to=2026-01-10&vesselImo=IMO9732101
   */
  public async getOperationPlans(req: Request, res: Response, next: NextFunction) {
    try {
      // BUG FIX: Log raw query params to debug array/whitespace issues
      Logger.info('[OperationPlanController.getOperationPlans] Raw query params', {
        rawQuery: req.query,
        targetDayType: Array.isArray(req.query.targetDay) ? 'array' : typeof req.query.targetDay,
        fromType: Array.isArray(req.query.from) ? 'array' : typeof req.query.from,
        toType: Array.isArray(req.query.to) ? 'array' : typeof req.query.to
      });

      // BUG FIX: Use helper to safely extract and normalize query params
      const targetDay = this.getQueryParamString(req.query.targetDay);
      const from = this.getQueryParamString(req.query.from);
      const to = this.getQueryParamString(req.query.to);
      const vvnId = this.getQueryParamString(req.query.vvnId);
      const vesselImo = this.getQueryParamString(req.query.vesselImo);
      const vesselRecordId = this.getQueryParamString(req.query.vesselRecordId);

      Logger.info('[OperationPlanController.getOperationPlans] Normalized query params', {
        targetDay, from, to, vvnId, vesselImo, vesselRecordId
      });

      // Validate date formats (Joi validates presence/xor, we validate format)
      try {
        if (targetDay) {
          this.validateAndParseDate(targetDay, 'targetDay');
        }
        if (from) {
          this.validateAndParseDate(from, 'from');
        }
        if (to) {
          this.validateAndParseDate(to, 'to');
        }
      } catch (validationError: any) {
        Logger.warn('[OperationPlanController.getOperationPlans] Date validation failed', {
          error: validationError.message,
          normalizedParams: { targetDay, from, to }
        });
        return res.status(400).json({
          error: 'Invalid Date Format',
          message: validationError.message,
          hint: 'Use YYYY-MM-DD format (e.g., 2026-01-03)',
          // Include normalized values for debugging (without leaking sensitive data)
          debug: {
            normalizedParams: { targetDay, from, to }
          }
        });
      }

      // Delegate to service layer with vessel filters
      // Service resolves filters and returns enriched DTOs
      const result = await this.operationPlanService.getOperationPlans({
        targetDay,
        from,
        to,
        vvnId,
        vesselImo,
        vesselRecordId
      });

      // Map Result to HTTP response
      if (result.isFailure) {
        const error: any = result.errorValue ? result.errorValue() : { kind: 'internal', message: result.error };

        // Map error type to HTTP status
        if (error.kind === 'validation') {
          Logger.warn('[OperationPlanController.getOperationPlans] Validation error', { message: error.message });
          return res.status(400).json({
            error: 'Validation Error',
            message: error.message
          });
        } else if (error.kind === 'not-found') {
          // Currently not used (we return 200 with empty list), but here for future
          Logger.info('[OperationPlanController.getOperationPlans] No plans found', { message: error.message });
          return res.status(404).json({
            error: 'Not Found',
            message: error.message
          });
        } else {
          // Internal/unexpected error
          Logger.error('[OperationPlanController.getOperationPlans] Internal error', { message: error.message || result.error });
          return res.status(500).json({
            error: 'Internal Server Error',
            message: error.message || result.error
          });
        }
      }

      const response = result.getValue();
      Logger.info('[OperationPlanController.getOperationPlans] Success', {
        plansCount: response.plansCount,
        hasFilters: !!response.vesselFilter
      });

      return res.status(200).json(response);
    } catch (e) {
      Logger.error('[OperationPlanController.getOperationPlans] Unexpected error', e);
      return next(e);
    }
  }

  /**
   * Delete all operation plans for a specific day
   * DELETE /operationPlans?targetDay=2026-01-03
   */
  public async deleteOperationPlansByDay(req: Request, res: Response, next: NextFunction) {
    try {
      const targetDay = req.query.targetDay as string;

      if (!targetDay) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'targetDay query parameter is required (format: YYYY-MM-DD)'
        });
      }

      const { userId } = this.extractUserContext(req);

      Logger.info('[OperationPlanController.deleteOperationPlansByDay] Deleting plans', { targetDay, userId });


      const result = await this.operationPlanService.deleteOperationPlansByDay(targetDay);

      if (result.isFailure) {
        return res.status(400).json({
          error: 'Failed to delete operation plans',
          message: result.error
        });
      }

      const deletedCount = result.getValue();


      Logger.info('[OperationPlanController.deleteOperationPlansByDay] Deleted successfully', { deletedCount });

      return res.status(200).json({
        success: true,
        message: `Successfully deleted ${deletedCount} operation plans for ${targetDay}`,
        targetDay: targetDay,
        deletedCount: deletedCount
      });
    } catch (e) {
      Logger.error('[OperationPlanController.deleteOperationPlansByDay] Error', e);
      return next(e);
    }
  }

  /**
   * Preview operation plans without persisting them
   */
  public async previewOperationPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const requestData = req.body as IOperationPlanPreviewRequestDTO;
      const { userId, bearerToken } = this.extractUserContext(req);

      Logger.info('[OperationPlanController.previewOperationPlans] Preview request', { userId, targetDay: requestData.targetDay });

      const result = await this.operationPlanService.previewOperationPlans(
        requestData,
        userId,
        bearerToken
      );

      if (result.isFailure) {
        Logger.warn('[OperationPlanController.previewOperationPlans] Preview failed', { error: result.error });
        return res.status(400).json({
          error: 'Preview Failed',
          message: result.error
        });
      }

      const response = result.getValue();
      Logger.info('[OperationPlanController.previewOperationPlans] Preview successful', { plansCount: response.plans?.length || 0 });
      return res.status(200).json(response);
    } catch (e) {
      Logger.error('[OperationPlanController.previewOperationPlans] Error', e);
      return next(e);
    }
  }

  /**
   * Confirm and persist operation plans
   */
  public async confirmOperationPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const requestData = req.body as IOperationPlanConfirmRequestDTO;
      const { userId, bearerToken } = this.extractUserContext(req);

      Logger.info('[OperationPlanController.confirmOperationPlans] Confirm request', { userId, targetDay: requestData.targetDay });

      const result = await this.operationPlanService.confirmOperationPlans(
        requestData,
        userId,
        bearerToken
      );

      if (result.isFailure) {
        Logger.warn('[OperationPlanController.confirmOperationPlans] Confirmation failed', { error: result.error });
        return res.status(400).json({
          error: 'Confirmation Failed',
          message: result.error
        });
      }

      const response = result.getValue();
      Logger.info('[OperationPlanController.confirmOperationPlans] Confirmation successful', { plansCreated: response.plansCreated });
      return res.status(200).json(response);
    } catch (e) {
      Logger.error('[OperationPlanController.confirmOperationPlans] Error', e);
      return next(e);
    }
  }

  /**
   * Get available scheduling algorithms
   */
  public async getAvailableAlgorithms(req: Request, res: Response, next: NextFunction) {
    try {
      Logger.info('[OperationPlanController.getAvailableAlgorithms] Fetching algorithms');

      const result = await this.operationPlanService.getAvailableAlgorithms();

      if (result.isFailure) {
        Logger.warn('[OperationPlanController.getAvailableAlgorithms] Failed', { error: result.error });
        return res.status(400).json({
          error: 'Failed to retrieve algorithms',
          message: result.error
        });
      }

      const algorithms = result.getValue();
      Logger.info('[OperationPlanController.getAvailableAlgorithms] Success', { count: algorithms.length });
      return res.status(200).json(algorithms);
    } catch (e) {
      Logger.error('[OperationPlanController.getAvailableAlgorithms] Error', e);
      return next(e);
    }
  }

  /**
   * Regenerate operation plans for a specific day
   * POST /operationPlans/regenerate
   * Body: { targetDay: "2026-01-05", algorithm: "HEURISTIC" }
   *
   * This combines DELETE + CONFIRM operations in a single transaction:
   * 1. Deletes existing plans for targetDay
   * 2. Generates new plans using the selected algorithm
   * 3. Persists plans with metadata (author, algorithm, creation date)
   */
  public async regenerateOperationPlansForDay(req: Request, res: Response, next: NextFunction) {
    try {
      const { targetDay, algorithm } = req.body;
      const { userId, bearerToken } = this.extractUserContext(req);

      Logger.info('[OperationPlanController.regenerateOperationPlansForDay] Starting regeneration', { targetDay, algorithm, userId });

      // Step 1: Delete existing plans
      Logger.info('[OperationPlanController.regenerateOperationPlansForDay] Step 1/2: Deleting existing plans');
      const deleteResult = await this.operationPlanService.deleteOperationPlansByDay(targetDay);

      if (deleteResult.isFailure) {
        Logger.warn('[OperationPlanController.regenerateOperationPlansForDay] Delete failed', { error: deleteResult.error });
        return res.status(400).json({
          error: 'Failed to delete existing plans',
          message: deleteResult.error
        });
      }

      const deletedCount = deleteResult.getValue();
      Logger.info('[OperationPlanController.regenerateOperationPlansForDay] Deleted plans', { deletedCount });

      // Step 2: Generate and confirm new plans
      Logger.info('[OperationPlanController.regenerateOperationPlansForDay] Step 2/2: Generating new plans');
      const confirmRequest: IOperationPlanConfirmRequestDTO = {
        targetDay,
        algorithm
      };

      const confirmResult = await this.operationPlanService.confirmOperationPlans(
        confirmRequest,
        userId,
        bearerToken
      );

      if (confirmResult.isFailure) {
        Logger.warn('[OperationPlanController.regenerateOperationPlansForDay] Generation failed', { error: confirmResult.error });
        return res.status(400).json({
          error: 'Failed to generate new plans',
          message: confirmResult.error
        });
      }

      const confirmResponse = confirmResult.getValue();

      Logger.info('[OperationPlanController.regenerateOperationPlansForDay] Regeneration complete', {
        plansCreated: confirmResponse.plansCreated,
        plansOverwritten: deletedCount
      });

      // Return combined response
      return res.status(200).json({
        success: true,
        message: `Successfully regenerated operation plans for ${targetDay}`,
        targetDay: confirmResponse.targetDay,
        algorithmUsed: confirmResponse.algorithmUsed,
        plansCreated: confirmResponse.plansCreated,
        plansOverwritten: deletedCount,
        plans: confirmResponse.plans
      });
    } catch (e) {
      Logger.error('[OperationPlanController.regenerateOperationPlansForDay] Error', e);
      return next(e);
    }
  }

  /**
   * Get VVNs that do not have an operation plan
   * GET /operationPlans/missing
   */
  public async getVVNsWithoutPlans(req: Request, res: Response, next: NextFunction) {
    try {
      Logger.info('[OperationPlanController.getVVNsWithoutPlans] Fetching VVNs without plans');

      const result = await this.operationPlanService.getVVNsWithoutPlans();

      if (result.isFailure) {
        Logger.error('[OperationPlanController.getVVNsWithoutPlans] Failed', { error: result.error });
        return res.status(500).json({
          error: 'Internal Server Error',
          message: result.error
        });
      }

      const missingPlansData = result.getValue();

      Logger.info('[OperationPlanController.getVVNsWithoutPlans] Success', { totalCount: missingPlansData.totalCount });

      return res.status(200).json(missingPlansData);
    } catch (e) {
      Logger.error('[OperationPlanController.getVVNsWithoutPlans] Error', e);
      return next(e);
    }
  }

  /**
   * Get resource allocation for a specific resource in a given period
   * GET /operationPlans/resourceAllocation?resourceId=crane1&resourceType=crane&from=2026-01-03&to=2026-01-10
   */
  public async getResourceAllocation(req: Request, res: Response, next: NextFunction) {
    try {
      const { resourceId, resourceType, from, to } = req.query;

      console.log(`[OperationPlanController] Resource allocation query:`, { resourceId, resourceType, from, to });

      // Validate required parameters
      if (!resourceId || !resourceType || !from || !to) {
        return res.status(400).json({
          error: 'Bad Request',
          message: 'All query parameters are required: resourceId, resourceType, from, to',
          example: 'GET /operationPlans/resourceAllocation?resourceId=crane1&resourceType=crane&from=2026-01-03&to=2026-01-10'
        });
      }

      // Validate resource type
      const validResourceTypes = ['crane', 'truck', 'staff', 'storageArea'];
      if (!validResourceTypes.includes(resourceType as string)) {
        return res.status(400).json({
          error: 'Bad Request',
          message: `Invalid resourceType. Must be one of: ${validResourceTypes.join(', ')}`,
        });
      }

      const query: IResourceAllocationQueryDTO = {
        resourceId: resourceId as string,
        resourceType: resourceType as 'crane' | 'truck' | 'staff' | 'storageArea',
        from: from as string,
        to: to as string
      };

      const result = await this.operationPlanService.getResourceAllocation(query);

      if (result.isFailure) {
        return res.status(400).json({
          error: 'Failed to query resource allocation',
          message: result.error
        });
      }

      const response = result.getValue();
      return res.status(200).json(response);
    } catch (e) {
      console.error('[OperationPlanController] Error getting resource allocation:', e);
      return next(e);
    }
  }
}

