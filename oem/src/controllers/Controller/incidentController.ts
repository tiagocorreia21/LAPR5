import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../../config';

import IIncidentController from '../IControllers/IIncidentController';
import IIncidentService from '../../services/IServices/IIncidentService';
import IIncidentDTO from '../../dto/IIncidentDTO';

import { Result } from '../../core/logic/Result';

@Service()
export default class IncidentController implements IIncidentController {

  constructor(
    @Inject(config.services.incident.name) private incidentServiceInstance: IIncidentService
  ) {}

  public async createIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentOrError = await this.incidentServiceInstance.createIncident(
        req.body as IIncidentDTO
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(201).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async updateIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentOrError = await this.incidentServiceInstance.updateIncident(
        req.body as IIncidentDTO
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentOrError = await this.incidentServiceInstance.getIncident(
        req.params.identifier
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(404).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getAllIncidents(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getAllIncidents() as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getActiveIncidents(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getActiveIncidents() as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getResolvedIncidents(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getResolvedIncidents() as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsByType(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getIncidentsByType(
        req.params.typeId
      ) as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsBySeverity(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getIncidentsBySeverity(
        req.params.severity
      ) as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsByDateRange(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        return res.status(400).json({ error: 'startDate and endDate query parameters are required' });
      }

      const incidentsOrError = await this.incidentServiceInstance.getIncidentsByDateRange(
        startDate as string,
        endDate as string
      ) as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(400).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsByVVE(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getIncidentsByVVE(
        req.params.vveIdentifier
      ) as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsAffectingOngoing(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getIncidentsAffectingOngoing() as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentsAffectingUpcoming(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentsOrError = await this.incidentServiceInstance.getIncidentsAffectingUpcoming() as Result<IIncidentDTO[]>;

      if (incidentsOrError.isFailure) {
        return res.status(404).json({ error: incidentsOrError.error });
      }

      const incidentDTOs = incidentsOrError.getValue();
      return res.status(200).json(incidentDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async resolveIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const { endTime } = req.body;

      if (!endTime) {
        return res.status(400).json({ error: 'endTime is required' });
      }

      const incidentOrError = await this.incidentServiceInstance.resolveIncident(
        req.params.identifier,
        endTime
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async reopenIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentOrError = await this.incidentServiceInstance.reopenIncident(
        req.params.identifier
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async addAffectedVVE(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const { vveIdentifier } = req.body;

      if (!vveIdentifier) {
        return res.status(400).json({ error: 'vveIdentifier is required' });
      }

      const incidentOrError = await this.incidentServiceInstance.addAffectedVVE(
        req.params.identifier,
        vveIdentifier
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async removeAffectedVVE(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const { vveIdentifier } = req.body;

      if (!vveIdentifier) {
        return res.status(400).json({ error: 'vveIdentifier is required' });
      }

      const incidentOrError = await this.incidentServiceInstance.removeAffectedVVE(
        req.params.identifier,
        vveIdentifier
      ) as Result<IIncidentDTO>;

      if (incidentOrError.isFailure) {
        return res.status(400).json({ error: incidentOrError.error });
      }

      const incidentDTO = incidentOrError.getValue();
      return res.status(200).json(incidentDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async deleteIncident(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const resultOrError = await this.incidentServiceInstance.deleteIncident(
        req.params.identifier
      ) as Result<void>;

      if (resultOrError.isFailure) {
        return res.status(404).json({ error: resultOrError.error });
      }

      return res.status(200).json({ message: 'Incident deleted successfully' });
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getNextIdentifier(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const identifierOrError = await this.incidentServiceInstance.getNextIdentifier() as Result<string>;

      if (identifierOrError.isFailure) {
        return res.status(500).json({ error: identifierOrError.error });
      }

      return res.status(200).json({ nextIdentifier: identifierOrError.getValue() });
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}

