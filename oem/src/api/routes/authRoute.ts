import { Router, Request, Response, NextFunction } from 'express';
import middlewares from '../middlewares';
import config from '../../../config';

const route = Router();

export default (app: Router) => {
  app.use('/auth', route);

  /**
   * @swagger
   * /auth/me:
   *   get:
   *     summary: Get current authenticated user information
   *     tags: [Auth]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Current user information
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 sub:
   *                   type: string
   *                   description: Auth0 user ID
   *                 email:
   *                   type: string
   *                   description: User email
   *                 name:
   *                   type: string
   *                   description: User display name
   *                 roles:
   *                   type: array
   *                   items:
   *                     type: string
   *                   description: User roles
   *       401:
   *         description: Unauthorized - No valid token provided
   */
  route.get('/me',
    middlewares.isAuth,
    middlewares.extractUser,
    (req: Request, res: Response, next: NextFunction) => {
      try {
        const currentUser = (req as any).currentUser;
        
        if (!currentUser) {
          return res.status(401).json({
            error: 'Unauthorized',
            message: 'Could not identify user from authentication token'
          });
        }

        return res.status(200).json({
          sub: currentUser.sub,
          email: currentUser.email,
          name: currentUser.name,
          email_verified: currentUser.email_verified,
          roles: currentUser.roles,
          // Return all claims for debugging (optional, remove in production)
          claims: currentUser.auth
        });
      } catch (error) {
        console.error('🔥 Error in /auth/me:', error);
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'An error occurred while fetching user information'
        });
      }
    }
  );

  /**
   * @swagger
   * /auth/check:
   *   get:
   *     summary: Check if token is valid
   *     tags: [Auth]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Token is valid
   *       401:
   *         description: Token is invalid or expired
   */
  route.get('/check',
    middlewares.isAuth,
    (req: Request, res: Response) => {
      return res.status(200).json({
        message: 'Token is valid',
        authenticated: true
      });
    }
  );

  /**
   * @swagger
   * /auth/roles:
   *   get:
   *     summary: Get user roles
   *     tags: [Auth]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: User roles
   *         content:
   *           application/json:
   *             schema:
   *               type: object
   *               properties:
   *                 roles:
   *                   type: array
   *                   items:
   *                     type: string
   *       401:
   *         description: Unauthorized
   */
  route.get('/roles',
    middlewares.isAuth,
    middlewares.extractUser,
    (req: Request, res: Response) => {
      try {
        const currentUser = (req as any).currentUser;
        
        return res.status(200).json({
          roles: currentUser.roles || []
        });
      } catch (error) {
        console.error('🔥 Error in /auth/roles:', error);
        return res.status(500).json({
          error: 'Internal Server Error',
          message: 'An error occurred while fetching user roles'
        });
      }
    }
  );

  /**
   * @swagger
   * /auth/test-admin:
   *   get:
   *     summary: Test endpoint for Administrator role only
   *     tags: [Auth]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Access granted for Administrator
   *       403:
   *         description: Forbidden - Requires Administrator role
   */
  route.get('/test-admin',
    middlewares.isAuth,
    middlewares.requireRole('Administrator'),
    middlewares.extractUser,
    (req: Request, res: Response) => {
      const currentUser = (req as any).currentUser;
      return res.status(200).json({
        message: 'Access granted for Administrator',
        user: currentUser
      });
    }
  );

  /**
   * @swagger
   * /auth/test-port-authority:
   *   get:
   *     summary: Test endpoint for PortAuthority or Administrator roles
   *     tags: [Auth]
   *     security:
   *       - BearerAuth: []
   *     responses:
   *       200:
   *         description: Access granted
   *       403:
   *         description: Forbidden - Requires PortAuthority or Administrator role
   */
  route.get('/test-port-authority',
    middlewares.isAuth,
    middlewares.requireRole(['PortAuthority', 'Administrator']),
    middlewares.extractUser,
    (req: Request, res: Response) => {
      const currentUser = (req as any).currentUser;
      return res.status(200).json({
        message: 'Access granted for PortAuthority or Administrator',
        user: currentUser
      });
    }
  );
};

