import { Service } from 'typedi';
import axios, { AxiosInstance } from 'axios';
import config from '../../config';
import { retry } from '../utils/retry';

export interface IDockDTO {
  id: string;
  code?: string;
  name?: string;
  // Add other dock properties as needed
}

/**
 * Client for inter-service communication with Port Facilities Service (old backend)
 * US 4.1.8 - Dock validation
 */
@Service()
export default class PortFacilitiesClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: config.csharpBackendUrl,
      timeout: 5000,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * Validate that a dock exists in the port facilities system
   * @param dockId - The dock identifier to validate
   * @returns true if dock exists, false otherwise
   * @throws Error if service is unavailable (after retries)
   */
  async validateDock(dockId: string): Promise<boolean> {
    try {
      const result = await retry(
        async () => {
          const response = await this.client.get(`/api/dock/${dockId}`);
          return response.status === 200;
        },
        {
          maxRetries: 3,
          initialDelay: 500,
          maxDelay: 3000,
          backoffFactor: 2,
        },
      );
      return result;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          return false; // Dock doesn't exist
        }
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
          throw new Error('Port facilities service timeout');
        }
        if (error.code === 'ECONNREFUSED') {
          throw new Error('Cannot connect to port facilities service');
        }
      }
      throw new Error('Unable to validate dock: ' + (error as Error).message);
    }
  }

  /**
   * Get dock details from the port facilities system
   * @param dockId - The dock identifier
   * @returns Dock data or null if not found
   */
  async getDock(dockId: string): Promise<IDockDTO | null> {
    try {
      const response = await this.client.get(`/api/dock/${dockId}`);
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  }

  /**
   * Get all docks from the port facilities system
   * US 4.1.8 - Dropdown for dock selection
   * @returns Array of docks
   * @throws Error if service is unavailable (after retries)
   */
  async getDocks(): Promise<IDockDTO[]> {
    try {
      const result = await retry(
        async () => {
          const response = await this.client.get('/api/dock');
          return response.data;
        },
        {
          maxRetries: 3,
          initialDelay: 500,
          maxDelay: 3000,
          backoffFactor: 2,
        },
      );
      return result;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
          throw new Error('Port facilities service timeout');
        }
        if (error.code === 'ECONNREFUSED') {
          throw new Error('Cannot connect to port facilities service');
        }
      }
      throw new Error('Unable to fetch docks: ' + (error as Error).message);
    }
  }
}
