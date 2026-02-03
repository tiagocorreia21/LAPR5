import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  VesselVisitExecutionDTO,
  CompleteVesselVisitExecutionDTO,
  InitializeOperationsDTO,
  UpdateExecutedOperationsDTO,
  UpdateExecutedOperationsResponseDTO,
  UpdateBerthingDTO,
  UpdateBerthingResponseDTO
} from '../models/vessel-visit-execution.model';
import { GetDocksResponseDTO } from '../models/dock.model';

export interface VveFilters {
  dateFrom?: string;
  dateTo?: string;
  vvnId?: string;
  status?: string;
}

@Injectable({
  providedIn: 'root'
})
export class VesselVisitExecutionService {
  private apiUrl = '/api/vesselVisitExecutions';

  constructor(private http: HttpClient) {}

  /**
   * Get all vessel visit executions with optional filters
   * US 4.1.10 - Support filtering by date range, vessel, or execution status
   */
  getAll(filters?: VveFilters): Observable<VesselVisitExecutionDTO[]> {
    let params = new HttpParams();

    if (filters) {
      if (filters.dateFrom) {
        params = params.set('dateFrom', filters.dateFrom);
      }
      if (filters.dateTo) {
        params = params.set('dateTo', filters.dateTo);
      }
      if (filters.vvnId) {
        params = params.set('vvnId', filters.vvnId);
      }
      if (filters.status) {
        params = params.set('status', filters.status);
      }
    }

    return this.http.get<VesselVisitExecutionDTO[]>(this.apiUrl, { params });
  }

  /**
   * Get vessel visit execution by identifier
   */
  getByIdentifier(identifier: string): Observable<VesselVisitExecutionDTO> {
    return this.http.get<VesselVisitExecutionDTO>(`${this.apiUrl}/${identifier}`);
  }

  /**
   * Create new vessel visit execution
   */
  create(vve: VesselVisitExecutionDTO): Observable<VesselVisitExecutionDTO> {
    return this.http.post<VesselVisitExecutionDTO>(this.apiUrl, vve);
  }

  /**
   * Update vessel visit execution
   */
  update(vve: VesselVisitExecutionDTO): Observable<VesselVisitExecutionDTO> {
    return this.http.put<VesselVisitExecutionDTO>(this.apiUrl, vve);
  }

  /**
   * Delete vessel visit execution by identifier
   */
  delete(identifier: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${identifier}`);
  }

  /**
   * Complete vessel visit execution
   */
  complete(identifier: string, completeData: CompleteVesselVisitExecutionDTO): Observable<VesselVisitExecutionDTO> {
    return this.http.patch<VesselVisitExecutionDTO>(`${this.apiUrl}/${identifier}/complete`, completeData);
  }

  /**
   * US 4.1.9 - Initialize executed operations from operation plan
   */
  initializeOperations(identifier: string, data: InitializeOperationsDTO): Observable<VesselVisitExecutionDTO> {
    return this.http.post<VesselVisitExecutionDTO>(`${this.apiUrl}/${identifier}/operations/initialize`, data);
  }

  /**
   * US 4.1.9 - Update executed operations with actual execution data
   */
  updateExecutedOperations(identifier: string, data: UpdateExecutedOperationsDTO): Observable<UpdateExecutedOperationsResponseDTO> {
    return this.http.put<UpdateExecutedOperationsResponseDTO>(`${this.apiUrl}/${identifier}/operations`, data);
  }

  /**
   * US 4.1.8 - Update berthing information (actualBerthTime and actualDockId)
   * Only allowed for LogisticsOperator and Administrator roles
   * Only for VVEs with status IN_PROGRESS
   */
  updateBerthing(identifier: string, data: UpdateBerthingDTO): Observable<UpdateBerthingResponseDTO> {
    return this.http.put<UpdateBerthingResponseDTO>(`${this.apiUrl}/${identifier}/berthing`, data);
  }

  /**
   * US 4.1.8 - Get available docks from port facilities for dropdown selection
   * Fetches dock list from legacy backend via OEM proxy
   */
  getPortFacilitiesDocks(): Observable<GetDocksResponseDTO> {
    return this.http.get<GetDocksResponseDTO>('/api/portFacilities/docks');
  }
}
