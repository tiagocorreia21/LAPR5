import { Router, Request, Response, NextFunction } from 'express';
import { Container } from 'typedi';
import middlewares from '../middlewares';
import PortFacilitiesClient from '../../services/portFacilitiesClient';

const route = Router();

export default (app: Router) => {
  app.use('/portFacilities', route);

  /**
   * @swagger
   * /portFacilities/docks:
   *   get:
   *     summary: Get all docks from port facilities service
   *     description: US 4.1.8 - Fetch available docks for dropdown selection
   *     tags: [Port Facilities]
   *     security:
   *       - bearerAuth: []
   *     responses:
   *       200:
   *         description: Successfully retrieved docks
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 success:
   *                   type: boolean
   *                 docks:
   *                   type: array
   *                   items:
   *                     type: object
   *                     properties:
   *                       id:
   *                         type: string
   *                       code:
   *                         type: string
   *                       name:
   *                         type: string
   *       503:
   *         description: Port facilities service unavailable
   */
  route.get(
    '/docks',
    middlewares.isAuth,
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        const portFacilitiesClient = Container.get('PortFacilitiesClient') as PortFacilitiesClient;
        const docks = await portFacilitiesClient.getDocks();

        return res.status(200).json({
          success: true,
          docks: docks,
        });
      } catch (error) {
        const errorMessage = (error as Error).message || 'Unknown error';
        
        // Check if it's a service unavailable error
        if (
          errorMessage.includes('timeout') ||
          errorMessage.includes('connect') ||
          errorMessage.includes('unavailable')
        ) {
          return res.status(503).json({
            success: false,
            error: 'PortFacilitiesUnavailable',
            message: 'Port facilities service is currently unavailable',
            details: errorMessage,
          });
        }

        // Generic error
        return res.status(500).json({
          success: false,
          error: 'InternalServerError',
          message: 'Failed to fetch docks',
          details: errorMessage,
        });
      }
    },
  );
};
