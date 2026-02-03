import { Router } from 'express';
import { celebrate, Joi } from 'celebrate';
import { Container } from 'typedi';
import IVesselVisitNotificationController from '../../controllers/IControllers/IVesselVisitNotificationController';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/vesselVisitNotifications', route);

  const ctrl = Container.get(config.controllers.vesselVisitNotification.name) as IVesselVisitNotificationController;

  /**
   * @swagger
   * /vesselVisitNotifications:
   *   get:
   *     summary: Get all vessel visit notifications from C# backend
   *     tags: [Vessel Visit Notifications]
   *     parameters:
   *       - in: query
   *         name: status
   *         schema:
   *           type: string
   *         description: Filter by status (e.g., APPROVED, PENDING)
   *       - in: query
   *         name: startDate
   *         schema:
   *           type: string
   *           format: date
   *         description: Filter by start date
   *       - in: query
   *         name: endDate
   *         schema:
   *           type: string
   *           format: date
   *         description: Filter by end date
   *       - in: query
   *         name: targetDay
   *         schema:
   *           type: string
   *           format: date
   *         description: Get VVNs for a specific day (YYYY-MM-DD) - used by Operation Plans
   *     responses:
   *       200:
   *         description: List of vessel visit notifications
   *       400:
   *         description: Bad request or backend error
   *       503:
   *         description: C# backend unavailable
   */
  route.get(
    '',
    (req, res, next) => ctrl.getVesselVisitNotifications(req, res, next)
  );

  /**
   * @swagger
   * /vesselVisitNotifications/{id}:
   *   get:
   *     summary: Get a vessel visit notification by ID from C# backend
   *     tags: [Vessel Visit Notifications]
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema:
   *           type: string
   *         description: The vessel visit notification ID
   *     responses:
   *       200:
   *         description: Vessel visit notification details
   *       404:
   *         description: Vessel visit notification not found
   *       400:
   *         description: Bad request or backend error
   *       503:
   *         description: C# backend unavailable
   */
  route.get(
    '/:id',
    celebrate({
      params: Joi.object({
        id: Joi.string().required(),
      }),
    }),
    (req, res, next) => ctrl.getVesselVisitNotificationById(req, res, next)
  );
};

