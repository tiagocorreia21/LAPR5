import { Request, Response, NextFunction } from 'express';

export default interface IVesselVisitExecutionController {
  createVesselVisitExecution(req: Request, res: Response, next: NextFunction);
  updateVesselVisitExecution(req: Request, res: Response, next: NextFunction);
  getVesselVisitExecution(req: Request, res: Response, next: NextFunction);
  getAllVesselVisitExecutions(req: Request, res: Response, next: NextFunction);
  deleteVesselVisitExecution(req: Request, res: Response, next: NextFunction);
  completeVesselVisitExecution(req: Request, res: Response, next: NextFunction);
  initializeExecutedOperations(req: Request, res: Response, next: NextFunction);
  updateExecutedOperations(req: Request, res: Response, next: NextFunction);
}
