import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface VesselVisitNotificationDTO {
  id: string;
  vesselRecordId: string;
  vesselName?: string;
  captainName: string;
  crewCount: number;
  safetyOfficers: string[];
  entryDate: string;
  exitDate?: string;
  volume?: number;
  status: string;
  assignedDockId?: string;
  assignedDockName?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

@Injectable({
  providedIn: 'root'
})
export class VesselVisitNotificationService {
  private apiUrl = '/api/vesselVisitNotifications';

  constructor(private http: HttpClient) {}

  /**
   * Get all vessel visit notifications
   */
  getAll(): Observable<VesselVisitNotificationDTO[]> {
    return this.http.get<VesselVisitNotificationDTO[]>(this.apiUrl);
  }

  /**
   * Get VVNs by status
   */
  getByStatus(status: string): Observable<VesselVisitNotificationDTO[]> {
    const params = new HttpParams().set('status', status);
    return this.http.get<VesselVisitNotificationDTO[]>(this.apiUrl, { params });
  }

  /**
   * Get pending VVNs (for port authority review)
   */
  getPending(): Observable<VesselVisitNotificationDTO[]> {
    return this.http.get<VesselVisitNotificationDTO[]>(`${this.apiUrl}/pending`);
  }

  /**
   * Get VVN by ID
   */
  getById(id: string): Observable<VesselVisitNotificationDTO> {
    return this.http.get<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new VVN
   */
  create(vvn: VesselVisitNotificationDTO): Observable<VesselVisitNotificationDTO> {
    return this.http.post<VesselVisitNotificationDTO>(this.apiUrl, vvn);
  }

  /**
   * Update VVN
   */
  update(id: string, vvn: VesselVisitNotificationDTO): Observable<VesselVisitNotificationDTO> {
    return this.http.put<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}`, vvn);
  }

  /**
   * Delete VVN
   */
  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Submit VVN for approval
   */
  submit(id: string): Observable<VesselVisitNotificationDTO> {
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/submit`, {});
  }

  /**
   * Approve VVN
   */
  approve(id: string, dockId: string, officerId: string): Observable<VesselVisitNotificationDTO> {
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/approve`, { dockId, officerId });
  }

  /**
   * Reject VVN
   */
  reject(id: string, reason: string, officerId: string): Observable<VesselVisitNotificationDTO> {
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/reject`, { reason, officerId });
  }
}

