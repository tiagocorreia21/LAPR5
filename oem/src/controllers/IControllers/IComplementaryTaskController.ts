import { Request, Response, NextFunction } from 'express';

export default interface IComplementaryTaskController {

  createComplementaryTask(req: Request, res: Response, next: NextFunction);

  updateComplementaryTask(req: Request, res: Response, next: NextFunction);

  getComplementaryTask(req: Request, res: Response, next: NextFunction);

  getComplementaryTasks(req: Request, res: Response, next: NextFunction);

  deleteComplementaryTask(req: Request, res: Response, next: NextFunction);
}
