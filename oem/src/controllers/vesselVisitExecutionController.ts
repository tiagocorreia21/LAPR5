import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from '../../config';
import IVesselVisitExecutionController from './IControllers/IVesselVisitExecutionController';
import IVesselVisitExecutionService from '../services/IServices/IVesselVisitExecutionService';
import { IVesselVisitExecutionDTO } from '../dto/IVesselVisitExecutionDTO';
import { Result } from '../core/logic/Result';
import { IUpdateExecutedOperationsRequestDTO, IUpdateExecutedOperationsResponseDTO } from '../dto/IExecutedOperationDTO';

@Service()
export default class VesselVisitExecutionController implements IVesselVisitExecutionController {
  constructor(
    @Inject(config.services.vesselVisitExecution.name)
    private vveService: IVesselVisitExecutionService,
  ) {}

  public async createVesselVisitExecution(req: Request, res: Response, next: NextFunction) {

    try {
      // Validate required fields (identifier is now optional and will be auto-generated)
      const missingFields: string[] = [];
      
      if (!req.body.vvnId) {
        missingFields.push('vvnId');
      }
      
      if (missingFields.length > 0) {
        return res.status(400).json({ 
          message: `Validation failed: Missing required fields: ${missingFields.join(', ')}`,
          missingFields: missingFields
        });
      }

      // Set default creatorUserId if not provided
      const requestBody = {
        ...req.body,
        creatorUserId: req.body.creatorUserId || 'system',
        vesselIdentifier: req.body.vesselIdentifier || 'UNKNOWN'
      };

      const vveOrError = (await this.vveService.createVesselVisitExecution(
        requestBody as IVesselVisitExecutionDTO,
      )) as Result<IVesselVisitExecutionDTO>;

      if (vveOrError.isFailure) {
        const errorMessage = vveOrError.error;
        // Return 409 for duplicate identifier
        if (typeof errorMessage === 'string' && errorMessage.includes('already exists')) {
          return res.status(409).json({ message: errorMessage });
        }
        // Return 404 if VVN not found
        if (typeof errorMessage === 'string' && errorMessage.includes('VVN not found')) {
          return res.status(404).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      const vveDTO = vveOrError.getValue();
      return res.status(201).json(vveDTO);
    } catch (e) {
      return next(e);
    }
  }

  public async updateVesselVisitExecution(req: Request, res: Response, next: NextFunction) {

    try {
      const vveOrError = (await this.vveService.updateVesselVisitExecution(
        req.body as IVesselVisitExecutionDTO,
      )) as Result<IVesselVisitExecutionDTO>;

      if (vveOrError.isFailure) {
        return res.status(404).json({ error: vveOrError.errorValue() });
      }

      const vveDTO = vveOrError.getValue();
      return res.status(200).json(vveDTO);

    } catch (e) {
      return next(e);
    }
  }

  public async getVesselVisitExecution(req: Request, res: Response, next: NextFunction) {

    try {
      const vveOrError = (await this.vveService.getVesselVisitExecution(req.params.identifier)) as Result<
        IVesselVisitExecutionDTO
      >;

      if (vveOrError.isFailure) {
        const errorMessage = vveOrError.error;
        // Return 404 for not found, 400 for validation errors
        if (typeof errorMessage === 'string' && errorMessage === 'Vessel visit execution not found') {
          return res.status(404).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      const vveDTO = vveOrError.getValue();
      return res.status(200).json(vveDTO);

    } catch (e) {
      return next(e);
    }
  }

  public async getAllVesselVisitExecutions(req: Request, res: Response, next: NextFunction) {
    try {
      // Extract filter parameters from query string
      const filters = {
        dateFrom: req.query.dateFrom as string | undefined,
        dateTo: req.query.dateTo as string | undefined,
        vvnId: req.query.vvnId as string | undefined,
        status: req.query.status as string | undefined,
      };
      
      // Remove undefined values
      const activeFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, value]) => value !== undefined)
      );
      
      const vvesOrError = (await this.vveService.getAllVesselVisitExecutions(
        Object.keys(activeFilters).length > 0 ? activeFilters : undefined
      )) as Result<IVesselVisitExecutionDTO[]>;

      if (vvesOrError.isFailure) {
        return res.status(400).json({ message: vvesOrError.error });
      }

      const vvesDTO = vvesOrError.getValue();
      return res.status(200).json(vvesDTO);
    } catch (e) {
      return next(e);
    }
  }

