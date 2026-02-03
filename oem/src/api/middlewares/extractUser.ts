import { Request, Response, NextFunction } from 'express';
import config from '../../../config';

/**
 * Middleware to extract user information from Auth0 JWT token
 * and attach it to req.currentUser for easy access in controllers
 * 
 * Must be used after isAuth middleware
 * 
 * Usage:
 *   route.get('/profile', middlewares.isAuth, extractUser, handler);
 *   // Then in handler: req.currentUser.sub, req.currentUser.email, etc.
 */
export const extractUser = (req: Request, res: Response, next: NextFunction) => {
  try {
    // Auth payload is attached by express-oauth2-jwt-bearer as req.auth
    const auth = (req as any).auth;
    
    if (!auth) {
      return res.status(401).json({
        error: 'Unauthorized',
        message: 'No authentication token provided'
      });
    }

    // Extract user information from JWT claims
    const rolesClaim = config.auth0.roleClaimNamespace;
    
    (req as any).currentUser = {
      sub: auth.sub, // Auth0 user ID (e.g., "auth0|abc123")
      email: auth.email,
      name: auth.name,
      email_verified: auth.email_verified,
      roles: auth[rolesClaim] || [],
      // Full auth payload available for custom claims
      auth: auth
    };

    next();
  } catch (error) {
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'Error extracting user information'
    });
  }
};

export default extractUser;

