import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export enum StorageType {
  GENERAL = 'GENERAL',
  REFRIGERATED = 'REFRIGERATED',
  HAZMAT = 'HAZMAT',
  CONTAINERS = 'CONTAINERS',
  VEHICLES = 'VEHICLES',
  BULK = 'BULK'
}

export interface DockDistance {
  dockId: string;
  distanceInMeters: number;
}

export interface StorageArea {
  id?: string;
  type: string;
  name: string;
  location: string;
  maxCapacity: number;
  currentOccupancy: number;
  servedDockIds?: string[];
  dockDistances?: DockDistance[];
  servesAllDocks?: boolean;
}

export interface CreateStorageAreaRequest {
  type: string;
  name: string;
  location: string;
  maxCapacity: number;
  currentOccupancy: number;
  servedDockIds?: string[];
}

export interface UpdateStorageAreaRequest {
  type?: string;
  name?: string;
  location?: string;
  maxCapacity?: number;
  currentOccupancy?: number;
  servedDockIds?: string[];
}

@Injectable({
  providedIn: 'root'
})
export class StorageAreaService {
  private apiUrl = '/api/storage-areas';

  constructor(private http: HttpClient) {}

  getAllStorageAreas(): Observable<StorageArea[]> {
    return this.http.get<StorageArea[]>(this.apiUrl);
  }

  getStorageAreaById(id: string): Observable<StorageArea> {
    return this.http.get<StorageArea>(`${this.apiUrl}/${id}`);
  }

  createStorageArea(request: CreateStorageAreaRequest): Observable<StorageArea> {
    return this.http.post<StorageArea>(this.apiUrl, request);
  }

  updateStorageArea(id: string, request: UpdateStorageAreaRequest): Observable<StorageArea> {
    return this.http.put<StorageArea>(`${this.apiUrl}/${id}`, request);
  }

  deleteStorageArea(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Add a dock to a storage area
   * @param storageAreaId - Storage Area ID
   * @param dockId - Dock ID to add
   * @returns Observable of the updated storage area
   */
  addDock(storageAreaId: string, dockId: string): Observable<StorageArea> {
    return this.http.post<StorageArea>(`${this.apiUrl}/${storageAreaId}/docks/${dockId}`, {});
  }

  /**
   * Remove a dock from a storage area
   * @param storageAreaId - Storage Area ID
   * @param dockId - Dock ID to remove
   * @returns Observable of the updated storage area
   */
  removeDock(storageAreaId: string, dockId: string): Observable<StorageArea> {
    return this.http.delete<StorageArea>(`${this.apiUrl}/${storageAreaId}/docks/${dockId}`);
  }
}
