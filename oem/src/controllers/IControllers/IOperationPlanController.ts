import { Request, Response, NextFunction } from 'express';

export default interface IOperationPlanController {
  /**
   * REFACTORED: Renamed from getOperationPlansByDay to getOperationPlans
   * Get operation plans for a specific day OR date range with optional vessel filtering
   */
  getOperationPlans(req: Request, res: Response, next: NextFunction);

  /**
   * Delete all operation plans for a specific day
   */
  deleteOperationPlansByDay(req: Request, res: Response, next: NextFunction);

  /**
   * Preview operation plans without persisting them
   */
  previewOperationPlans(req: Request, res: Response, next: NextFunction);

  /**
   * Confirm and persist operation plans
   */
  confirmOperationPlans(req: Request, res: Response, next: NextFunction);

  /**
   * Get available scheduling algorithms
   */
  getAvailableAlgorithms(req: Request, res: Response, next: NextFunction);

  /**
   * Get resource allocation for a specific resource in a given period
   */
  getResourceAllocation(req: Request, res: Response, next: NextFunction);

  /**
   * Regenerate operation plans for a specific day (deletes existing + generates new)
   */
  regenerateOperationPlansForDay(req: Request, res: Response, next: NextFunction);

  /**
   * Get VVNs that do not have an operation plan
   */
  getVVNsWithoutPlans(req: Request, res: Response, next: NextFunction);
}
