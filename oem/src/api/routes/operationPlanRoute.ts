import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IOperationPlanController from '../../controllers/IControllers/IOperationPlanController';
import config from '../../../config';
import middlewares from '../middlewares';
import { requireRole } from '../middlewares/requireRole';
import { extractUser } from '../middlewares/extractUser';

const route = Router();

export default (app: Router) => {
  app.use('/operationPlans', route);

  const ctrl = Container.get(config.controllers.operationPlan.name) as IOperationPlanController;

  /**
   * @swagger
   * /operationPlans:
   *   get:
   *     summary: Get operation plans for a specific day or date range
   *     description: Retrieves all persisted operation plans for a given target day OR date range
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: targetDay
   *         required: false
   *         schema:
   *           type: string
   *           format: date
   *         description: Target day (YYYY-MM-DD) - use this OR from/to
   *         example: "2026-01-03"
   *       - in: query
   *         name: from
   *         required: false
   *         schema:
   *           type: string
   *           format: date
   *         description: Start date (YYYY-MM-DD) - requires 'to' parameter
   *         example: "2026-01-03"
   *       - in: query
   *         name: to
   *         required: false
   *         schema:
   *           type: string
   *           format: date
   *         description: End date (YYYY-MM-DD) - requires 'from' parameter
   *         example: "2026-01-10"
   *       - in: query
   *         name: vvnId
   *         required: false
   *         schema:
   *           type: string
   *         description: VVN identifier (exact match filter)
   *         example: "VVN-2025-007"
   *       - in: query
   *         name: vesselImo
   *         required: false
   *         schema:
   *           type: string
   *         description: Vessel IMO number (lookups VVNs with this IMO)
   *         example: "IMO9732101"
   *       - in: query
   *         name: vesselRecordId
   *         required: false
   *         schema:
   *           type: string
   *           format: uuid
   *         description: Vessel record UUID (lookups VVNs with this vessel)
   *         example: "550e8400-e29b-41d4-a716-446655440000"
   *     responses:
   *       200:
   *         description: Operation plans retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 targetDay:
   *                   type: string
   *                 from:
   *                   type: string
   *                 to:
   *                   type: string
   *                 plansCount:
   *                   type: integer
   *                 plans:
   *                   type: array
   *                   items:
   *                     type: object
   *       400:
   *         description: Bad request - validation failed
   *       401:
   *         description: Unauthorized
   */
  route.get(
    '/',
    middlewares.isAuth,
    celebrate({
      query: Joi.object({
        targetDay: Joi.string().isoDate().optional(),
        from: Joi.string().isoDate().optional(),
        to: Joi.string().isoDate().optional(),
        vvnId: Joi.string().optional(), // VVN ID filter (string or UUID)
        vesselImo: Joi.string().optional(), // Vessel IMO number filter
        vesselRecordId: Joi.string().uuid().optional(), // Vessel record UUID filter
      })
        .or('targetDay', 'from') // At least one of targetDay or from must be present
        .and('from', 'to') // If from is present, to must also be present
        .xor('targetDay', 'from'), // Cannot use both targetDay and from/to
    }),
    (req, res, next) => ctrl.getOperationPlans(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans:
   *   delete:
   *     summary: Delete all operation plans for a specific day
   *     description: Deletes all persisted operation plans for a given target day
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: targetDay
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: Target day (YYYY-MM-DD)
   *         example: "2026-01-03"
   *     responses:
   *       200:
   *         description: Operation plans deleted successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 targetDay:
   *                   type: string
   *                 deletedCount:
   *                   type: integer
   *       400:
   *         description: Bad request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden - requires Logistics Operator role
   */
  route.delete(
    '/',
    middlewares.isAuth,
    extractUser,
    // requireRole('Logistics Operator'), // TODO COMENTADO PARA TESTES - REMOVER COMENTÁRIO EM PRODUÇÃO
    celebrate({
      query: Joi.object({
        targetDay: Joi.string().isoDate().required(),
      }),
    }),
    (req, res, next) => ctrl.deleteOperationPlansByDay(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/preview:
   *   post:
   *     summary: Preview operation plans without persisting
   *     description: Generate operation plans for all approved VVNs on a target day using a selected algorithm. Does NOT persist the plans.
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - targetDay
   *               - algorithm
   *             properties:
   *               targetDay:
   *                 type: string
   *                 format: date
   *                 description: Target day for scheduling (YYYY-MM-DD)
   *                 example: "2025-01-15"
   *               algorithm:
   *                 type: string
   *                 enum: [OPTIMAL, HEURISTIC, GENETIC, AUTO]
   *                 description: Scheduling algorithm to use
   *                 example: "HEURISTIC"
   *     responses:
   *       200:
   *         description: Preview of operation plans generated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 targetDay:
   *                   type: string
   *                   format: date
   *                 algorithm:
   *                   type: string
   *                 algorithmUsed:
   *                   type: string
   *                   description: Actual algorithm used (important when AUTO is selected)
   *                 plansCount:
   *                   type: integer
   *                 plans:
   *                   type: array
   *                   items:
   *                     type: object
   *       400:
   *         description: Bad request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden - requires Logistics Operator role
   */
  route.post(
    '/preview',
    middlewares.isAuth,
    extractUser,
    // requireRole('Logistics Operator'), // TODO COMENTADO PARA TESTES - REMOVER COMENTÁRIO EM PRODUÇÃO
    celebrate({
      body: Joi.object({
        targetDay: Joi.string().isoDate().required(),
        algorithm: Joi.string().valid('OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO').required(),
      }),
    }),
    (req, res, next) => ctrl.previewOperationPlans(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/confirm:
   *   post:
   *     summary: Confirm and persist operation plans
   *     description: Generate and save operation plans for all approved VVNs on a target day. Overwrites existing plans for that day.
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - targetDay
   *               - algorithm
   *             properties:
   *               targetDay:
   *                 type: string
   *                 format: date
   *                 description: Target day for scheduling (YYYY-MM-DD)
   *                 example: "2025-01-15"
   *               algorithm:
   *                 type: string
   *                 enum: [OPTIMAL, HEURISTIC, GENETIC, AUTO]
   *                 description: Scheduling algorithm to use
   *                 example: "HEURISTIC"
   *     responses:
   *       200:
   *         description: Operation plans confirmed and persisted successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 targetDay:
   *                   type: string
   *                 algorithmUsed:
   *                   type: string
   *                 plansCreated:
   *                   type: integer
   *                 plansOverwritten:
   *                   type: integer
   *                 plans:
   *                   type: array
   *                   items:
   *                     type: object
   *       400:
   *         description: Bad request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden - requires Logistics Operator role
   */
  route.post(
    '/confirm',
    middlewares.isAuth,
    extractUser,
    // requireRole('Logistics Operator'), // ⚠️ COMENTADO PARA TESTES - REMOVER COMENTÁRIO EM PRODUÇÃO
    celebrate({
      body: Joi.object({
        targetDay: Joi.string().isoDate().required(),
        algorithm: Joi.string().valid('OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO').required(),
      }),
    }),
    (req, res, next) => ctrl.confirmOperationPlans(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/algorithms:
   *   get:
   *     summary: Get available scheduling algorithms
   *     description: Returns a list of available algorithms for operation plan generation
   *     tags: [Operation Plans]
   *     responses:
   *       200:
   *         description: List of available algorithms
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 type: string
   *               example: ["OPTIMAL", "HEURISTIC", "GENETIC", "AUTO"]
   *       400:
   *         description: Bad request
   */
  route.get(
    '/algorithms',
    (req, res, next) => ctrl.getAvailableAlgorithms(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/missing:
   *   get:
   *     summary: Get VVNs without operation plans
   *     description: |
   *       Returns a list of Vessel Visit Notifications (VVNs) that do not yet have an associated Operation Plan.
   *       This endpoint helps logistics operators identify missing plans that need to be generated.
   *
   *       The response includes:
   *       - Total count of VVNs without plans
   *       - List of VVN details (ID, vessel name, date, arrival/departure times)
   *
   *       Use this endpoint to populate the "Missing Plans" section in the SPA.
   *     tags: [Operation Plans]
   *     responses:
   *       200:
   *         description: List of VVNs without operation plans retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 totalCount:
   *                   type: integer
   *                   description: Total number of VVNs without operation plans
   *                   example: 28
   *                 vvns:
   *                   type: array
   *                   description: Array of VVN details
   *                   items:
   *                     type: object
   *                     properties:
   *                       vvnId:
   *                         type: string
   *                         description: VVN identifier
   *                         example: "VVN-2025-013"
   *                       vesselName:
   *                         type: string
   *                         description: Name of the vessel
   *                         example: "MSC Daniela"
   *                       date:
   *                         type: string
   *                         format: date
   *                         description: Date of the vessel visit
   *                         example: "2026-01-03"
   *                       arrivalTime:
   *                         type: string
   *                         format: date-time
   *                         description: Arrival time
   *                         example: "2026-01-03T08:00:00"
   *                       departureTime:
   *                         type: string
   *                         format: date-time
   *                         description: Departure time
   *                         example: "2026-01-03T20:00:00"
   *       500:
   *         description: Internal server error
   */
  route.get(
    '/missing',
    (req, res, next) => ctrl.getVVNsWithoutPlans(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/regenerate:
   *   post:
   *     summary: Regenerate operation plans for a specific day
   *     description: |
   *       Regenerate operation plans for all VVNs on a specific target day.
   *       WARNING: This will overwrite any existing plans for that day.
   *
   *       Workflow:
   *       1. Delete all existing plans for targetDay
   *       2. Generate new plans using selected algorithm
   *       3. Persist plans with metadata (creation date, author, algorithm)
   *
   *       This endpoint should be called from the "Missing Plans" section when
   *       an operator wants to generate plans for a day with missing plans.
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - targetDay
   *               - algorithm
   *             properties:
   *               targetDay:
   *                 type: string
   *                 format: date
   *                 description: Target day for regeneration (YYYY-MM-DD)
   *                 example: "2026-01-05"
   *               algorithm:
   *                 type: string
   *                 enum: [OPTIMAL, HEURISTIC, GENETIC, AUTO]
   *                 description: Scheduling algorithm to use
   *                 example: "HEURISTIC"
   *     responses:
   *       200:
   *         description: Plans regenerated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 message:
   *                   type: string
   *                 targetDay:
   *                   type: string
   *                 algorithmUsed:
   *                   type: string
   *                 plansGenerated:
   *                   type: integer
   *                 plansOverwritten:
   *                   type: integer
   *                 plans:
   *                   type: array
   *                   items:
   *                     type: object
   *       400:
   *         description: Bad request
   *       401:
   *         description: Unauthorized
   *       403:
   *         description: Forbidden - requires Logistics Operator role
   */
  route.post(
    '/regenerate',
    // TODO: Re-enable auth after development testing
    middlewares.isAuth,
    extractUser,
    // requireRole('Logistics Operator'), // ⚠️ COMENTADO PARA TESTES - REMOVER COMENTÁRIO EM PRODUÇÃO
    celebrate({
      body: Joi.object({
        targetDay: Joi.string().isoDate().required(),
        algorithm: Joi.string().valid('OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO').required(),
      }),
    }),
    (req, res, next) => ctrl.regenerateOperationPlansForDay(req, res, next),
  );

  /**
   * @swagger
   * /operationPlans/resourceAllocation:
   *   get:
   *     summary: Query resource allocation for a specific resource in a given period
   *     description: Returns aggregated allocation data for a specific resource (crane, truck, staff, or storageArea) within a date range. Only includes saved Operation Plans.
   *     tags: [Operation Plans]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: resourceId
   *         required: true
   *         schema:
   *           type: string
   *         description: Resource identifier
   *         example: "crane1"
   *       - in: query
   *         name: resourceType
   *         required: true
   *         schema:
   *           type: string
   *           enum: [crane, truck, staff, storageArea]
   *         description: Type of resource
   *         example: "crane"
   *       - in: query
   *         name: from
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: Start date (YYYY-MM-DD)
   *         example: "2026-01-03"
   *       - in: query
   *         name: to
   *         required: true
   *         schema:
   *           type: string
   *           format: date
   *         description: End date (YYYY-MM-DD)
   *         example: "2026-01-10"
   *     responses:
   *       200:
   *         description: Resource allocation data retrieved successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 resourceId:
   *                   type: string
   *                 resourceType:
   *                   type: string
   *                 from:
   *                   type: string
   *                 to:
   *                   type: string
   *                 totalAllocatedTimeMinutes:
   *                   type: number
   *                 totalOperations:
   *                   type: number
   *                 operations:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       planId:
   *                         type: string
   *                       vvnId:
   *                         type: string
   *                       targetDay:
   *                         type: string
   *                       sequenceNumber:
   *                         type: number
   *                       taskType:
   *                         type: string
   *                       plannedStart:
   *                         type: string
   *                       plannedEnd:
   *                         type: string
   *                       durationMinutes:
   *                         type: number
   *       400:
   *         description: Bad request
   *       401:
   *         description: Unauthorized
   */
  route.get(
    '/resourceAllocation',
    // middlewares.isAuth, // TODO: TEMPORARIAMENTE COMENTADO PARA DEBUG - REMOVER COMENTÁRIO EM PRODUÇÃO
    celebrate({
      query: Joi.object({
        resourceId: Joi.string().required(),
        resourceType: Joi.string().valid('crane', 'truck', 'staff', 'storageArea').required(),
        from: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
        to: Joi.string().pattern(/^\d{4}-\d{2}-\d{2}$/).required(),
      }),
    }),
    (req, res, next) => ctrl.getResourceAllocation(req, res, next),
  );
};

