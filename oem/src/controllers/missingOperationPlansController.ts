import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IMissingOperationPlansController from './IControllers/IMissingOperationPlansController';
import IMissingOperationPlansService from '../services/IServices/IMissingOperationPlansService';
import { IVvnWithoutPlanDTO, IRegeneratePlansRequestDTO, IRegeneratePlansResponseDTO } from '../dto/IMissingOperationPlansDTO';
import { Result } from '../core/logic/Result';

@Service()
export default class MissingOperationPlansController implements IMissingOperationPlansController {
  constructor(
    @Inject(config.services.missingOperationPlans.name)
    private missingOperationPlansService: IMissingOperationPlansService,
  ) {}

  /**
   * Get all VVNs without operation plans, optionally filtered by date
   */
  public async getVvnsWithoutPlans(req: Request, res: Response, next: NextFunction) {
    try {
      const { date } = req.query;
      
      const result = await this.missingOperationPlansService.getVvnsWithoutPlans(date as string | undefined);
      
      if (result.isFailure) {
        return res.status(400).json({ message: result.error });
      }
      
      const vvns = result.getValue();
      return res.status(200).json(vvns);
    } catch (e) {
      return next(e);
    }
  }

  /**
   * Get VVNs without plans grouped by date
   */
  public async getVvnsWithoutPlansByDate(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.missingOperationPlansService.getVvnsWithoutPlansByDate();
      
      if (result.isFailure) {
        return res.status(400).json({ message: result.error });
      }
      
      const groupedVvns = result.getValue();
      return res.status(200).json(groupedVvns);
    } catch (e) {
      return next(e);
    }
  }

  /**
   * Regenerate operation plans for a specific date
   */
  public async regeneratePlansForDate(req: Request, res: Response, next: NextFunction) {
    try {
      const requestData = req.body as IRegeneratePlansRequestDTO;
      
      const result = await this.missingOperationPlansService.regeneratePlansForDate(requestData);
      
      if (result.isFailure) {
        return res.status(400).json({ message: result.error });
      }
      
      const response = result.getValue();
      return res.status(200).json(response);
    } catch (e) {
      return next(e);
    }
  }

  /**
   * Get available scheduling algorithms
   */
  public async getAvailableAlgorithms(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await this.missingOperationPlansService.getAvailableAlgorithms();
      
      if (result.isFailure) {
        return res.status(400).json({ message: result.error });
      }
      
      const algorithms = result.getValue();
      return res.status(200).json(algorithms);
    } catch (e) {
      return next(e);
    }
  }
}