  public async deleteVesselVisitExecution(req: Request, res: Response, next: NextFunction) {

    try {
      const result = await this.vveService.deleteVesselVisitExecution(req.params.identifier);

      if (result.isFailure) {
        const errorMessage = result.error;
        // Return 404 for not found, 400 for validation errors
        if (typeof errorMessage === 'string' && errorMessage === 'Vessel visit execution not found') {
          return res.status(404).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      return res.status(204).send();

    } catch (e) {
      return next(e);
    }
  }

  public async completeVesselVisitExecution(req: Request, res: Response, next: NextFunction) {

    try {

      const vveOrError = await this.vveService.completeVesselVisitExecution(
        req.params.identifier,
        req.body.actualUnberth,
        req.body.actualDeparture,
      );

      if (vveOrError.isFailure) {

        const errorMessage = vveOrError.error;
        // Return 404 for not found, 400 for validation errors
        if (typeof errorMessage === 'string' && errorMessage === 'Vessel visit execution not found') {
          return res.status(404).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      const vveDTO = vveOrError.getValue();
      return res.status(200).json(vveDTO);

    } catch (e) {
      return next(e);
    }
  }

  /**
   * US 4.1.9 - Initialize executed operations from operation plan
   * POST /vesselVisitExecutions/:identifier/operations/initialize
   */
  public async initializeExecutedOperations(req: Request, res: Response, next: NextFunction) {
    try {
      const { identifier } = req.params;
      const { operationPlanId } = req.body;

      if (!operationPlanId) {
        return res.status(400).json({ message: 'Operation plan ID is required' });
      }

      const vveOrError = await this.vveService.initializeExecutedOperationsFromPlan(
        identifier,
        operationPlanId
      );

      if (vveOrError.isFailure) {
        const errorMessage = vveOrError.error;
        if (typeof errorMessage === 'string' && errorMessage.includes('not found')) {
          return res.status(404).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      const vveDTO = vveOrError.getValue();
      return res.status(200).json(vveDTO);

    } catch (e) {
      return next(e);
    }
  }

  /**
   * US 4.1.9 - Update executed operations with actual execution data
   * PUT /vesselVisitExecutions/:identifier/operations
   */
  public async updateExecutedOperations(req: Request, res: Response, next: NextFunction) {
    try {
      const { identifier } = req.params;
      
      // Validate request body
      if (!req.body.operatorId) {
        return res.status(400).json({ message: 'Operator ID is required' });
      }

      if (!req.body.operations || !Array.isArray(req.body.operations) || req.body.operations.length === 0) {
        return res.status(400).json({ message: 'Operations array is required and must not be empty' });
      }

      const request: IUpdateExecutedOperationsRequestDTO = {
        identifier,
        operatorId: req.body.operatorId,
        operations: req.body.operations,
      };

      const resultOrError = await this.vveService.updateExecutedOperations(request) as Result<IUpdateExecutedOperationsResponseDTO>;

      if (resultOrError.isFailure) {
        const errorMessage = resultOrError.error;
        if (typeof errorMessage === 'string' && errorMessage.includes('not found')) {
          return res.status(404).json({ message: errorMessage });
        }
        if (typeof errorMessage === 'string' && 
            (errorMessage.includes('completed') || errorMessage.includes('cancelled'))) {
          return res.status(409).json({ message: errorMessage });
        }
        return res.status(400).json({ message: errorMessage });
      }

      const response = resultOrError.getValue();
      return res.status(200).json(response);

    } catch (e) {
      return next(e);
    }
  }
}
