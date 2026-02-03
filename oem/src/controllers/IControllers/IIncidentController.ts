import { Request, Response, NextFunction } from 'express';

export default interface IIncidentController {
  createIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  updateIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getAllIncidents(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getActiveIncidents(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getResolvedIncidents(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsByType(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsBySeverity(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsByDateRange(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsByVVE(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsAffectingOngoing(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getIncidentsAffectingUpcoming(req: Request, res: Response, next: NextFunction): Promise<Response>;
  resolveIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  reopenIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  addAffectedVVE(req: Request, res: Response, next: NextFunction): Promise<Response>;
  removeAffectedVVE(req: Request, res: Response, next: NextFunction): Promise<Response>;
  deleteIncident(req: Request, res: Response, next: NextFunction): Promise<Response>;
  getNextIdentifier(req: Request, res: Response, next: NextFunction): Promise<Response>;
}

