import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { IncidentDTO, IncidentEditDTO } from '../models/incident.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class IncidentService {
  private readonly API_URL = `${environment.apiUrl}/incidents`;

  constructor(private http: HttpClient) {}

  /**
   * Get all incidents
   */
  async getAllIncidents(): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(this.API_URL));
  }

  /**
   * Get incident by identifier
   */
  async getIncidentByIdentifier(identifier: string): Promise<IncidentDTO> {
    return firstValueFrom(this.http.get<IncidentDTO>(`${this.API_URL}/${identifier}`));
  }

  /**
   * Get active incidents
   */
  async getActiveIncidents(): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/active`));
  }

  /**
   * Get resolved incidents
   */
  async getResolvedIncidents(): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/resolved`));
  }

  /**
   * Get incidents by date range
   */
  async getIncidentsByDateRange(startDate: string, endDate: string): Promise<IncidentDTO[]> {
    const params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/by-date-range`, { params }));
  }

  /**
   * Get incidents by severity
   */
  async getIncidentsBySeverity(severity: string): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/by-severity/${severity}`));
  }

  /**
   * Get incidents by VVE
   */
  async getIncidentsByVVE(vveIdentifier: string): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/by-vve/${vveIdentifier}`));
  }

  /**
   * Get incidents affecting ongoing VVEs
   */
  async getIncidentsAffectingOngoing(): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/affecting-ongoing`));
  }

  /**
   * Get incidents affecting upcoming VVEs
   */
  async getIncidentsAffectingUpcoming(): Promise<IncidentDTO[]> {
    return firstValueFrom(this.http.get<IncidentDTO[]>(`${this.API_URL}/affecting-upcoming`));
  }

  /**
   * Search incidents with filters
   */
  async searchIncidents(
    severity?: string,
    status?: string,
    vveIdentifier?: string,
    startDate?: string,
    endDate?: string
  ): Promise<IncidentDTO[]> {
    let params = new HttpParams();

    if (severity) params = params.set('severity', severity);
    if (status) params = params.set('status', status);
    if (vveIdentifier) params = params.set('vveIdentifier', vveIdentifier);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);

    return firstValueFrom(this.http.get<IncidentDTO[]>(this.API_URL, { params }));
  }

  /**
   * Create a new incident
   */
  async createIncident(incident: IncidentDTO): Promise<IncidentDTO> {
    return firstValueFrom(this.http.post<IncidentDTO>(this.API_URL, incident));
  }

  /**
   * Update an incident
   */
  async updateIncident(identifier: string, incident: IncidentEditDTO): Promise<IncidentDTO> {
    return firstValueFrom(this.http.put<IncidentDTO>(`${this.API_URL}/${identifier}`, incident));
  }

  /**
   * Resolve an incident
   */
  async resolveIncident(identifier: string, endTime?: string): Promise<IncidentDTO> {
    const body = endTime ? { endTime } : { endTime: new Date().toISOString() };
    return firstValueFrom(this.http.post<IncidentDTO>(`${this.API_URL}/${identifier}/resolve`, body));
  }

  /**
   * Reopen an incident
   */
  async reopenIncident(identifier: string): Promise<IncidentDTO> {
    return firstValueFrom(this.http.post<IncidentDTO>(`${this.API_URL}/${identifier}/reopen`, {}));
  }

  /**
   * Add VVE to incident
   */
  async addVVEToIncident(identifier: string, vveIdentifier: string): Promise<IncidentDTO> {
    return firstValueFrom(
      this.http.post<IncidentDTO>(`${this.API_URL}/${identifier}/add-vve`, { vveIdentifier })
    );
  }

  /**
   * Remove VVE from incident
   */
  async removeVVEFromIncident(identifier: string, vveIdentifier: string): Promise<IncidentDTO> {
    return firstValueFrom(
      this.http.post<IncidentDTO>(`${this.API_URL}/${identifier}/remove-vve`, { vveIdentifier })
    );
  }

  /**
   * Delete an incident
   */
  async deleteIncident(identifier: string): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.API_URL}/${identifier}`));
  }

  /**
   * Get next available incident identifier
   */
  async getNextIdentifier(): Promise<string> {
    const response = await firstValueFrom(
      this.http.get<{ nextIdentifier: string }>(`${this.API_URL}/next-identifier`)
    );
    return response.nextIdentifier;
  }
}

