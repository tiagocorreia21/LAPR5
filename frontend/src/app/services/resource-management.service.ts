import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Resource {
  id?: string;
  description: string;
  resourceType: string;
  status: string;
  configTime: number;
  operationalCapacity: string;
  qualifications?: string[];
}

/**
 * Resource Management Service
 *
 * Modular service for physical resources CRUD operations.
 * All methods are reusable and can be called from any component.
 */
@Injectable({
  providedIn: 'root'
})
export class ResourceManagementService {
  private apiUrl = '/api/resource'; // Configure your API URL
  private resourcesSubject = new BehaviorSubject<Resource[]>([]);
  public resources$ = this.resourcesSubject.asObservable();

  // Enum mappings for backend
  private readonly RESOURCE_TYPE_MAP: Record<string, number> = {
    'CRANE': 0,
    'FORKLIFT': 1,
    'TRUCK': 2,
    'CONTAINER': 3,
    'OTHER': 4
  };

  private readonly RESOURCE_STATUS_MAP: Record<string, number> = {
    'AVAILABLE': 0,
    'IN_USE': 1,
    'MAINTENANCE': 2,
    'DEACTIVATED': 3
  };

  private readonly REVERSE_RESOURCE_TYPE_MAP: Record<number, string> = {
    0: 'CRANE',
    1: 'FORKLIFT',
    2: 'TRUCK',
    3: 'CONTAINER',
    4: 'OTHER'
  };

  private readonly REVERSE_RESOURCE_STATUS_MAP: Record<number, string> = {
    0: 'AVAILABLE',
    1: 'IN_USE',
    2: 'MAINTENANCE',
    3: 'DEACTIVATED'
  };

  constructor(private http: HttpClient) {}

  /**
   * Get all resources
   *
   * @returns Observable of resources array
   *
   * @example
   * resourceService.getAllResources().subscribe(resources => {
   *   console.log('Resources:', resources);
   * });
   */
  getAllResources(): Observable<Resource[]> {
    return this.http.get<Resource[]>(this.apiUrl).pipe(
      tap(resources => {
        // Convert numeric enums back to strings
        resources.forEach(resource => {
          resource.resourceType = this.numberToResourceTypeString(resource.resourceType as any);
          resource.status = this.numberToResourceStatusString(resource.status as any);
        });
        this.resourcesSubject.next(resources);
      })
    );
  }

  /**
   * Get resource by ID
   *
   * @param id - Resource ID
   * @returns Observable of resource
   *
   * @example
   * resourceService.getResourceById('123').subscribe(resource => {
   *   console.log('Resource:', resource);
   * });
   */
  getResourceById(id: string): Observable<Resource> {
    return this.http.get<Resource>(`${this.apiUrl}/${id}`);
  }

  /**
   * Create new resource
   *
   * @param resource - Resource data
   * @returns Observable of created resource
   *
   * @example
   * const newResource = {
   *   name: 'Crane Alpha',
   *   type: 'CRANE',
   *   status: 'AVAILABLE',
   *   serialNumber: 'CRN-001',
   *   location: 'Dock A',
   *   capacity: '50 tons'
   * };
   * resourceService.createResource(newResource).subscribe(resource => {
   *   console.log('Created resource:', resource);
   * });
   */
  createResource(resource: Omit<Resource, 'id' | 'createdAt' | 'updatedAt'>): Observable<Resource> {
    // Transform to match backend ResourceDTO format
    // Backend expects numeric enum values and primitive values for configTime and operationalCapacity
    // Qualifications are sent as string codes
    const createDto: any = {
      description: resource.description,
      resourceType: this.stringToResourceTypeEnum(resource.resourceType),
      status: this.stringToResourceStatusEnum(resource.status),
      configTime: resource.configTime,  // Primitive value
      operationalCapacity: resource.operationalCapacity,  // Primitive value
      qualifications: resource.qualifications || []  // String codes
    };

    console.log('Creating resource with body:', createDto);

    return this.http.post<Resource>(`${this.apiUrl}/CreateResource`, createDto).pipe(
      tap((response) => {
        // Convert numeric enums back to strings in response
        if (response) {
          response.resourceType = this.numberToResourceTypeString(response.resourceType as any);
          response.status = this.numberToResourceStatusString(response.status as any);
          // Add new resource to the list
          const currentResources = this.resourcesSubject.value;
          this.resourcesSubject.next([...currentResources, response]);
        }
      })
    );
  }

