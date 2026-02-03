import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';

import { Container } from 'typedi';
import IComplementaryTaskCategoryController from '../../controllers/IControllers/IComplementaryTaskCategoryController';

import config from "../../../config";

const route = Router();

export default (app: Router) => {
  app.use('/complementaryTaskCategories', route);

  const ctrl = Container.get(config.controllers.complementaryTaskCategory.name) as IComplementaryTaskCategoryController;

  /**
   * @swagger
   * /complementaryTaskCategories:
   *   post:
   *     summary: Create a new complementary task category
   *     tags: [Complementary Task Categories]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - name
   *               - description
   *               - duration
   *             properties:
   *               name:
   *                 type: string
   *                 description: The category name
   *               description:
   *                 type: string
   *                 description: The category description
   *               duration:
   *                 type: number
   *                 description: The default duration in minutes
   *     responses:
   *       201:
   *         description: Complementary task category created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTaskCategory'
   *       400:
   *         description: Bad request
   *       500:
   *         description: Internal server error
   */
  route.post('',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        name: Joi.string().required(),
        description: Joi.string().required(),
        duration: Joi.number().positive().required()
      })
    }),
    (req, res, next) => ctrl.createComplementaryTaskCategory(req, res, next) );

  /**
   * @swagger
   * /complementaryTaskCategories:
   *   put:
   *     summary: Update an existing complementary task category
   *     tags: [Complementary Task Categories]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - identifier
   *               - name
   *               - description
   *               - duration
   *             properties:
   *               identifier:
   *                 type: string
   *                 description: The category identifier
   *               name:
   *                 type: string
   *                 description: The category name
   *               description:
   *                 type: string
   *                 description: The category description
   *               duration:
   *                 type: number
   *                 description: The default duration in minutes
   *     responses:
   *       201:
   *         description: Complementary task category updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTaskCategory'
   *       400:
   *         description: Bad request
   *       404:
   *         description: Complementary task category not found
   *       500:
   *         description: Internal server error
   */
  route.put('',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        name: Joi.string().required(),
        description: Joi.string().required(),
        duration: Joi.number().positive().required()
      }),
    }),
    (req, res, next) => ctrl.updateComplementaryTaskCategory(req, res, next) );

  /**
   * @swagger
   * /complementaryTaskCategories/{id}:
   *   patch:
   *     summary: Partially update a complementary task category
   *     tags: [Complementary Task Categories]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The category identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               name:
   *                 type: string
   *               description:
   *                 type: string
   *               duration:
   *                 type: number
   *     responses:
   *       200:
   *         description: Complementary task category updated successfully
   *       400:
   *         description: Bad request
   *       404:
   *         description: Complementary task category not found
   *       500:
   *         description: Internal server error
   */
  route.patch('/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        name: Joi.string().optional(),
        description: Joi.string().optional(),
        duration: Joi.number().positive().optional()
      }),
    }),
    (req, res, next) => ctrl.patchComplementaryTaskCategory(req, res, next) );

  /**
   * @swagger
   * /complementaryTaskCategories:
   *   get:
   *     summary: Get all complementary task categories
   *     tags: [Complementary Task Categories]
   *     responses:
   *       200:
   *         description: List of complementary task categories retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/ComplementaryTaskCategory'
   *       500:
   *         description: Internal server error
   */
  route.get('',
    (req, res, next) => ctrl.getComplementaryTaskCategories(req, res, next) );

  /**
   * @swagger
   * /complementaryTaskCategories/{id}:
   *   get:
   *     summary: Get a complementary task category by ID
   *     tags: [Complementary Task Categories]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The category ID
   *     responses:
   *       200:
   *         description: Complementary task category retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTaskCategory'
   *       404:
   *         description: Complementary task category not found
   *       500:
   *         description: Internal server error
   */
  route.get('/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required()
      })
    }),
    (req, res, next) => ctrl.getComplementaryTaskCategory(req, res, next) );

  /**
   * @swagger
   * /complementaryTaskCategories/{id}:
   *   delete:
   *     summary: Delete a complementary task category by identifier
   *     tags: [Complementary Task Categories]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The category identifier
   *     responses:
   *       200:
   *         description: Complementary task category deleted successfully
   *       404:
   *         description: Complementary task category not found
   *       500:
   *         description: Internal server error
   */
  route.delete('/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required()
      })
    }),
    (req, res, next) => ctrl.deleteComplementaryTaskCategory(req, res, next) );
};
