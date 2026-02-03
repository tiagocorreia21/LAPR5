import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';

import { Container } from 'typedi';
import IComplementaryTaskController from '../../controllers/IControllers/IComplementaryTaskController';

import config from "../../../config";

const route = Router();

export default (app: Router) => {
  app.use('/complementaryTasks', route);

  const ctrl = Container.get(config.controllers.complementaryTask.name) as IComplementaryTaskController;

  /**
   * @swagger
   * /complementaryTasks:
   *   post:
   *     summary: Create a new complementary task
   *     tags: [Complementary Tasks]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - responsibleTeam
   *             properties:
   *               responsibleTeam:
   *                 type: string
   *                 description: The responsible team name
   *     responses:
   *       201:
   *         description: Complementary task created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTask'
   *       400:
   *         description: Bad request
   *       500:
   *         description: Internal server error
   */
  route.post('',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        responsibleTeam: Joi.string().required(),
        categoryId: Joi.string().required(),
        mode: Joi.string().valid('PARALLEL', 'BLOCKING').required(),
        status: Joi.string().valid('ONGOING', 'COMPLETED').required(),
        vesselVisitId: Joi.string().optional(),
        startTime: Joi.string().optional(),
        endTime: Joi.string().optional(),
        notes: Joi.string().optional()
      })
    }),
    (req, res, next) => ctrl.createComplementaryTask(req, res, next) );

  /**
   * @swagger
   * /complementaryTasks:
   *   put:
   *     summary: Update an existing complementary task
   *     tags: [Complementary Tasks]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - id
   *               - responsibleTeam
   *               - categoryId
   *               - mode
   *               - status
   *             properties:
   *               id:
   *                 type: string
   *                 description: The complementary task ID
   *                 example: "507f1f77bcf86cd799439011"
   *               responsibleTeam:
   *                 type: string
   *                 description: The responsible team name
   *                 example: "Operations Team"
   *               categoryId:
   *                 type: string
   *                 description: The ID of the complementary task category
   *                 example: "507f1f77bcf86cd799439012"
   *               mode:
   *                 type: string
   *                 enum: [PARALLEL, BLOCKING]
   *                 description: The execution mode of the task
   *                 example: "BLOCKING"
   *               status:
   *                 type: string
   *                 enum: [ONGOING, COMPLETED]
   *                 description: The current status of the task
   *                 example: "COMPLETED"
   *     responses:
   *       201:
   *         description: Complementary task updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTask'
   *       400:
   *         description: Bad request
   *       404:
   *         description: Complementary task not found
   *       500:
   *         description: Internal server error
   */
  route.put('',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        responsibleTeam: Joi.string().required(),
        categoryId: Joi.string().required(),
        mode: Joi.string().valid('PARALLEL', 'BLOCKING').required(),
        status: Joi.string().valid('ONGOING', 'COMPLETED').required()
      }),
    }),
    (req, res, next) => ctrl.updateComplementaryTask(req, res, next) );

  /**
   * @swagger
   * /complementaryTasks/{id}:
   *   get:
   *     summary: Get a complementary task by ID
   *     tags: [Complementary Tasks]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The complementary task ID
   *     responses:
   *       200:
   *         description: Complementary task retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/ComplementaryTask'
   *       404:
   *         description: Complementary task not found
   *       500:
   *         description: Internal server error
   */
  route.get('/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required()
      })
    }),
    (req, res, next) => ctrl.getComplementaryTask(req, res, next) );

  /**
   * @swagger
   * /complementaryTasks:
   *   get:
   *     summary: Get all complementary tasks
   *     tags: [Complementary Tasks]
   *     responses:
   *       200:
   *         description: List of complementary tasks retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/ComplementaryTask'
   *       500:
   *         description: Internal server error
   */
  route.get('',
    (req, res, next) => ctrl.getComplementaryTasks(req, res, next) );

  /**
   * @swagger
   * /complementaryTasks/{id}:
   *   delete:
   *     summary: Delete a complementary task by identifier
   *     tags: [Complementary Tasks]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The task identifier
   *         example: "TASK-001"
   *     responses:
   *       200:
   *         description: Complementary task deleted successfully
   *       404:
   *         description: Complementary task not found
   *       500:
   *         description: Internal server error
   */
  route.delete('/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required()
      })
    }),
    (req, res, next) => ctrl.deleteComplementaryTask(req, res, next) );
};

