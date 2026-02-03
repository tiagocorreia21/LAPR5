import { Request, Response, NextFunction } from 'express';
import { Inject, Service } from 'typedi';
import config from "../../../config";

import IComplementaryTaskCategoryController from '../IControllers/IComplementaryTaskCategoryController';
import IComplementaryTaskCategoryService from '../../services/IServices/IComplementaryTaskCategoryService';
import IComplementaryTaskCategoryDTO from '../../dto/IComplementaryTaskCategoryDTO';

import { Result } from "../../core/logic/Result";

@Service()
export default class ComplementaryTaskCategoryController implements IComplementaryTaskCategoryController {

  constructor(
    @Inject(config.services.complementaryTaskCategory.name) private complementaryTaskCategoryServiceInstance : IComplementaryTaskCategoryService
  ) {}

  public async createComplementaryTaskCategory(req: Request, res: Response, next: NextFunction) {

    try {
      console.log('📝 Creating complementary task category with body:', JSON.stringify(req.body, null, 2));
      const complementaryTaskCategoryOrError = await this.complementaryTaskCategoryServiceInstance.createComplementaryTaskCategory(req.body as IComplementaryTaskCategoryDTO) as Result<IComplementaryTaskCategoryDTO>;

      if (complementaryTaskCategoryOrError.isFailure) {
        console.error('❌ Failed to create category:', complementaryTaskCategoryOrError.errorValue());
        return res.status(400).json({ error: complementaryTaskCategoryOrError.errorValue() });
      }

      const complementaryTaskCategoryDTO = complementaryTaskCategoryOrError.getValue();
      console.log('✅ Category created successfully:', complementaryTaskCategoryDTO);
      return res.status(201).json(complementaryTaskCategoryDTO);

    } catch (e) {
      console.error('❌ Exception in createComplementaryTaskCategory:', e);
      if (e.code === 11000) {
        return res.status(409).json({ error: 'A category with this identifier already exists' });
      }
      return res.status(500).json({ error: e.message || 'Internal server error' });
    }
  }

  public async updateComplementaryTaskCategory(req: Request, res: Response, next: NextFunction) {
    try {
      console.log('📝 Updating category:', JSON.stringify(req.body, null, 2));
      
      const complementaryTaskCategoryOrError = await this.complementaryTaskCategoryServiceInstance.updateComplementaryTaskCategory(req.body as IComplementaryTaskCategoryDTO) as Result<IComplementaryTaskCategoryDTO>;

      if (complementaryTaskCategoryOrError.isFailure) {
        const errorMessage = complementaryTaskCategoryOrError.error as any; // could be string or object
        console.error('❌ Failed to update category:', errorMessage);
        if (typeof errorMessage === 'string' && (errorMessage as string).includes('not found')) {
          return res.status(404).json({ error: errorMessage });
        }
        return res.status(400).json({ error: (typeof errorMessage === 'string' ? errorMessage : 'Failed to update category') });
      }

      const complementaryTaskCategoryDTO = complementaryTaskCategoryOrError.getValue();
      console.log('✅ Category updated successfully:', complementaryTaskCategoryDTO.identifier);
      return res.status(201).json(complementaryTaskCategoryDTO);

    } catch (e) {
      console.error('❌ Exception updating category:', e);
      if (e.code === 11000) {
        return res.status(409).json({ error: 'A category with this identifier already exists' });
      }
      return res.status(500).json({ error: e.message || 'Internal server error' });
    }
  }

  public async patchComplementaryTaskCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const identifier = req.params.id;
      console.log('📝 PATCH updating category:', identifier, JSON.stringify(req.body, null, 2));
      
      // Get the existing category first
      const existingCategoryResult = await this.complementaryTaskCategoryServiceInstance.getComplementaryTaskCategory(identifier) as Result<IComplementaryTaskCategoryDTO>;
      
      if (existingCategoryResult.isFailure) {
        console.error('❌ Category not found:', identifier);
        return res.status(404).json({ error: 'Category not found' });
      }

      const existingCategory = existingCategoryResult.getValue();
      
      // Merge existing data with updates
      const updateDTO: IComplementaryTaskCategoryDTO = {
        identifier: identifier,
        name: req.body.name ?? existingCategory.name,
        description: req.body.description ?? existingCategory.description,
        duration: req.body.duration ?? existingCategory.duration
      };

      const complementaryTaskCategoryOrError = await this.complementaryTaskCategoryServiceInstance.updateComplementaryTaskCategory(updateDTO) as Result<IComplementaryTaskCategoryDTO>;

      if (complementaryTaskCategoryOrError.isFailure) {
        const errorMessage = complementaryTaskCategoryOrError.errorValue();
        console.error('❌ Failed to update category:', errorMessage);
        return res.status(400).json({ error: errorMessage || 'Failed to update category' });
      }

      const complementaryTaskCategoryDTO = complementaryTaskCategoryOrError.getValue();
      console.log('✅ Category patched successfully:', complementaryTaskCategoryDTO.identifier);
      return res.status(200).json(complementaryTaskCategoryDTO);

    } catch (e) {
      console.error('❌ Exception patching category:', e);
      if (e.code === 11000) {
        return res.status(409).json({ error: 'A category with this identifier already exists' });
      }
      return res.status(500).json({ error: e.message || 'Internal server error' });
    }
  }

  public async getComplementaryTaskCategory(req: Request, res: Response, next: NextFunction) {

    try {
      const complementaryTaskCategoryOrError = await this.complementaryTaskCategoryServiceInstance.getComplementaryTaskCategory(req.params.id) as Result<IComplementaryTaskCategoryDTO>;

      if (complementaryTaskCategoryOrError.isFailure) {
        return res.status(404).send();
      }

      const complementaryTaskCategoryDTO = complementaryTaskCategoryOrError.getValue();
      return res.status(200).json(complementaryTaskCategoryDTO);

    } catch (e) {
      return next(e);
    }
  }

  public async getComplementaryTaskCategories(req: Request, res: Response, next: NextFunction) {

    try {
      console.log('📡 Controller: Fetching all complementary task categories...');
      const complementaryTaskCategoriesOrError = await this.complementaryTaskCategoryServiceInstance.getComplementaryTaskCategories() as Result<IComplementaryTaskCategoryDTO[]>;

      if (complementaryTaskCategoriesOrError.isFailure) {
        console.error('❌ Controller: Failed to fetch categories:', complementaryTaskCategoriesOrError.error);
        return res.status(404).send();
      }

      const complementaryTaskCategoryDTOs = complementaryTaskCategoriesOrError.getValue();
      console.log('✅ Controller: Returning', complementaryTaskCategoryDTOs.length, 'categories');
      return res.status(200).json(complementaryTaskCategoryDTOs);

    } catch (e) {
      console.error('❌ Controller: Exception fetching categories:', e);
      return next(e);
    }
  }

  public async deleteComplementaryTaskCategory(req: Request, res: Response, next: NextFunction) {

    try {
      const complementaryTaskCategoryOrError = await this.complementaryTaskCategoryServiceInstance.deleteComplementaryTaskCategory(req.params.id) as Result<IComplementaryTaskCategoryDTO>;

      if (complementaryTaskCategoryOrError.isFailure) {
        return res.status(404).send();
      }

      return res.status(200).send();

    } catch (e) {
      return next(e);
    }
  }

}