  /**
   * Update existing resource
   *
   * @param id - Resource ID
   * @param resource - Updated resource data
   * @returns Observable of updated resource
   *
   * @example
   * resourceService.updateResource('123', { status: 'MAINTENANCE' })
   *   .subscribe(resource => {
   *     console.log('Updated resource:', resource);
   *   });
   */
  updateResource(id: string, resource: Partial<Resource>): Observable<Resource> {
    // Transform the resource to match backend ResourceDTO format
    // Backend now expects ResourceDTO with numeric enum values and primitive values for ConfigTime and OperationalCapacity
    const updateDto: any = {};

    if (resource.description !== undefined) updateDto.description = resource.description;

    // Send qualifications as string codes (the backend will convert them to QualificationIds)
    if (resource.qualifications !== undefined) updateDto.qualifications = resource.qualifications;

    if (resource.status !== undefined) updateDto.status = this.stringToResourceStatusEnum(resource.status);
    if (resource.resourceType !== undefined) updateDto.resourceType = this.stringToResourceTypeEnum(resource.resourceType);

    // Send ConfigTime and OperationalCapacity as primitives (not wrapped in value objects)
    if (resource.configTime !== undefined) {
      updateDto.configTime = resource.configTime;
    }
    if (resource.operationalCapacity !== undefined) {
      updateDto.operationalCapacity = resource.operationalCapacity;
    }

    console.log('Sending update request with body:', updateDto);

    return this.http.put<Resource>(`${this.apiUrl}/UpdateResource/${id}`, updateDto).pipe(
      tap((response) => {
        // Convert numeric enums back to strings in response
        if (response) {
          response.resourceType = this.numberToResourceTypeString(response.resourceType as any);
          response.status = this.numberToResourceStatusString(response.status as any);
          // Update in local list
          const currentResources = this.resourcesSubject.value;
          const index = currentResources.findIndex(r => r.id === id);
          if (index !== -1) {
            currentResources[index] = response;
            this.resourcesSubject.next([...currentResources]);
          }
        }
      })
    );
  }

