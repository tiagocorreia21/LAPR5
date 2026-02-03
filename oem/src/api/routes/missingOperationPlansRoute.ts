import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IMissingOperationPlansController from '../../controllers/IControllers/IMissingOperationPlansController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/missingOperationPlans', route);

  const ctrl = Container.get(config.controllers.missingOperationPlans.name) as IMissingOperationPlansController;

  /**
   * @swagger
   * /missingOperationPlans:
   *   get:
   *     summary: Get all VVNs without operation plans
   *     description: Returns all Vessel Visit Notifications that do not yet have an Operation Plan, optionally filtered by date
   *     tags: [Missing Operation Plans]
   *     parameters:
   *       - in: query
   *         name: date
   *         schema:
   *           type: string
   *           format: date
   *         description: Filter by estimated arrival date (YYYY-MM-DD)
   *         example: "2025-01-15"
   *     responses:
   *       200:
   *         description: List of VVNs without operation plans
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/VvnWithoutPlan'
   *       400:
   *         description: Bad request
   */
  route.get(
    '',
    celebrate({
      query: Joi.object({
        date: Joi.string().isoDate().optional(),
      }),
    }),
    (req, res, next) => ctrl.getVvnsWithoutPlans(req, res, next),
  );

  /**
   * @swagger
   * /missingOperationPlans/by-date:
   *   get:
   *     summary: Get VVNs without operation plans grouped by date
   *     description: Returns VVNs without operation plans organized by estimated arrival date
   *     tags: [Missing Operation Plans]
   *     responses:
   *       200:
   *         description: VVNs grouped by date
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: object
   *                 properties:
   *                   date:
   *                     type: string
   *                     format: date
   *                     example: "2025-01-15"
   *                   vvns:
   *                     type: array
   *                     items:
   *                       $ref: '#/components/schemas/VvnWithoutPlan'
   *       400:
   *         description: Bad request
   */
  route.get(
    '/by-date',
    (req, res, next) => ctrl.getVvnsWithoutPlansByDate(req, res, next),
  );

  /**
   * @swagger
   * /missingOperationPlans/algorithms:
   *   get:
   *     summary: Get available scheduling algorithms
   *     description: Returns a list of available algorithms that can be used for operation plan generation
   *     tags: [Missing Operation Plans]
   *     responses:
   *       200:
   *         description: List of available algorithms
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: string
   *               example: ["Genetic Algorithm", "Greedy Algorithm", "FIFO (First In, First Out)"]
   *       400:
   *         description: Bad request
   */
  route.get(
    '/algorithms',
    (req, res, next) => ctrl.getAvailableAlgorithms(req, res, next),
  );

  /**
   * @swagger
   * /missingOperationPlans/regenerate:
   *   post:
   *     summary: Regenerate operation plans for a specific date
   *     description: Triggers the regeneration of operation plans for all VVNs on a specific date using the selected algorithm
   *     tags: [Missing Operation Plans]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/RegeneratePlansRequest'
   *     responses:
   *       200:
   *         description: Plans regenerated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/RegeneratePlansResponse'
   *       400:
   *         description: Bad request
   */
  route.post(
    '/regenerate',
    celebrate({
      body: Joi.object({
        date: Joi.string().isoDate().required(),
        algorithm: Joi.string().required(),
        author: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.regeneratePlansForDate(req, res, next),
  );
};

/**
 * @swagger
 * components:
 *   schemas:
 *     VvnWithoutPlan:
 *       type: object
 *       properties:
 *         vvnId:
 *           type: string
 *           description: Vessel Visit Notification ID
 *           example: "VVN-2025-001"
 *         vesselName:
 *           type: string
 *           description: Name of the vessel
 *           example: "MSC Hamburg"
 *         vesselType:
 *           type: string
 *           description: Type of the vessel
 *           example: "Container Ship"
 *         vesselIMO:
 *           type: string
 *           description: IMO number of the vessel
 *           example: "IMO1234567"
 *         estimatedArrival:
 *           type: string
 *           format: date-time
 *           description: Estimated arrival date and time
 *           example: "2025-01-15T08:00:00Z"
 *         estimatedDeparture:
 *           type: string
 *           format: date-time
 *           description: Estimated departure date and time
 *           example: "2025-01-16T14:00:00Z"
 *         assignedDock:
 *           type: string
 *           description: Assigned dock identifier
 *           example: "Dock-3"
 *         cargo:
 *           type: string
 *           description: Type of cargo
 *           example: "General Cargo"
 *         submittedBy:
 *           type: string
 *           description: Who submitted the VVN
 *           example: "Shipping Agent"
 *         submittedDate:
 *           type: string
 *           format: date-time
 *           description: Date the VVN was submitted
 *           example: "2025-01-10T10:30:00Z"
 *         status:
 *           type: string
 *           description: Current status of the VVN
 *           example: "PENDING"
 *     RegeneratePlansRequest:
 *       type: object
 *       required:
 *         - date
 *         - algorithm
 *         - author
 *       properties:
 *         date:
 *           type: string
 *           format: date
 *           description: Date for which to regenerate plans (YYYY-MM-DD)
 *           example: "2025-01-15"
 *         algorithm:
 *           type: string
 *           description: Algorithm to use for plan generation
 *           example: "Genetic Algorithm"
 *         author:
 *           type: string
 *           description: Username of the person triggering regeneration
 *           example: "john.doe"
 *     RegeneratePlansResponse:
 *       type: object
 *       properties:
 *         success:
 *           type: boolean
 *           description: Whether the regeneration was successful
 *           example: true
 *         message:
 *           type: string
 *           description: Status message
 *           example: "Successfully regenerated 5 operation plans for 2025-01-15"
 *         metadata:
 *           $ref: '#/components/schemas/PlanRegenerationMetadata'
 *         overwrittenPlans:
 *           type: number
 *           description: Number of existing plans that were overwritten
 *           example: 2
 *     PlanRegenerationMetadata:
 *       type: object
 *       properties:
 *         date:
 *           type: string
 *           format: date
 *           description: Date for which plans were regenerated
 *           example: "2025-01-15"
 *         algorithm:
 *           type: string
 *           description: Algorithm used for regeneration
 *           example: "Genetic Algorithm"
 *         author:
 *           type: string
 *           description: User who triggered the regeneration
 *           example: "john.doe"
 *         createdAt:
 *           type: string
 *           format: date-time
 *           description: When the regeneration was performed
 *           example: "2025-01-14T15:30:00Z"
 *         vvnsCount:
 *           type: number
 *           description: Number of VVNs for which plans were generated
 *           example: 5
 */
