import { Request, Response, NextFunction } from 'express';

export default interface IIncidentTypeController {
  createIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
  updateIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getAllIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentTypesByParent(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getRootIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentTypeHierarchy(req: Request, res: Response, next: NextFunction): Promise<Response>;
  deleteIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getNextCode(req: Request, res: Response, next: NextFunction): Promise<Response>;
}

