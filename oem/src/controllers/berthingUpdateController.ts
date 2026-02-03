import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IBerthingUpdateController from './IControllers/IBerthingUpdateController';
import IVesselVisitExecutionService from '../services/IServices/IVesselVisitExecutionService';
import { IBerthingUpdateDTO } from '../dto/IBerthingUpdateDTO';
import { Result } from '../core/logic/Result';
import { IVesselVisitExecutionDTO } from '../dto/IVesselVisitExecutionDTO';

/**
 * Controller for US 4.1.8 - Update VVE Berthing Information
 */
@Service()
export default class BerthingUpdateController implements IBerthingUpdateController {
  constructor(
    @Inject(config.services.vesselVisitExecution.name)
    private vveService: IVesselVisitExecutionService,
  ) {}

  /**
   * PUT /vesselVisitExecutions/:identifier/berthing
   * Update the actual berth time and dock for an in-progress VVE
   */
  public async updateBerthing(req: Request, res: Response, next: NextFunction): Promise<Response | void> {
    try {
      const { identifier } = req.params;
      const berthingData: IBerthingUpdateDTO = req.body;

      // Extract userId from authenticated user (set by auth middleware)
      const userId = (req as any).auth?.sub || 'UNKNOWN_USER';

      // Validate request body
      if (!berthingData.actualBerthTime) {
        return res.status(400).json({
          error: 'ValidationError',
          message: 'actualBerthTime is required',
        });
      }

      if (!berthingData.actualDockId) {
        return res.status(400).json({
          error: 'ValidationError',
          message: 'actualDockId is required',
        });
      }

      // Call service to update berthing
      const result: Result<IVesselVisitExecutionDTO> = await this.vveService.updateBerthing(
        identifier,
        berthingData,
        userId,
      );

      if (result.isFailure) {
        const error = result.error;
        const errorMessage = typeof error === 'string' ? error : 'Unknown error';

        // Map errors to appropriate HTTP status codes
        if (errorMessage.includes('not found')) {
          return res.status(404).json({
            error: 'VesselVisitExecutionNotFound',
            message: errorMessage,
          });
        }

        if (errorMessage.includes('status') || errorMessage.includes('IN_PROGRESS')) {
          return res.status(400).json({
            error: 'InvalidStatus',
            message: errorMessage,
          });
        }

        if (errorMessage.includes('does not exist in port facilities')) {
          return res.status(422).json({
            error: 'DockNotFound',
            message: errorMessage,
            details: {
              dockId: berthingData.actualDockId,
              validationSource: 'PortFacilitiesService',
            },
          });
        }

        if (errorMessage.includes('before actual arrival time') || errorMessage.includes('Invalid berth time')) {
          return res.status(422).json({
            error: 'InvalidBerthTime',
            message: errorMessage,
          });
        }

        if (errorMessage.includes('service is temporarily unavailable')) {
          return res.status(503).json({
            error: 'DockValidationUnavailable',
            message: errorMessage,
          });
        }

        // Generic bad request for other validation errors
        return res.status(400).json({
          error: 'BadRequest',
          message: errorMessage,
        });
      }

      // Success - return updated VVE
      const vveDTO = result.getValue();
      return res.status(200).json(vveDTO);
    } catch (e) {
      console.error('[BerthingUpdateController] Error:', e);
      return next(e);
    }
  }
}
