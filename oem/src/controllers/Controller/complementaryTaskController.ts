import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from "../../../config";

import IComplementaryTaskController from '../IControllers/IComplementaryTaskController';
import IComplementaryTaskService from '../../services/IServices/IComplementaryTaskService';
import { IComplementaryTaskDTO } from '../../dto/IComplementaryTaskDTO';

import { Result } from "../../core/logic/Result";

@Service()
export default class ComplementaryTaskController implements IComplementaryTaskController {

  constructor(
    @Inject(config.services.complementaryTask.name) private complementaryTaskServiceInstance : IComplementaryTaskService
  ) {}

  public async createComplementaryTask(req: Request, res: Response, next: NextFunction) {

    try {

      const complementaryTaskOrError = await this.complementaryTaskServiceInstance.createComplementaryTask(req.body as IComplementaryTaskDTO) as Result<IComplementaryTaskDTO>;

      if (complementaryTaskOrError.isFailure) {
        return res.status(400).json({ error: complementaryTaskOrError.errorValue() });
      }

      const complementaryTaskDTO = complementaryTaskOrError.getValue();
      return res.status(201).json(complementaryTaskDTO);

    } catch (e) {
      console.error('Error creating complementary task:', e);
      if (e.code === 11000) {
        return res.status(409).json({ error: 'A task with this identifier already exists' });
      }
      return res.status(500).json({ error: e.message || 'Internal server error' });
    }
  }

  public async updateComplementaryTask(req: Request, res: Response, next: NextFunction) {

    try {

      const complementaryTaskOrError = await this.complementaryTaskServiceInstance.updateComplementaryTask(req.body as IComplementaryTaskDTO) as Result<IComplementaryTaskDTO>;

      if (complementaryTaskOrError.isFailure) {
        return res.status(404).send();
      }

      const complementaryTaskDTO = complementaryTaskOrError.getValue();

      return res.status(201).json(complementaryTaskDTO);

    } catch (e) {
      return next(e);
    }
  }

  public async getComplementaryTask(req: Request, res: Response, next: NextFunction) {

    try {

      const complementaryTaskOrError = await this.complementaryTaskServiceInstance.getComplementaryTask(req.params.id) as Result<IComplementaryTaskDTO>;

      if (complementaryTaskOrError.isFailure) {
        return res.status(404).send();
      }

      const complementaryTaskDTO = complementaryTaskOrError.getValue();

      return res.status(200).json(complementaryTaskDTO);

    } catch (e) {
      return next(e);
    }
  }

  public async getComplementaryTasks(req: Request, res: Response, next: NextFunction) {

    try {

      const complementaryTasksOrError = await this.complementaryTaskServiceInstance.getComplementaryTasks() as Result<IComplementaryTaskDTO[]>;

      if (complementaryTasksOrError.isFailure) {
        return res.status(404).send();
      }

      const complementaryTaskDTOs = complementaryTasksOrError.getValue();

      return res.status(200).json(complementaryTaskDTOs);

    } catch (e) {
      return next(e);
    }
  }

  public async deleteComplementaryTask(req: Request, res: Response, next: NextFunction) {

    try {

      const complementaryTaskOrError = await this.complementaryTaskServiceInstance.deleteComplementaryTask(req.params.id) as Result<IComplementaryTaskDTO>;

      if (complementaryTaskOrError.isFailure) {
        return res.status(404).send();
      }

      return res.status(200).send();

    } catch (e) {
      return next(e);
    }
  }

}
