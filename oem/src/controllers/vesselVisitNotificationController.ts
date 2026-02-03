import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IVesselVisitNotificationController from './IControllers/IVesselVisitNotificationController';
import IVesselVisitNotificationService from '../services/IServices/IVesselVisitNotificationService';
import { IVVNQueryParams } from '../dto/IVesselVisitNotificationDTO';

@Service()
export default class VesselVisitNotificationController implements IVesselVisitNotificationController {
  constructor(
    @Inject(config.services.vesselVisitNotification.name) private vesselVisitNotificationServiceInstance: IVesselVisitNotificationService
  ) {}

  public async getVesselVisitNotifications(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      //  Se targetDay for fornecido, filtra VVNs por esse dia específico
      const targetDay = req.query.targetDay as string;
      
      const params: IVVNQueryParams = {
        status: req.query.status as string,
        startDate: req.query.startDate as string,
        endDate: req.query.endDate as string,
        targetDay: targetDay //  Passa targetDay para o service
      };

      const vesselVisitNotificationsOrError = await this.vesselVisitNotificationServiceInstance.getVesselVisitNotifications(params);

      if (vesselVisitNotificationsOrError.isFailure) {
        return res.status(400).json({ 
          error: vesselVisitNotificationsOrError.errorValue() 
        });
      }

      const vesselVisitNotificationsDTO = vesselVisitNotificationsOrError.getValue();
      return res.status(200).json(vesselVisitNotificationsDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getVesselVisitNotificationById(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const vesselVisitNotificationOrError = await this.vesselVisitNotificationServiceInstance.getVesselVisitNotificationById(req.params.id);

      if (vesselVisitNotificationOrError.isFailure) {
        const errorMessage = vesselVisitNotificationOrError.errorValue() as unknown as string;
        const statusCode = errorMessage.includes('not found') ? 404 : 400;
        return res.status(statusCode).json({ 
          error: errorMessage 
        });
      }

      const vesselVisitNotificationDTO = vesselVisitNotificationOrError.getValue();
      return res.status(200).json(vesselVisitNotificationDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}

