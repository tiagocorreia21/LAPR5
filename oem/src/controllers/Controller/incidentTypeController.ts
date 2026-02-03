import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../../config';

import IIncidentTypeController from '../IControllers/IIncidentTypeController';
import IIncidentTypeService from '../../services/IServices/IIncidentTypeService';
import IIncidentTypeDTO from '../../dto/IIncidentTypeDTO';

import { Result } from '../../core/logic/Result';

@Service()
export default class IncidentTypeController implements IIncidentTypeController {

  constructor(
    @Inject(config.services.incidentType.name) private incidentTypeServiceInstance: IIncidentTypeService
  ) {}

  public async createIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypeOrError = await this.incidentTypeServiceInstance.createIncidentType(
        req.body as IIncidentTypeDTO
      ) as Result<IIncidentTypeDTO>;

      if (incidentTypeOrError.isFailure) {
        return res.status(400).json({ error: incidentTypeOrError.error });
      }

      const incidentTypeDTO = incidentTypeOrError.getValue();
      return res.status(201).json(incidentTypeDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async updateIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypeOrError = await this.incidentTypeServiceInstance.updateIncidentType(
        req.body as IIncidentTypeDTO
      ) as Result<IIncidentTypeDTO>;

      if (incidentTypeOrError.isFailure) {
        return res.status(400).json({ error: incidentTypeOrError.error });
      }

      const incidentTypeDTO = incidentTypeOrError.getValue();
      return res.status(200).json(incidentTypeDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypeOrError = await this.incidentTypeServiceInstance.getIncidentType(
        req.params.code
      ) as Result<IIncidentTypeDTO>;

      if (incidentTypeOrError.isFailure) {
        return res.status(404).json({ error: incidentTypeOrError.error });
      }

      const incidentTypeDTO = incidentTypeOrError.getValue();
      return res.status(200).json(incidentTypeDTO);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getAllIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypesOrError = await this.incidentTypeServiceInstance.getAllIncidentTypes() as Result<IIncidentTypeDTO[]>;

      if (incidentTypesOrError.isFailure) {
        return res.status(404).json({ error: incidentTypesOrError.error });
      }

      const incidentTypeDTOs = incidentTypesOrError.getValue();
      return res.status(200).json(incidentTypeDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentTypesByParent(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypesOrError = await this.incidentTypeServiceInstance.getIncidentTypesByParent(
        req.params.parentId
      ) as Result<IIncidentTypeDTO[]>;

      if (incidentTypesOrError.isFailure) {
        return res.status(404).json({ error: incidentTypesOrError.error });
      }

      const incidentTypeDTOs = incidentTypesOrError.getValue();
      return res.status(200).json(incidentTypeDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getRootIncidentTypes(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const incidentTypesOrError = await this.incidentTypeServiceInstance.getRootIncidentTypes() as Result<IIncidentTypeDTO[]>;

      if (incidentTypesOrError.isFailure) {
        return res.status(404).json({ error: incidentTypesOrError.error });
      }

      const incidentTypeDTOs = incidentTypesOrError.getValue();
      return res.status(200).json(incidentTypeDTOs);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getIncidentTypeHierarchy(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const hierarchyOrError = await this.incidentTypeServiceInstance.getIncidentTypeHierarchy() as Result<any>;

      if (hierarchyOrError.isFailure) {
        return res.status(404).json({ error: hierarchyOrError.error });
      }

      const hierarchy = hierarchyOrError.getValue();
      return res.status(200).json(hierarchy);
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async deleteIncidentType(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const deleteOrError = await this.incidentTypeServiceInstance.deleteIncidentType(
        req.params.code
      ) as Result<void>;

      if (deleteOrError.isFailure) {
        return res.status(400).json({ error: deleteOrError.error });
      }

      return res.status(200).json({ message: 'Incident type deleted successfully' });
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }

  public async getNextCode(req: Request, res: Response, next: NextFunction): Promise<Response> {
    try {
      const codeOrError = await this.incidentTypeServiceInstance.getNextCode() as Result<string>;

      if (codeOrError.isFailure) {
        return res.status(500).json({ error: codeOrError.error });
      }

      return res.status(200).json({ nextCode: codeOrError.getValue() });
    } catch (e) {
      next(e);
      return res.status(500).json({ error: 'Internal server error' });
    }
  }
}

