import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export enum ManifestType {
  UNLODING = 'UNLODING',
  LOADING = 'LOADING'
}

export enum CargoType {
  REEFER = 'REEFER',
  GENERAL = 'GENERAL',
  ELECTRONIC = 'ELECTRONIC',
  HAZMAT = 'HAZMAT',
  OVERSIZED_INDUSTRIAL_EQUIPMENT = 'OVERSIZED_INDUSTRIAL_EQUIPMENT'
}

export interface ContainerDto {
  isoNumber: string; // Must comply with ISO 6346:2022
  cargoType: CargoType;
  bay: number;
  row: number;
  tier: number;
}

export interface CargoManifestDto {
  id?: string;
  manifestType: ManifestType;
  containers: ContainerDto[];
}

export interface CrewMemberDto {
  fullName: string;
  citizenId: string;
  nationality: string; // ISO 3166-1 alpha-2
  role?: string;
}

export interface VesselVisitNotificationDTO {
  id?: string;
  status: string;
  volume?: number;
  captainName: string;
  crewCount: number;
  safetyOfficers: string[];
  detailedCrewList?: CrewMemberDto[]; // Optional detailed crew info for security
  entryDate: string;
  exitDate?: string;
  rejectionReason?: string;
  cargoManifest?: CargoManifestDto; // Required: unloading/loading cargo manifest
  assignedDockId?: string;
  assignedDockName?: string; // Dock name for display
  vesselRecordId: string;
  vesselName?: string;
  vesselImo?: string;
  vesselMmsi?: string;
  decisionLogs?: DecisionLogDTO[];
}

export interface DecisionLogDTO {
  officerId: string;
  decision: string;
  remarks: string;
  timestamp: string;
}

export interface VisitNotificationEditDTO {
  captainName?: string;
  crewCount?: number;
  safetyOfficers?: string[];
  entryDate?: string;
  exitDate?: string;
  volume?: number;
}

@Injectable({
  providedIn: 'root'
})
export class VesselVisitService {
  private apiUrl = '/api/VesselVisitNotifications';

  constructor(private http: HttpClient) {}

  // Get all visit notifications
  getAll(): Observable<VesselVisitNotificationDTO[]> {
    return this.http.get<VesselVisitNotificationDTO[]>(this.apiUrl);
  }

  // Get visit notification by ID
  getById(id: string): Observable<VesselVisitNotificationDTO> {
    return this.http.get<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}`);
  }

  // Create new visit notification
  create(notification: VesselVisitNotificationDTO): Observable<VesselVisitNotificationDTO> {
    return this.http.post<VesselVisitNotificationDTO>(this.apiUrl, notification);
  }

  // Update visit notification
  update(id: string, notification: VisitNotificationEditDTO): Observable<VesselVisitNotificationDTO> {
    return this.http.put<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}`, notification);
  }

  // Delete visit notification
  delete(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }

  // Approve visit notification
  approve(id: string, dockId: string, officerId: string): Observable<VesselVisitNotificationDTO> {
    const params = new HttpParams()
      .set('dockId', dockId)
      .set('officerId', officerId);
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/approve`, {}, { params });
  }

  // Reject visit notification
  reject(id: string, rejectionReason: string, officerId: string): Observable<VesselVisitNotificationDTO> {
    const params = new HttpParams()
      .set('rejectionReason', rejectionReason)
      .set('officerId', officerId);
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/reject`, {}, { params });
  }

  // Submit for approval (SAR completes the notification)
  submit(id: string): Observable<VesselVisitNotificationDTO> {
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/submit`, {});
  }

  // Reset to pending
  resetToPending(id: string, officerId: string): Observable<VesselVisitNotificationDTO> {
    const params = new HttpParams().set('officerId', officerId);
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/reset-to-pending`, {}, { params });
  }

  // Schedule visit
  schedule(id: string): Observable<VesselVisitNotificationDTO> {
    return this.http.patch<VesselVisitNotificationDTO>(`${this.apiUrl}/${id}/schedule`, {});
  }

  // Search/filter visit notifications
  search(status?: string, startDate?: string, endDate?: string): Observable<VesselVisitNotificationDTO[]> {
    let params = new HttpParams();
    if (status) params = params.set('status', status);
    if (startDate) params = params.set('startDate', startDate);
    if (endDate) params = params.set('endDate', endDate);
    return this.http.get<VesselVisitNotificationDTO[]>(`${this.apiUrl}/Search`, { params });
  }

  // Get my submitted notifications (for SAR)
  getMyStatus(): Observable<VesselVisitNotificationDTO[]> {
    return this.http.get<VesselVisitNotificationDTO[]>(`${this.apiUrl}/MyStatus`);
  }

  // Get pending notifications (for Port Authority)
  getPending(): Observable<VesselVisitNotificationDTO[]> {
    return this.http.get<VesselVisitNotificationDTO[]>(`${this.apiUrl}/pending`);
  }
}

