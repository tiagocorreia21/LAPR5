import { Request, Response, NextFunction } from 'express';

export default interface IBerthingUpdateController {
  updateBerthing(req: Request, res: Response, next: NextFunction): Promise<Response | void>;
}