  /**
   * Delete resource
   *
   * @param id - Resource ID
   * @returns Observable of void
   *
   * @example
   * resourceService.deleteResource('123').subscribe(() => {
   *   console.log('Resource deleted');
   * });
   */
  deleteResource(id: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        // Remove from local list
        const currentResources = this.resourcesSubject.value.filter(r => r.id !== id);
        this.resourcesSubject.next(currentResources);
      })
    );
  }

  /**
   * Get resources by type
   *
   * @param type - Resource type
   * @returns Observable of resources array
   *
   * @example
   * resourceService.getResourcesByType('CRANE').subscribe(resources => {
   *   console.log('Cranes:', resources);
   * });
   */
  getResourcesByType(type: string): Observable<Resource[]> {
    return this.http.get<Resource[]>(`${this.apiUrl}/type/${type}`);
  }

  /**
   * Get resources by status
   *
   * @param status - Resource status
   * @returns Observable of resources array
   *
   * @example
   * resourceService.getResourcesByStatus('AVAILABLE').subscribe(resources => {
   *   console.log('Available resources:', resources);
   * });
   */
  getResourcesByStatus(status: string): Observable<Resource[]> {
    return this.http.get<Resource[]>(`${this.apiUrl}/status/${status}`);
  }

  /**
   * Get resources by location
   *
   * @param location - Location name
   * @returns Observable of resources array
   *
   * @example
   * resourceService.getResourcesByLocation('Dock A').subscribe(resources => {
   *   console.log('Dock A resources:', resources);
   * });
   */
  getResourcesByLocation(location: string): Observable<Resource[]> {
    return this.http.get<Resource[]>(`${this.apiUrl}/location/${location}`);
  }

  /**
   * Search resources by multiple criteria
   *
   * @param params - Search parameters
   * @returns Observable of resources array
   *
   * @example
   * resourceService.searchResources({ description: 'forklift', status: 'AVAILABLE' }).subscribe(resources => {
   *   console.log('Filtered resources:', resources);
   * });
   */
  searchResources(params: {
    code?: string,
    description?: string,
    type?: string,
    status?: string
  }): Observable<Resource[]> {
    let queryParams = '?';
    if (params.code) queryParams += `code=${params.code}&`;
    if (params.description) queryParams += `description=${params.description}&`;
    if (params.type) {
      const typeEnum = this.stringToResourceTypeEnum(params.type);
      queryParams += `type=${typeEnum}&`;
    }
    if (params.status) {
      const statusEnum = this.stringToResourceStatusEnum(params.status);
      queryParams += `status=${statusEnum}&`;
    }

    return this.http.get<Resource[]>(`${this.apiUrl}/Search${queryParams}`).pipe(
      tap(resources => {
        resources.forEach(resource => {
          resource.resourceType = this.numberToResourceTypeString(resource.resourceType as any);
          resource.status = this.numberToResourceStatusString(resource.status as any);
        });
        this.resourcesSubject.next(resources);
      })
    );
  }

  /**
   * Update resource status
   *
   * @param id - Resource ID
   * @param status - New status
   * @returns Observable of updated resource
   *
   * @example
   * resourceService.updateResourceStatus('123', 'MAINTENANCE').subscribe(resource => {
   *   console.log('Resource status updated:', resource);
   * });
   */
  updateResourceStatus(id: string, status: Resource['status']): Observable<Resource> {
    return this.updateResource(id, { status });
  }

  /**
   * Deactivate resource
   *
   * @param id - Resource ID
   * @returns Observable of updated resource
   *
   * @example
   * resourceService.deactivateResource('123').subscribe(resource => {
   *   console.log('Resource deactivated:', resource);
   * });
   */
  deactivateResource(id: string): Observable<Resource> {
    return this.updateResourceStatus(id, 'DEACTIVATED');
  }

  /**
   * Activate resource
   *
   * @param id - Resource ID
   * @returns Observable of updated resource
   *
   * @example
   * resourceService.activateResource('123').subscribe(resource => {
   *   console.log('Resource activated:', resource);
   * });
   */
  activateResource(id: string): Observable<Resource> {
    return this.updateResourceStatus(id, 'AVAILABLE');
  }

  /**
   * Bulk delete resources
   *
   * @param ids - Array of resource IDs
   * @returns Observable of void
   *
   * @example
   * resourceService.bulkDeleteResources(['123', '456']).subscribe(() => {
   *   console.log('Resources deleted');
   * });
   */
  bulkDeleteResources(ids: string[]): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/bulk-delete`, { ids }).pipe(
      tap(() => {
        // Remove from local list
        const currentResources = this.resourcesSubject.value.filter(r => !ids.includes(r.id!));
        this.resourcesSubject.next(currentResources);
      })
    );
  }

  /**
   * Remove a qualification from a resource
   *
   * @param id - Resource ID
   * @param qualificationCode - Qualification code to remove (e.g., "FORKLIFT", "CRANE")
   * @returns Observable of response message
   *
   * @example
   * resourceService.removeQualification('123', 'FORKLIFT').subscribe(() => {
   *   console.log('Qualification removed');
   * });
   */
  removeQualification(id: string, qualificationCode: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${id}/qualifications/${qualificationCode}`);
  }
  /**
   * Get current resources from subject
   *
   * @returns Current resources array
   */
  getCurrentResources(): Resource[] {
    return this.resourcesSubject.value;
  }

  private stringToResourceTypeEnum(value: string): number {
    return this.RESOURCE_TYPE_MAP[value] ?? 0;
  }

  private stringToResourceStatusEnum(value: string): number {
    return this.RESOURCE_STATUS_MAP[value] ?? 0;
  }

  private numberToResourceTypeString(value: number): string {
    return this.REVERSE_RESOURCE_TYPE_MAP[value] ?? 'OTHER';
  }

  private numberToResourceStatusString(value: number): string {
    return this.REVERSE_RESOURCE_STATUS_MAP[value] ?? 'AVAILABLE';
  }
}
