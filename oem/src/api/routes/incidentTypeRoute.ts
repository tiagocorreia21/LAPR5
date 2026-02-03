import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IIncidentTypeController from '../../controllers/IControllers/IIncidentTypeController';
import config from '../../../config';
// import isAuth from '../middlewares/isAuth'; // Not used - auth handled by Angular HTTP interceptor

const route = Router();

export default (app: Router) => {
  app.use('/incidentTypes', route);

  const ctrl = Container.get(config.controllers.incidentType.name) as IIncidentTypeController;

  /**
   * @swagger
   * /incidentTypes:
   *   post:
   *     summary: Create a new incident type
   *     description: Creates a new incident type. Can be created as a root type (without parent) or as a child of an existing type.
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - code
   *               - name
   *               - description
   *               - severity
   *             properties:
   *               code:
   *                 type: string
   *                 pattern: ^T-INC\d{3}$
   *                 description: Unique incident type code (format T-INC### where ### is a 3-digit number)
   *                 example: T-INC001
   *               name:
   *                 type: string
   *                 description: Name of the incident type
   *                 example: Equipment Failure
   *               description:
   *                 type: string
   *                 description: Detailed description of the incident type
   *                 example: Failures related to port equipment such as cranes, conveyors, or loading systems
   *               severity:
   *                 type: string
   *                 enum: [Minor, Major, Critical]
   *                 description: Severity level of the incident type
   *                 example: Major
   *               parentTypeId:
   *                 type: string
   *                 nullable: true
   *                 description: Optional ID of the parent incident type for hierarchical organization
   *                 example: 507f1f77bcf86cd799439011
   *           examples:
   *             rootIncidentType:
   *               summary: Root incident type (without parent)
   *               description: Example of creating a root-level incident type
   *               value:
   *                 code: T-INC001
   *                 name: Environmental Conditions
   *                 description: Incidents related to weather and environmental factors affecting port operations
   *                 severity: Major
   *             childIncidentType:
   *               summary: Child incident type (with parent)
   *               description: Example of creating a child incident type under a parent category
   *               value:
   *                 code: T-INC002
   *                 name: Heavy Fog
   *                 description: Dense fog reducing visibility and affecting vessel navigation and berthing operations
   *                 severity: Critical
   *                 parentTypeId: 507f1f77bcf86cd799439011
   *             operationalFailure:
   *               summary: Operational failure example
   *               description: Example of an operational failure incident type
   *               value:
   *                 code: T-INC003
   *                 name: Crane Malfunction
   *                 description: Mechanical or electrical failure of port cranes affecting cargo handling operations
   *                 severity: Critical
   *             minorIncident:
   *               summary: Minor severity example
   *               description: Example of a minor incident type
   *               value:
   *                 code: T-INC004
   *                 name: Minor Delay
   *                 description: Small operational delays not significantly impacting port efficiency
   *                 severity: Minor
   *     responses:
   *       201:
   *         description: Incident type created successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/IncidentType'
   *             examples:
   *               rootTypeCreated:
   *                 summary: Root type created
   *                 value:
   *                   id: 507f1f77bcf86cd799439011
   *                   code: T-INC001
   *                   name: Environmental Conditions
   *                   description: Incidents related to weather and environmental factors affecting port operations
   *                   severity: Major
   *                   parentTypeId: null
   *                   parentTypeName: null
   *               childTypeCreated:
   *                 summary: Child type created
   *                 value:
   *                   id: 507f1f77bcf86cd799439012
   *                   code: T-INC002
   *                   name: Heavy Fog
   *                   description: Dense fog reducing visibility and affecting vessel navigation and berthing operations
   *                   severity: Critical
   *                   parentTypeId: 507f1f77bcf86cd799439011
   *                   parentTypeName: Environmental Conditions
   *       400:
   *         description: Bad request or validation error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *             examples:
   *               invalidCode:
   *                 summary: Invalid code format
   *                 value:
   *                   message: "Code must match pattern T-INC###"
   *               duplicateCode:
   *                 summary: Code already exists
   *                 value:
   *                   message: "Incident type with code T-INC001 already exists"
   *               invalidParent:
   *                 summary: Parent type not found
   *                 value:
   *                   message: "Parent incident type not found"
   *               invalidSeverity:
   *                 summary: Invalid severity level
   *                 value:
   *                   message: "Severity must be one of: Minor, Major, Critical"
   *       401:
   *         description: Unauthorized - Invalid or missing authentication token
   */
  route.post(
      '/',
      // isAuth, 
      celebrate({
        body: Joi.object({
          code: Joi.string().optional().pattern(/^T-INC\d{3}$/), // Made optional for auto-generation
          name: Joi.string().required(),
          description: Joi.string().required(),
          severity: Joi.string().required().valid('Minor', 'Major', 'Critical'),
          parentTypeId: Joi.string().optional()
        })
      }),
      (req, res, next) => ctrl.createIncidentType(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/next-code:
   *   get:
   *     summary: Get next incident type code
   *     description: Generates the next available incident type code in format T-INC###
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Next code
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 nextCode:
   *                   type: string
   *                   example: T-INC015
   */
  route.get('/next-code', (req, res, next) => ctrl.getNextCode(req, res, next));

  /**
   * @swagger
   * /incidentTypes:
   *   get:
   *     summary: List all incident types
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of incident types
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/IncidentType'
   *       401:
   *         description: Unauthorized
   */
  route.get(
      '/',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.getAllIncidentTypes(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/root/all:
   *   get:
   *     summary: List root incident types (without parent)
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: List of root incident types
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/IncidentType'
   *       401:
   *         description: Unauthorized
   */
  route.get(
      '/root/all',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.getRootIncidentTypes(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/hierarchy/all:
   *   get:
   *     summary: Get complete hierarchy of incident types
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Hierarchical structure of incident types
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/IncidentType'
   *       401:
   *         description: Unauthorized
   */
  route.get(
      '/hierarchy/all',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.getIncidentTypeHierarchy(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/parent/{parentId}:
   *   get:
   *     summary: List incident types by parent ID
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: parentId
   *         required: true
   *         schema:
   *           type: string
   *         description: Parent incident type ID
   *         example: 507f1f77bcf86cd799439011
   *     responses:
   *       200:
   *         description: List of child incident types
   *         content:
   *           application/json:
   *             schema:
   *               type: array
   *               items:
   *                 $ref: '#/components/schemas/IncidentType'
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Parent not found
   */
  route.get(
      '/parent/:parentId',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.getIncidentTypesByParent(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/{code}:
   *   get:
   *     summary: Get incident type by code
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: code
   *         required: true
   *         schema:
   *           type: string
   *           pattern: ^T-INC\d{3}$
   *         description: Incident type code
   *         example: T-INC001
   *     responses:
   *       200:
   *         description: Incident type found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/IncidentType'
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Incident type not found
   */
  route.get(
      '/:code',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.getIncidentType(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/{code}:
   *   put:
   *     summary: Update an incident type
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: code
   *         required: true
   *         schema:
   *           type: string
   *           pattern: ^T-INC\d{3}$
   *         description: Incident type code to update
   *         example: T-INC001
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required:
   *               - code
   *               - name
   *               - description
   *               - severity
   *             properties:
   *               id:
   *                 type: string
   *                 example: 507f1f77bcf86cd799439011
   *               code:
   *                 type: string
   *                 pattern: ^T-INC\d{3}$
   *                 example: T-INC001
   *               name:
   *                 type: string
   *                 example: Updated Equipment Failure
   *               description:
   *                 type: string
   *                 example: Updated description for equipment failures
   *               severity:
   *                 type: string
   *                 enum: [Minor, Major, Critical]
   *                 example: Critical
   *               parentTypeId:
   *                 type: string
   *                 nullable: true
   *                 example: 507f1f77bcf86cd799439012
   *               parentTypeName:
   *                 type: string
   *                 example: General Incident
   *     responses:
   *       200:
   *         description: Incident type updated successfully
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/IncidentType'
   *       400:
   *         description: Validation error or circular reference
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *       401:
   *         description: Unauthorized
   *       404:
   *         description: Incident type not found
   */
  route.put(
      '/:code',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      celebrate({
        body: Joi.object({
          id: Joi.string().optional(), // Allow id field from Angular
          code: Joi.string().required(),
          name: Joi.string().required(),
          description: Joi.string().required(),
          severity: Joi.string().required().valid('Minor', 'Major', 'Critical'),
          parentTypeId: Joi.string().optional().allow(null, ''),
          parentTypeName: Joi.string().optional() // Allow parentTypeName field from Angular
        })
      }),
      (req, res, next) => ctrl.updateIncidentType(req, res, next)
  );

  /**
   * @swagger
   * /incidentTypes/{code}:
   *   delete:
   *     summary: Delete an incident type
   *     description: Removes an incident type from the system. Note - incident types with children cannot be deleted
   *     tags: [Incident Types]
   *     security:
   *       - bearerAuth: []
   *     parameters:
   *       - in: path
   *         name: code
   *         required: true
   *         schema:
   *           type: string
   *           pattern: ^T-INC\d{3}$
   *         description: Unique code of the incident type to delete
   *         example: T-INC001
   *     responses:
   *       200:
   *         description: Incident type deleted successfully
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 message:
   *                   type: string
   *             example:
   *               message: Incident type deleted successfully
   *       400:
   *         description: Error deleting (e.g., has children)
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *             example:
   *               message: Cannot delete incident type with children
   *       404:
   *         description: Incident type not found
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   *             example:
   *               message: Incident type not found
   *       500:
   *         description: Internal server error
   *         content:
   *           application/json:
   *             schema:
   *               $ref: '#/components/schemas/Error'
   */
  route.delete(
      '/:code',
      // isAuth, // Disabled to match C# backend - Angular handles auth via HTTP interceptor
      (req, res, next) => ctrl.deleteIncidentType(req, res, next)
  );
};
