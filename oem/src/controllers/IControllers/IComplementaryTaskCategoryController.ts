import { Request, Response, NextFunction } from 'express';

export default interface IComplementaryTaskCategoryController {

  createComplementaryTaskCategory(req: Request, res: Response, next: NextFunction);

  updateComplementaryTaskCategory(req: Request, res: Response, next: NextFunction);

  patchComplementaryTaskCategory(req: Request, res: Response, next: NextFunction);

  getComplementaryTaskCategory(req: Request, res: Response, next: NextFunction);

  getComplementaryTaskCategories(req: Request, res: Response, next: NextFunction);

  deleteComplementaryTaskCategory(req: Request, res: Response, next: NextFunction);
}

