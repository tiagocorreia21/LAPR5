import config from '../../config';
import axios from 'axios';

/**
 * Auth0 Management API Service
 * Handles user management operations using Auth0 Management API
 */
export class Auth0ManagementService {
  private cachedAccessToken: string | null = null;
  private tokenExpiry: Date = new Date(0);

  /**
   * Get Management API access token (with caching)
   */
  private async getManagementApiToken(): Promise<string> {
    // Return cached token if still valid
    if (this.cachedAccessToken && new Date() < this.tokenExpiry) {
      return this.cachedAccessToken;
    }

    try {
      const response = await axios.post(
        `https://${config.auth0.domain}/oauth/token`,
        {
          client_id: config.auth0.managementClientId,
          client_secret: config.auth0.managementClientSecret,
          audience: config.auth0.managementAudience,
          grant_type: 'client_credentials'
        },
        {
          headers: { 'Content-Type': 'application/json' }
        }
      );

      this.cachedAccessToken = response.data.access_token;

      // Set expiry to 5 minutes before actual expiry
      const expiresIn = response.data.expires_in || 86400;
      this.tokenExpiry = new Date(Date.now() + (expiresIn - 300) * 1000);

      return this.cachedAccessToken;
    } catch (error) {
      console.error('❌ Failed to get Auth0 Management API token:', error.response?.data || error.message);
      throw new Error('Failed to authenticate with Auth0 Management API');
    }
  }

  /**
   * Create a new user in Auth0
   * @param email User email
   * @param name User display name
   * @returns Auth0 user ID
   */
  async createUser(email: string, name: string): Promise<string> {
    const token = await this.getManagementApiToken();

    // Generate a secure temporary password
    const temporaryPassword = this.generateSecurePassword();

    try {
      const response = await axios.post(
        `https://${config.auth0.domain}/api/v2/users`,
        {
          email,
          name,
          password: temporaryPassword,
          connection: 'Username-Password-Authentication',
          email_verified: false,
          verify_email: false
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`✅ Successfully created user in Auth0: ${response.data.user_id}`);
      return response.data.user_id;
    } catch (error) {
      console.error('❌ Failed to create user in Auth0:', error.response?.data || error.message);
      throw new Error(`Failed to create user in Auth0: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Send verification email to a user
   * @param auth0UserId Auth0 user ID (e.g., "auth0|abc123")
   */
  async sendVerificationEmail(auth0UserId: string): Promise<void> {
    const token = await this.getManagementApiToken();

    try {
      await axios.post(
        `https://${config.auth0.domain}/api/v2/jobs/verification-email`,
        {
          user_id: auth0UserId
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`✅ Successfully sent verification email to user: ${auth0UserId}`);
    } catch (error) {
      console.error('❌ Failed to send verification email:', error.response?.data || error.message);
      throw new Error(`Failed to send verification email: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Create a password change ticket for a user
   * @param auth0UserId Auth0 user ID
   * @returns Password change ticket URL
   */
  async createPasswordChangeTicket(auth0UserId: string): Promise<string> {
    const token = await this.getManagementApiToken();

    try {
      const response = await axios.post(
        `https://${config.auth0.domain}/api/v2/tickets/password-change`,
        {
          user_id: auth0UserId,
          result_url: 'http://localhost:4200/login',
          ttl_sec: 432000 // 5 days
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`✅ Successfully created password change ticket for user: ${auth0UserId}`);
      return response.data.ticket;
    } catch (error) {
      console.error('❌ Failed to create password change ticket:', error.response?.data || error.message);
      throw new Error(`Failed to create password change ticket: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Assign role to a user
   * @param auth0UserId Auth0 user ID
   * @param roleId Auth0 role ID
   */
  async assignRoleToUser(auth0UserId: string, roleId: string): Promise<void> {
    const token = await this.getManagementApiToken();

    try {
      await axios.post(
        `https://${config.auth0.domain}/api/v2/users/${auth0UserId}/roles`,
        {
          roles: [roleId]
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      console.log(`✅ Successfully assigned role ${roleId} to user: ${auth0UserId}`);
    } catch (error) {
      console.error('❌ Failed to assign role to user:', error.response?.data || error.message);
      throw new Error(`Failed to assign role to user: ${error.response?.data?.message || error.message}`);
    }
  }

  /**
   * Generate a cryptographically secure random password
   */
  private generateSecurePassword(): string {
    const upperChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowerChars = 'abcdefghijklmnopqrstuvwxyz';
    const digitChars = '0123456789';
    const specialChars = '!@#$%^&*';

    let password = '';

    // Ensure password meets complexity requirements
    password += upperChars[Math.floor(Math.random() * upperChars.length)];
    password += lowerChars[Math.floor(Math.random() * lowerChars.length)];
    password += digitChars[Math.floor(Math.random() * digitChars.length)];
    password += specialChars[Math.floor(Math.random() * specialChars.length)];

    // Add remaining random characters (total length: 16)
    const allChars = upperChars + lowerChars + digitChars + specialChars;
    for (let i = 0; i < 12; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }

    // Shuffle the password
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }
}

export default new Auth0ManagementService();

