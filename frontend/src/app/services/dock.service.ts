import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface DockDto {
  id?: string;
  name: string;
  dockside: string;
  location: number;
  length: number;
  depth: number;
  maxTeu: number;
  maxDraft: number;
  status?: string;
  resourceIds?: string[];
  allowedVesselTypeIds?: string[];
  storageAreaIds?: string[];
}

export interface DockEditDto {
  name?: string | null;
  dockside?: string | null;
  location?: number | null;
  length?: number | null;
  depth?: number | null;
  maxTeu?: number | null;
  maxDraft?: number | null;
  resourceIds?: string[] | null;
  status?: string | null;
  allowedVesselTypeIds?: string[] | null;
}

/**
 * Dock Service
 *
 * Service for dock CRUD operations and search.
 * Connects to backend DockController REST API.
 */
@Injectable({
  providedIn: 'root'
})
export class DockService {
  private apiUrl = '/api/Dock';

  constructor(private http: HttpClient) {}

  getAllDocks(): Observable<DockDto[]> {
    return this.http.get<DockDto[]>(this.apiUrl);
  }

  getDockById(id: string): Observable<DockDto> {
    return this.http.get<DockDto>(`${this.apiUrl}/${id}`);
  }

  searchDocks(name?: string, vesselType?: string, location?: string): Observable<DockDto[]> {
    const params = new URLSearchParams();
    if (name) params.append('name', name);
    if (vesselType) params.append('vesselType', vesselType);
    if (location) params.append('location', location);

    const queryString = params.toString();
    return this.http.get<DockDto[]>(`${this.apiUrl}/Search${queryString ? '?' + queryString : ''}`);
  }

  createDock(dock: DockDto): Observable<DockDto> {
    return this.http.post<DockDto>(`${this.apiUrl}/CreateDock`, dock);
  }

  updateDock(id: string, dock: DockDto): Observable<DockDto> {
    // Convert DockDto to DockEditDto for the backend
    const editDto: DockEditDto = {
      name: dock.name,
      dockside: dock.dockside,
      location: dock.location,
      length: dock.length,
      depth: dock.depth,
      maxTeu: dock.maxTeu,
      maxDraft: dock.maxDraft,
      resourceIds: dock.resourceIds || null,
      status: null,
      allowedVesselTypeIds: dock.allowedVesselTypeIds || null
    };

    return this.http.put<DockDto>(`${this.apiUrl}/UpdateDock/${id}`, editDto);
  }

  deleteDock(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  /**
   * Add a resource to a dock
   * @param dockId - Dock ID
   * @param resourceId - Resource ID to add
   * @returns Observable of the updated dock
   */
  addResource(dockId: string, resourceId: string): Observable<DockDto> {
    return this.http.post<DockDto>(`${this.apiUrl}/${dockId}/resources/${resourceId}`, {});
  }

  /**
   * Remove a resource from a dock
   * @param dockId - Dock ID
   * @param resourceId - Resource ID to remove
   * @returns Observable of the updated dock
   */
  removeResource(dockId: string, resourceId: string): Observable<DockDto> {
    return this.http.delete<DockDto>(`${this.apiUrl}/${dockId}/resources/${resourceId}`);
  }

  /**
   * Add a storage area to a dock
   * @param dockId - Dock ID
   * @param storageAreaId - Storage Area ID to add
   * @returns Observable of the updated dock
   */
  addStorageArea(dockId: string, storageAreaId: string): Observable<DockDto> {
    return this.http.post<DockDto>(`${this.apiUrl}/${dockId}/storage-areas/${storageAreaId}`, {});
  }

  /**
   * Remove a storage area from a dock
   * @param dockId - Dock ID
   * @param storageAreaId - Storage Area ID to remove
   * @returns Observable of the updated dock
   */
  removeStorageArea(dockId: string, storageAreaId: string): Observable<DockDto> {
    return this.http.delete<DockDto>(`${this.apiUrl}/${dockId}/storage-areas/${storageAreaId}`);
  }
}
