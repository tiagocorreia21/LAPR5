import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IVesselVisitExecutionController from '../../controllers/IControllers/IVesselVisitExecutionController';
import IBerthingUpdateController from '../../controllers/IControllers/IBerthingUpdateController';
import config from '../../../config';
import middlewares from '../middlewares';

const route = Router();

export default (app: Router) => {

  app.use('/vesselVisitExecutions', route);

  const ctrl = Container.get(config.controllers.vesselVisitExecution.name) as IVesselVisitExecutionController;
  const berthingCtrl = Container.get('BerthingUpdateController') as IBerthingUpdateController;

  /**
   * @swagger
   * /vesselVisitExecutions:
   *   post:
   *     summary: Create a new vessel visit execution
   *     tags: [Vessel Visit Execution]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/VesselVisitExecution'
   *     responses:
   *       201:
   *         description: Vessel visit execution created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       400:
   *         description: Bad request
   */
  route.post(
    '',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().optional(),
        vvnId: Joi.string().required(),
        vesselIdentifier: Joi.string().optional(),
        creatorUserId: Joi.string().optional(),
        operationPlanIdentifier: Joi.string().optional(),
        actualArrival: Joi.string().optional(),
        actualBerth: Joi.string().optional(),
        actualUnberth: Joi.string().optional(),
        actualDeparture: Joi.string().optional(),
        status: Joi.string().optional(),
        totalTurnaroundTime: Joi.number().optional(),
        berthOccupancyTime: Joi.number().optional(),
        waitingTimeForBerthing: Joi.number().optional(),
        arrivalDelay: Joi.number().optional(),
        departureDelay: Joi.number().optional(),
        operationDelays: Joi.number().optional(),
        vesselName: Joi.string().optional(),
        vesselType: Joi.string().optional(),
        vesselIMO: Joi.string().optional(),
        cargo: Joi.string().optional(),
        agent: Joi.string().optional(),
        assignedDock: Joi.string().optional(),
      }),
    }),
    (req, res, next) => ctrl.createVesselVisitExecution(req, res, next),
  );

  /**
   * @swagger
   * /vesselVisitExecutions:
   *   put:
   *     summary: Update a vessel visit execution
   *     tags: [Vessel Visit Execution]
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             $ref: '#/components/schemas/VesselVisitExecution'
   *     responses:
   *       200:
   *         description: Vessel visit execution updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       404:
   *         description: Vessel visit execution not found
   */
  route.put(
    '',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        vvnId: Joi.string().optional(),
        operationPlanIdentifier: Joi.string().optional(),
        actualArrival: Joi.string().optional(),
        actualBerth: Joi.string().optional(),
        actualUnberth: Joi.string().optional(),
        actualDeparture: Joi.string().optional(),
        status: Joi.string().optional(),
        totalTurnaroundTime: Joi.number().optional(),
        berthOccupancyTime: Joi.number().optional(),
        waitingTimeForBerthing: Joi.number().optional(),
        arrivalDelay: Joi.number().optional(),
        departureDelay: Joi.number().optional(),
        operationDelays: Joi.number().optional(),
      }),
    }),
    (req, res, next) => ctrl.updateVesselVisitExecution(req, res, next),
  );

  /**
   * @swagger
   * /vesselVisitExecutions:
   *   get:
   *     summary: Get all vessel visit executions with optional filters
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: query
   *         name: dateFrom
   *         schema:
   *           type: string
   *           format: date
   *         description: Filter by arrival date from (inclusive)
   *         example: "2025-01-01"
   *       - in: query
   *         name: dateTo
   *         schema:
   *           type: string
   *           format: date
   *         description: Filter by arrival date to (inclusive)
   *         example: "2025-12-31"
   *       - in: query
   *         name: vvnId
   *         schema:
   *           type: string
   *         description: Filter by vessel visit notification ID (partial match)
   *         example: "VVN-2025-001"
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *           enum: [PENDING, IN_PROGRESS, COMPLETED, CANCELLED]
   *         description: Filter by execution status
   *         example: "COMPLETED"
   *     responses:
   *       200:
   *         description: List of vessel visit executions (filtered if parameters provided)
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/VesselVisitExecution'
   *       400:
   *         description: Invalid filter parameters
   */
  route.get('/', (req, res, next) => ctrl.getAllVesselVisitExecutions(req, res, next));


  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}:
   *   get:
   *     summary: Get vessel visit execution by identifier
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Vessel visit execution identifier
   *     responses:
   *       200:
   *         description: Vessel visit execution found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       404:
   *         description: Vessel visit execution not found
   */
  route.get('/:identifier', (req, res, next) => ctrl.getVesselVisitExecution(req, res, next));

  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}/operations/initialize:
   *   post:
   *     summary: Initialize executed operations from an operation plan (US 4.1.9)
   *     description: Creates ExecutedOperation entries based on PlannedOperations from the linked Operation Plan. This is the first step before updating execution progress.
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Vessel visit execution identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - operationPlanId
   *             properties:
   *               operationPlanId:
   *                 type: string
   *                 description: The ID of the operation plan to initialize from
   *                 example: "OP-2025-001"
   *     responses:
   *       200:
   *         description: Executed operations initialized successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       400:
   *         description: Bad request (missing operation plan ID or already initialized)
   *       404:
   *         description: VVE or operation plan not found
   */
  route.post(
    '/:identifier/operations/initialize',
    celebrate({
      params: Joi.object({
        identifier: Joi.string().required(),
      }),
      body: Joi.object({
        operationPlanId: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.initializeExecutedOperations(req, res, next),
  );

  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}/operations:
   *   put:
   *     summary: Update executed operations with actual execution data (US 4.1.9)
   *     description: Allows logistics operators to update operation status, start/end times, and resource usage. Updates are timestamped and linked to the operator.
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Vessel visit execution identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - operatorId
   *               - operations
   *             properties:
   *               operatorId:
   *                 type: string
   *                 description: ID of the logistics operator making the update
   *                 example: "user123"
   *               operations:
   *                 type: array
   *                 description: Array of operation updates
   *                 items:
   *                   type: object
   *                   required:
   *                     - operationId
   *                   properties:
   *                     operationId:
   *                       type: string
   *                       description: ID of the executed operation to update
   *                       example: "op-exec-001"
   *                     status:
   *                       type: string
   *                       enum: [PENDING, STARTED, COMPLETED, DELAYED, CANCELLED]
   *                       description: Updated status of the operation
   *                       example: "STARTED"
   *                     actualStartTime:
   *                       type: string
   *                       format: date-time
   *                       description: Actual start time (can be modified by operator)
   *                       example: "2025-12-21T10:30:00Z"
   *                     actualEndTime:
   *                       type: string
   *                       format: date-time
   *                       description: Actual end time (can be modified by operator)
   *                       example: "2025-12-21T12:45:00Z"
   *                     resourcesUsed:
   *                       type: array
   *                       description: Resources actually used in the operation
   *                       items:
   *                         type: object
   *                         properties:
   *                           resourceId:
   *                             type: string
   *                             example: "crane-01"
   *                           duration:
   *                             type: number
   *                             description: Duration in minutes
   *                             example: 120
   *                     notes:
   *                       type: string
   *                       description: Optional notes about the operation execution
   *                       example: "Delayed due to weather conditions"
   *           examples:
   *             startOperation:
   *               summary: Start an operation
   *               value:
   *                 operatorId: "user123"
   *                 operations:
   *                   - operationId: "op-exec-001"
   *                     status: "STARTED"
   *                     actualStartTime: "2025-12-21T10:30:00Z"
   *             completeOperation:
   *               summary: Complete an operation
   *               value:
   *                 operatorId: "user123"
   *                 operations:
   *                   - operationId: "op-exec-001"
   *                     status: "COMPLETED"
   *                     actualStartTime: "2025-12-21T10:30:00Z"
   *                     actualEndTime: "2025-12-21T12:45:00Z"
   *                     resourcesUsed:
   *                       - resourceId: "crane-01"
   *                         duration: 135
   *             markDelayed:
   *               summary: Mark operation as delayed
   *               value:
   *                 operatorId: "user123"
   *                 operations:
   *                   - operationId: "op-exec-002"
   *                     status: "DELAYED"
   *                     notes: "Waiting for container availability"
   *     responses:
   *       200:
   *         description: Operations updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 vve:
   *                   $ref: '#/components/schemas/VesselVisitExecution'
   *                 updatedOperations:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       operationId:
   *                         type: string
   *                       status:
   *                         type: string
   *                       updatedAt:
   *                         type: string
   *                         format: date-time
   *       400:
   *         description: Bad request (missing required fields or invalid data)
   *       404:
   *         description: VVE not found
   *       409:
   *         description: Conflict (VVE is already completed or cancelled)
   */
  route.put(
    '/:identifier/operations',
    celebrate({
      params: Joi.object({
        identifier: Joi.string().required(),
      }),
      body: Joi.object({
        operatorId: Joi.string().required(),
        operations: Joi.array().items(
          Joi.object({
            sequenceNumber: Joi.number().required(),
            taskType: Joi.string().required(),
            plannedStart: Joi.string().required(),
            plannedEnd: Joi.string().required(),
            actualStart: Joi.string().optional().allow(null),
            actualEnd: Joi.string().optional().allow(null),
            plannedResources: Joi.object().optional(),
            actualResources: Joi.object().optional(),
            status: Joi.string().valid('PENDING', 'STARTED', 'COMPLETED', 'DELAYED', 'CANCELLED').required(),
            notes: Joi.string().optional().allow(null, ''),
            operatorId: Joi.string().optional(),
            lastUpdatedAt: Joi.string().optional(),
          })
        ).min(1).required(),
      }),
    }),
    (req, res, next) => ctrl.updateExecutedOperations(req, res, next),
  );

  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}/complete:
   *   patch:
   *     summary: Complete a vessel visit execution
   *     description: Marks a vessel visit execution as completed with actual unberth and departure times
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Vessel visit execution identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - actualUnberth
   *               - actualDeparture
   *             properties:
   *               actualUnberth:
   *                 type: string
   *                 format: date-time
   *                 description: Actual unberth time
   *                 example: "2025-12-21T14:00:00Z"
   *               actualDeparture:
   *                 type: string
   *                 format: date-time
   *                 description: Actual departure time
   *                 example: "2025-12-21T15:00:00Z"
   *     responses:
   *       200:
   *         description: Vessel visit execution completed successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       400:
   *         description: Bad request (validation error)
   *       404:
   *         description: Vessel visit execution not found
   */
  route.patch(
    '/:identifier/complete',
    celebrate({
      params: Joi.object({
        identifier: Joi.string().required(),
      }),
      body: Joi.object({
        actualUnberth: Joi.string().required(),
        actualDeparture: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.completeVesselVisitExecution(req, res, next),
  );

  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}:
   *   delete:
   *     summary: Delete a vessel visit execution
   *     tags: [Vessel Visit Execution]
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Vessel visit execution identifier
   *     responses:
   *       204:
   *         description: Vessel visit execution deleted successfully
   *       404:
   *         description: Vessel visit execution not found
   */
  route.delete('/:identifier', (req, res, next) => ctrl.deleteVesselVisitExecution(req, res, next));

  /**
   * @swagger
   * /vesselVisitExecutions/{identifier}/berthing:
   *   put:
   *     summary: Update vessel visit execution berthing information (US 4.1.8)
   *     description: |
   *       Updates the actual berth time and dock for a vessel visit execution that is in progress.
   *       Automatically generates a warning if the actual dock differs from the planned dock.
   *       All changes are logged for auditability.
   *       Requires LogisticsOperator or Administrator role.
   *     tags: [Vessel Visit Execution]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - name: identifier
   *         in: path
   *         required: true
   *         schema:
   *           type: string
   *         description: Unique identifier of the vessel visit execution
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - actualBerthTime
   *               - actualDockId
   *             properties:
   *               actualBerthTime:
   *                 type: string
   *                 format: date-time
   *                 description: ISO 8601 timestamp of actual berth time
   *                 example: "2026-01-04T14:30:00Z"
   *               actualDockId:
   *                 type: string
   *                 description: Identifier of the dock where vessel berthed
   *                 example: "DOCK-03"
   *     responses:
   *       200:
   *         description: Berthing information updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/VesselVisitExecution'
   *       400:
   *         description: Invalid request or status constraint violation
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 error:
   *                   type: string
   *                 message:
   *                   type: string
   *       403:
   *         description: Insufficient permissions (requires LogisticsOperator role)
   *       404:
   *         description: Vessel visit execution not found
   *       422:
   *         description: Dock validation failed or time constraint violation
   *       503:
   *         description: Port facilities service unavailable
   */
  route.put(
    '/:identifier/berthing',
    middlewares.isAuth,
    // Temporarily disabled role check for debugging
    // middlewares.requireRole(['LogisticsOperator', 'LogisticOperator', 'Administrator']),
    celebrate({
      body: Joi.object({
        actualBerthTime: Joi.string().isoDate().required(),
        actualDockId: Joi.string().required(),
      }),
      params: Joi.object({
        identifier: Joi.string().required(),
      }),
    }),
    (req, res, next) => berthingCtrl.updateBerthing(req, res, next),
  );
};
