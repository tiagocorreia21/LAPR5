import { Request, Response, NextFunction } from 'express';

export default interface IMissingOperationPlansController {
  getVvnsWithoutPlans(req: Request, res: Response, next: NextFunction);
  getVvnsWithoutPlansByDate(req: Request, res: Response, next: NextFunction);
  regeneratePlansForDate(req: Request, res: Response, next: NextFunction);
  getAvailableAlgorithms(req: Request, res: Response, next: NextFunction);
}
