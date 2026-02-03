import { Service } from 'typedi';
import config from '../../config';
import { Result } from '../core/logic/Result';
import IVesselVisitNotificationService from './IServices/IVesselVisitNotificationService';
import { IVesselVisitNotificationDTO, IVVNQueryParams } from '../dto/IVesselVisitNotificationDTO';
import axios from 'axios';

@Service()
export default class VesselVisitNotificationService implements IVesselVisitNotificationService {
  private readonly backendUrl: string;

  constructor() {
    this.backendUrl = config.csharpBackendUrl;
  }

  public async getVesselVisitNotifications(params?: IVVNQueryParams): Promise<Result<IVesselVisitNotificationDTO[]>> {
    try {
      // Build query string
      const queryParams = new URLSearchParams();
      if (params?.status) {
        queryParams.append('status', params.status);
      }
      if (params?.startDate) {
        queryParams.append('startDate', params.startDate);
      }
      if (params?.endDate) {
        queryParams.append('endDate', params.endDate);
      }
      // Adiciona suporte para targetDay
      if (params?.targetDay) {
        queryParams.append('targetDay', params.targetDay);
        console.log(`[VesselVisitNotificationService] Fetching VVNs for targetDay: ${params.targetDay}`);
      }

      const queryString = queryParams.toString();
      const url = `${this.backendUrl}/api/VesselVisitNotifications${queryString ? '?' + queryString : ''}`;

      const response = await axios.get(url, {
        timeout: 30000, // 30 second timeout
        headers: {
          'Content-Type': 'application/json',
        }
      });

      if (params?.targetDay) {
        console.log(`[VesselVisitNotificationService] Retrieved ${response.data.length} VVNs for targetDay: ${params.targetDay}`);
      }

      return Result.ok<IVesselVisitNotificationDTO[]>(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED') {
          return Result.fail<IVesselVisitNotificationDTO[]>(
            'Cannot connect to C# backend. Please ensure the backend server is running on ' + this.backendUrl
          );
        }
        if (error.response) {
          return Result.fail<IVesselVisitNotificationDTO[]>(
            `Backend error: ${error.response.status} - ${JSON.stringify(error.response.data)}`
          );
        }
      }
      
      return Result.fail<IVesselVisitNotificationDTO[]>(
        `Failed to fetch vessel visit notifications: ${error.message}`
      );
    }
  }

  public async getVesselVisitNotificationById(id: string): Promise<Result<IVesselVisitNotificationDTO>> {
    try {
      const url = `${this.backendUrl}/api/VesselVisitNotifications/${id}`;

      const response = await axios.get(url, {
        timeout: 30000,
        headers: {
          'Content-Type': 'application/json',
        }
      });

      return Result.ok<IVesselVisitNotificationDTO>(response.data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNREFUSED') {
          return Result.fail<IVesselVisitNotificationDTO>(
            'Cannot connect to C# backend. Please ensure the backend server is running on ' + this.backendUrl
          );
        }
        if (error.response) {
          if (error.response.status === 404) {
            return Result.fail<IVesselVisitNotificationDTO>('Vessel visit notification not found');
          }
          return Result.fail<IVesselVisitNotificationDTO>(
            `Backend error: ${error.response.status} - ${JSON.stringify(error.response.data)}`
          );
        }
      }
      
      return Result.fail<IVesselVisitNotificationDTO>(
        `Failed to fetch vessel visit notification: ${error.message}`
      );
    }
  }
}

