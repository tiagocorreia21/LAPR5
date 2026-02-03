import { Request, Response, NextFunction } from 'express';

export default interface IVesselVisitNotificationController {
  getVesselVisitNotifications(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getVesselVisitNotificationById(req: Request, res: Response, next: NextFunction): Promise<Response>;
}

