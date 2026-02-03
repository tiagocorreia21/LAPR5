import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { lastValueFrom } from 'rxjs';
import { IncidentTypeDTO, IncidentTypeEditDTO } from '../models/incident-type.model';

@Injectable({
  providedIn: 'root'
})
export class IncidentTypeService {
  private readonly apiUrl = 'http://localhost:4000/api/incidentTypes';

  constructor(private http: HttpClient) {}

  // Get all incident types
  async getAllIncidentTypes(): Promise<IncidentTypeDTO[]> {
    return lastValueFrom(this.http.get<IncidentTypeDTO[]>(this.apiUrl));
  }

  // Get incident type by ID
  async getIncidentTypeById(id: string): Promise<IncidentTypeDTO> {
    return lastValueFrom(this.http.get<IncidentTypeDTO>(`${this.apiUrl}/${id}`));
  }

  // Get incident type by code
  async getIncidentTypeByCode(code: string): Promise<IncidentTypeDTO> {
    return lastValueFrom(this.http.get<IncidentTypeDTO>(`${this.apiUrl}/code/${code}`));
  }

  // Get child incident types (hierarchy)
  async getChildIncidentTypes(parentId: string): Promise<IncidentTypeDTO[]> {
    return lastValueFrom(this.http.get<IncidentTypeDTO[]>(`${this.apiUrl}/children/${parentId}`));
  }

  // Create new incident type
  async createIncidentType(dto: IncidentTypeDTO): Promise<IncidentTypeDTO> {
    return lastValueFrom(this.http.post<IncidentTypeDTO>(this.apiUrl, dto));
  }

  // Update existing incident type
  async updateIncidentType(id: string, dto: IncidentTypeEditDTO): Promise<IncidentTypeDTO> {
    return lastValueFrom(this.http.put<IncidentTypeDTO>(`${this.apiUrl}/${id}`, dto));
  }

  // Delete incident type
  async deleteIncidentType(id: string): Promise<void> {
    return lastValueFrom(this.http.delete<void>(`${this.apiUrl}/${id}`));
  }

  // Search incident types by name and/or severity
  async searchIncidentTypes(name?: string, severity?: string): Promise<IncidentTypeDTO[]> {
    let params = new HttpParams();
    if (name) params = params.set('name', name);
    if (severity) params = params.set('severity', severity);

    try {
      return await lastValueFrom(this.http.get<IncidentTypeDTO[]>(`${this.apiUrl}/search`, { params }));
    } catch (error: any) {
      // If 404, return empty array instead of throwing error
      if (error?.status === 404) {
        return [];
      }
      throw error;
    }
  }

  // Get next available incident type code
  async getNextCode(): Promise<string> {
    const response = await lastValueFrom(
      this.http.get<{ nextCode: string }>(`${this.apiUrl}/next-code`)
    );
    return response.nextCode;
  }
}

