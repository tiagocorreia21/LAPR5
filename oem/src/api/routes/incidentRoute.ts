import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IIncidentController from '../../controllers/IControllers/IIncidentController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/incidents', route);

  const ctrl = Container.get(config.controllers.incident.name) as IIncidentController;

  /**
   * @swagger
   * /incidents:
   *   post:
   *     summary: Create a new incident
   *     description: Creates a new incident record that can affect port operations
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - identifier
   *               - incidentTypeId
   *               - startTime
   *               - severity
   *               - description
   *               - responsibleUserId
   *             properties:
   *               identifier:
   *                 type: string
   *                 description: Unique incident identifier
   *                 example: INC-2025-001
   *               incidentTypeId:
   *                 type: string
   *                 description: ID of the incident type
   *                 example: 507f1f77bcf86cd799439011
   *               startTime:
   *                 type: string
   *                 format: date-time
   *                 description: When the incident started
   *                 example: 2025-01-04T10:30:00Z
   *               severity:
   *                 type: string
   *                 enum: [Minor, Major, Critical]
   *                 description: Severity level
   *                 example: Major
   *               description:
   *                 type: string
   *                 description: Detailed description of the incident
   *                 example: Heavy fog reducing visibility at the port
   *               responsibleUserId:
   *                 type: string
   *                 description: User ID who reported/is responsible
   *                 example: auth0|123456789
   *               affectedVVEs:
   *                 type: array
   *                 items:
   *                   type: string
   *                 description: List of affected VVE identifiers
   *                 example: ["VVE-2025-001", "VVE-2025-002"]
   *               affectsAllOngoing:
   *                 type: boolean
   *                 description: Whether this incident affects all ongoing VVEs
   *                 default: false
   *               affectsUpcoming:
   *                 type: boolean
   *                 description: Whether this incident affects upcoming VVEs
   *                 default: false
   *     responses:
   *       201:
   *         description: Incident created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   *       400:
   *         description: Bad request
   */
  route.post(
    '',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().optional(), // Made optional for auto-generation
        incidentTypeId: Joi.string().required(),
        startTime: Joi.date().required(),
        severity: Joi.string().valid('Minor', 'Major', 'Critical').required(),
        description: Joi.string().required(),
        responsibleUserId: Joi.string().required(),
        affectedVVEs: Joi.array().items(Joi.string()).optional(),
        affectsAllOngoing: Joi.boolean().optional(),
        affectsUpcoming: Joi.boolean().optional(),
      }),
    }),
    (req, res, next) => ctrl.createIncident(req, res, next)
  );

  /**
   * @swagger
   * /incidents/next-identifier:
   *   get:
   *     summary: Get next incident identifier
   *     description: Generates the next available incident identifier in format INC-YYYY-###
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Next identifier
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 nextIdentifier:
   *                   type: string
   *                   example: INC-2026-015
   */
  route.get('/next-identifier', (req, res, next) => ctrl.getNextIdentifier(req, res, next));

  /**
   * @swagger
   * /incidents:
   *   get:
   *     summary: Get all incidents
   *     description: Retrieves all incidents sorted by start time (most recent first)
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of incidents
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('', (req, res, next) => ctrl.getAllIncidents(req, res, next));

  /**
   * @swagger
   * /incidents/active:
   *   get:
   *     summary: Get active incidents
   *     description: Retrieves all currently active (unresolved) incidents
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of active incidents
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/active', (req, res, next) => ctrl.getActiveIncidents(req, res, next));

  /**
   * @swagger
   * /incidents/resolved:
   *   get:
   *     summary: Get resolved incidents
   *     description: Retrieves all resolved incidents sorted by resolution time
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of resolved incidents
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/resolved', (req, res, next) => ctrl.getResolvedIncidents(req, res, next));

  /**
   * @swagger
   * /incidents/affecting-ongoing:
   *   get:
   *     summary: Get incidents affecting ongoing operations
   *     description: Retrieves active incidents that affect all ongoing VVEs
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of incidents affecting ongoing operations
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/affecting-ongoing', (req, res, next) => ctrl.getIncidentsAffectingOngoing(req, res, next));

  /**
   * @swagger
   * /incidents/affecting-upcoming:
   *   get:
   *     summary: Get incidents affecting upcoming operations
   *     description: Retrieves active incidents that affect upcoming VVEs
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of incidents affecting upcoming operations
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/affecting-upcoming', (req, res, next) => ctrl.getIncidentsAffectingUpcoming(req, res, next));

  /**
   * @swagger
   * /incidents/by-date-range:
   *   get:
   *     summary: Get incidents by date range
   *     description: Retrieves incidents within a specific date range
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: query
   *         name: startDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date-time
   *         description: Start date of the range
   *       - in: query
   *         name: endDate
   *         required: true
   *         schema:
   *           type: string
   *           format: date-time
   *         description: End date of the range
   *     responses:
   *       200:
   *         description: List of incidents in date range
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/by-date-range', (req, res, next) => ctrl.getIncidentsByDateRange(req, res, next));

  /**
   * @swagger
   * /incidents/by-type/{typeId}:
   *   get:
   *     summary: Get incidents by type
   *     description: Retrieves all incidents of a specific type
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: typeId
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident type ID
   *     responses:
   *       200:
   *         description: List of incidents of the specified type
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/by-type/:typeId', (req, res, next) => ctrl.getIncidentsByType(req, res, next));

  /**
   * @swagger
   * /incidents/by-severity/{severity}:
   *   get:
   *     summary: Get incidents by severity
   *     description: Retrieves all incidents of a specific severity level
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: severity
   *         required: true
   *         schema:
   *           type: string
   *           enum: [Minor, Major, Critical]
   *         description: Severity level
   *     responses:
   *       200:
   *         description: List of incidents with the specified severity
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/by-severity/:severity', (req, res, next) => ctrl.getIncidentsBySeverity(req, res, next));

  /**
   * @swagger
   * /incidents/by-vve/{vveIdentifier}:
   *   get:
   *     summary: Get incidents affecting a specific VVE
   *     description: Retrieves all incidents that affect a specific VVE
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: vveIdentifier
   *         required: true
   *         schema:
   *           type: string
   *         description: VVE identifier
   *     responses:
   *       200:
   *         description: List of incidents affecting the VVE
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/Incident'
   */
  route.get('/by-vve/:vveIdentifier', (req, res, next) => ctrl.getIncidentsByVVE(req, res, next));

  /**
   * @swagger
   * /incidents/{identifier}:
   *   get:
   *     summary: Get incident by identifier
   *     description: Retrieves a specific incident by its identifier
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     responses:
   *       200:
   *         description: Incident details
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   *       404:
   *         description: Incident not found
   */
  route.get('/:identifier', (req, res, next) => ctrl.getIncident(req, res, next));

  /**
   * @swagger
   * /incidents/{identifier}:
   *   put:
   *     summary: Update an incident
   *     description: Updates an existing incident's details
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               description:
   *                 type: string
   *               severity:
   *                 type: string
   *                 enum: [Minor, Major, Critical]
   *               affectsAllOngoing:
   *                 type: boolean
   *               affectsUpcoming:
   *                 type: boolean
   *     responses:
   *       200:
   *         description: Incident updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   */
  route.put(
    '/:identifier',
    celebrate({
      body: Joi.object({
        identifier: Joi.string().required(),
        incidentTypeId: Joi.string().required(),
        severity: Joi.string().valid('Minor', 'Major', 'Critical').required(),
        description: Joi.string().required(),
        affectsAllOngoing: Joi.boolean().optional(),
        affectsUpcoming: Joi.boolean().optional(),
      }),
    }),
    (req, res, next) => ctrl.updateIncident(req, res, next)
  );

  /**
   * @swagger
   * /incidents/{identifier}/resolve:
   *   post:
   *     summary: Resolve an incident
   *     description: Marks an incident as resolved with an end time
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - endTime
   *             properties:
   *               endTime:
   *                 type: string
   *                 format: date-time
   *                 description: When the incident was resolved
   *     responses:
   *       200:
   *         description: Incident resolved successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   */
  route.post(
    '/:identifier/resolve',
    celebrate({
      body: Joi.object({
        endTime: Joi.date().required(),
      }),
    }),
    (req, res, next) => ctrl.resolveIncident(req, res, next)
  );

  /**
   * @swagger
   * /incidents/{identifier}/reopen:
   *   post:
   *     summary: Reopen a resolved incident
   *     description: Reopens a previously resolved incident
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     responses:
   *       200:
   *         description: Incident reopened successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   */
  route.post('/:identifier/reopen', (req, res, next) => ctrl.reopenIncident(req, res, next));

  /**
   * @swagger
   * /incidents/{identifier}/add-vve:
   *     summary: Add an affected VVE to an incident
   *     description: Associates a VVE with an incident
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - vveIdentifier
   *             properties:
   *               vveIdentifier:
   *                 type: string
   *                 description: VVE identifier to add
   *     responses:
   *       200:
   *         description: VVE added successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   */
  route.post(
    '/:identifier/add-vve',
    celebrate({
      body: Joi.object({
        vveIdentifier: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.addAffectedVVE(req, res, next)
  );

  /**
   * @swagger
   * /incidents/{identifier}/remove-vve:
   *   post:
   *     summary: Remove an affected VVE from an incident
   *     description: Dissociates a VVE from an incident
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - vveIdentifier
   *             properties:
   *               vveIdentifier:
   *                 type: string
   *                 description: VVE identifier to remove
   *     responses:
   *       200:
   *         description: VVE removed successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Incident'
   */
  route.post(
    '/:identifier/remove-vve',
    celebrate({
      body: Joi.object({
        vveIdentifier: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.removeAffectedVVE(req, res, next)
  );

  /**
   * @swagger
   * /incidents/{identifier}:
   *   delete:
   *     summary: Delete an incident
   *     description: Deletes an incident from the system
   *     tags: [Incidents]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: identifier
   *         required: true
   *         schema:
   *           type: string
   *         description: Incident identifier
   *     responses:
   *       200:
   *         description: Incident deleted successfully
   *       404:
   *         description: Incident not found
   */
  route.delete('/:identifier', (req, res, next) => ctrl.deleteIncident(req, res, next));

  /**
   * @swagger
   * components:
   *   schemas:
   *     Incident:
   *       type: object
   *       properties:
   *         id:
   *           type: string
   *           description: Unique ID
   *         identifier:
   *           type: string
   *           description: Incident identifier
   *         incidentTypeId:
   *           type: string
   *           description: Incident type ID
   *         incidentTypeCode:
   *           type: string
   *           description: Incident type code
   *         incidentTypeName:
   *           type: string
   *           description: Incident type name
   *         startTime:
   *           type: string
   *           format: date-time
   *           description: Start time
   *         endTime:
   *           type: string
   *           format: date-time
   *           description: End time (if resolved)
   *         severity:
   *           type: string
   *           enum: [Minor, Major, Critical]
   *           description: Severity level
   *         description:
   *           type: string
   *           description: Incident description
   *         responsibleUserId:
   *           type: string
   *           description: Responsible user ID
   *         status:
   *           type: string
   *           enum: [ACTIVE, RESOLVED]
   *           description: Incident status
   *         affectedVVEs:
   *           type: array
   *           items:
   *             type: string
   *           description: List of affected VVE identifiers
   *         affectsAllOngoing:
   *           type: boolean
   *           description: Affects all ongoing VVEs
   *         affectsUpcoming:
   *           type: boolean
   *           description: Affects upcoming VVEs
   *         duration:
   *           type: number
   *           description: Duration in minutes (computed when resolved)
   */
};

