import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap, catchError, map } from 'rxjs/operators';
import { environment } from '../../environments/environment';

/**
 * Operation Task in a Plan
 */
export interface OperationTask {
  taskType: string; // UNLOAD, LOAD, MOVE_TO_YARD, STACK_IN_YARD, MOVE_TO_WAREHOUSE, etc.
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  assignedResources?: string[]; // resource IDs or names
  containerId?: string;
  quantity?: number;
  notes?: string;
}

/**
 * Operation Plan for a VVN
 * This interface supports both preview and persisted plan formats
 */
export interface OperationPlan {
  // Common fields (both preview and persisted)
  vvnId: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  operations: OperationTask[];
  algorithmUsed: string; // OPTIMAL, HEURISTIC, GENETIC, AUTO
  totalOperations?: number;

  // Preview-specific fields
  vesselName?: string;
  dockName?: string;
  expectedDelay?: number; // minutes

  // Persisted-specific fields (from GET /api/operationPlans)
  planId?: string;
  targetDay?: string; // YYYY-MM-DD format
  dockId?: string; // Dock identifier (use instead of dockName for persisted)
  status?: string; // SCHEDULED, IN_PROGRESS, COMPLETED, etc.


  // Enriched VVN fields (from GET /api/operationPlans with enrichment)
  vesselImo?: string;
  vesselRecordId?: string;
  entryDate?: string; // ISO datetime
  exitDate?: string; // ISO datetime
  expectedDelayMin?: number | null; // Difference in minutes between plannedStart and entryDate

  // Optional audit fields
  createdAt?: string;
  createdBy?: string;
}

/**
 * Preview Response (before confirmation)
 */
export interface OperationPlanPreviewResponse {
  success: boolean;
  message: string;
  plans: OperationPlan[];
  metadata: {
    targetDay: string;
    algorithmUsed: string;
    vvnsCount: number;
    totalOperations: number;
    createdAt: string;
    createdBy: string;
  };
}

/**
 * Confirmation Response
 */
export interface OperationPlanConfirmResponse {
  success: boolean;
  message: string;
  targetDay: string;
  algorithmUsed: string;
  plansCreated: number;
  plansOverwritten: number;
  plans: Array<{
    planId: string;
    vvnId: string;
    dockId: string;
    plannedStart: string;
    plannedEnd: string;
    totalOperations: number;
    status: string;
  }>;
}

/**
 * Query parameters for listing plans
 */
export interface OperationPlanQueryParams {
  from?: string; // ISO date YYYY-MM-DD
  to?: string; // ISO date YYYY-MM-DD
  vesselId?: string; // Legacy - mapped to vvnId if provided
  vvnId?: string; // Exact VVN ID match
  vesselImo?: string; // Lookup VVNs by IMO
  vesselRecordId?: string; // Lookup VVNs by vessel UUID
  algorithm?: string;
}

/**
 * Resource Allocation Query Parameters
 */
export interface ResourceAllocationQueryParams {
  resourceId: string;
  resourceType: 'crane' | 'truck' | 'staff' | 'storageArea';
  from: string; // ISO date YYYY-MM-DD
  to: string; // ISO date YYYY-MM-DD
}

/**
 * Resource Operation Detail
 */
export interface ResourceOperationDetail {
  planId: string;
  vvnId: string;
  targetDay: string;
  sequenceNumber: number;
  taskType: string;
  plannedStart: string; // ISO datetime
  plannedEnd: string; // ISO datetime
  durationMinutes: number;
}

/**
 * Resource Allocation Response
 */
export interface ResourceAllocationResponse {
  resourceId: string;
  resourceType: 'crane' | 'truck' | 'staff' | 'storageArea';
  from: string;
  to: string;
  totalAllocatedTimeMinutes: number;
  totalOperations: number;
  operations: ResourceOperationDetail[];
}

@Injectable({
  providedIn: 'root'
})
export class OperationPlanService {
  private apiUrl = `${environment.apiUrl}/operationPlans`;

  constructor(private http: HttpClient) {
  }

  /**
   * Preview operation plans for a target day (US 4.1.2)
   * Does NOT persist to database
   */
  previewOperationPlans(data: {
    targetDay: string;
    algorithm: string;
  }): Observable<OperationPlanPreviewResponse> {
    return this.http.post<OperationPlanPreviewResponse>(`${this.apiUrl}/preview`, data);
  }

  /**
   * Confirm and persist operation plans (US 4.1.2)
   */
  confirmOperationPlans(data: {
    targetDay: string;
    algorithm: string;
  }): Observable<OperationPlanConfirmResponse> {
    console.log('📡 Confirming operation plans...', data);
    console.log('📡 Endpoint:', `${this.apiUrl}/confirm`);
    return this.http.post<OperationPlanConfirmResponse>(`${this.apiUrl}/confirm`, data).pipe(
      tap(response => console.log('✅ Confirm response:', response)),
      catchError(error => {
        console.error('❌ Confirm error:', error);
        throw error;
      })
    );
  }

  /**
   * Get persisted operation plans with filters (US 4.1.3)
   * Supports: targetDay OR (from+to), optional vessel filters (vvnId, vesselImo, vesselRecordId)
   * NOTE: algorithm is NOT sent in GET requests (backend rejects it)
   */
  getOperationPlans(params: OperationPlanQueryParams): Observable<OperationPlan[]> {
    let httpParams = new HttpParams();

    // Normalize and add date parameters
    if (params.from) {
      const normalizedFrom = this.normalizeDateToYYYYMMDD(params.from);
      httpParams = httpParams.set('from', normalizedFrom);
    }
    if (params.to) {
      const normalizedTo = this.normalizeDateToYYYYMMDD(params.to);
      httpParams = httpParams.set('to', normalizedTo);
    }

    // Add optional vessel filters (US 4.1.3)
    if (params.vvnId) {
      httpParams = httpParams.set('vvnId', params.vvnId);
    }
    if (params.vesselImo) {
      httpParams = httpParams.set('vesselImo', params.vesselImo);
    }
    if (params.vesselRecordId) {
      httpParams = httpParams.set('vesselRecordId', params.vesselRecordId);
    }

    // Legacy support: map vesselId to vvnId if provided
    if (params.vesselId && !params.vvnId) {
      httpParams = httpParams.set('vvnId', params.vesselId);
    }

    // DO NOT include algorithm in GET requests - backend validation rejects it
    // Algorithm filtering can be done client-side if needed

    console.log('📡 Fetching operation plans with params:', params);
    console.log('📡 Normalized HTTP params:', httpParams.toString());

    return this.http.get<any>(this.apiUrl, { params: httpParams }).pipe(
      tap(response => {
        console.log('📦 Raw GET response:', JSON.stringify(response, null, 2));
        console.log('📦 Response type:', typeof response);
        console.log('📦 Response.plans exists?', response?.plans !== undefined);
        console.log('📦 Response.plans length:', response?.plans?.length);
      }),
      // CRITICAL FIX: Backend returns { targetDay, plansCount, plans: [...] }
      // or { from, to, plansCount, plans: [...] }
      // We need to extract the 'plans' array using map()
      map((response: any) => {
        const plans = response?.plans ?? response ?? [];
        console.log('✅ Plans extracted:', plans.length, 'plans');
        return plans;
      }),
      catchError(error => {
        console.error('❌ Error fetching operation plans:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error response:', error.error);
        throw error;
      })
    );
  }

  /**
   * Get persisted operation plans by target day
   * Used after confirming plans to reload the list
   */
  getPlansByTargetDay(targetDay: string): Observable<OperationPlan[]> {
    const normalizedDate = this.normalizeDateToYYYYMMDD(targetDay);
    const httpParams = new HttpParams().set('targetDay', normalizedDate);

    console.log('📡 Fetching operation plans by targetDay:', targetDay, '(normalized:', normalizedDate, ')');
    console.log('📡 Endpoint:', `${this.apiUrl}?targetDay=${normalizedDate}`);

    return this.http.get<any>(this.apiUrl, { params: httpParams }).pipe(
      tap(response => {
        console.log('📦 Raw GET response:', JSON.stringify(response, null, 2));
        console.log('📦 Response type:', typeof response);
        console.log('📦 Response.plans exists?', response?.plans !== undefined);
        console.log('📦 Response.plans length:', response?.plans?.length);
      }),
      // CRITICAL FIX: Backend returns { targetDay, plansCount, plans: [...] }
      // We need to extract the 'plans' array using map()
      map((response: any) => {
        const plans = response?.plans ?? response ?? [];
        console.log('✅ Plans extracted from response:', plans.length, 'plans');
        if (plans.length > 0) {
          console.log('✅ First plan sample:', JSON.stringify(plans[0], null, 2));
        }
        return plans;
      }),
      catchError(error => {
        console.error('❌ Error fetching plans by targetDay:', error);
        console.error('❌ Error status:', error.status);
        console.error('❌ Error response:', error.error);
        throw error;
      })
    );
  }

  /**
   * Normalize date to YYYY-MM-DD format
   * Accepts ISO strings (2026-01-03T00:00:00.000Z) or already formatted dates (2026-01-03)
   */
  private normalizeDateToYYYYMMDD(dateInput: string): string {
    if (!dateInput) return '';

    // If already in YYYY-MM-DD format, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateInput)) {
      return dateInput;
    }

    // Parse ISO string and extract YYYY-MM-DD part
    const date = new Date(dateInput);
    if (isNaN(date.getTime())) {
      console.error('❌ Invalid date format:', dateInput);
      return dateInput; // Return original if invalid
    }

    // Extract YYYY-MM-DD from ISO string
    return date.toISOString().split('T')[0];
  }

  /**
   * Get resource allocation for a specific resource in a period
   * US 4.1.6: Resource Allocation Query
   */
  getResourceAllocation(params: ResourceAllocationQueryParams): Observable<ResourceAllocationResponse> {

    let httpParams = new HttpParams()
      .set('resourceId', params.resourceId)
      .set('resourceType', params.resourceType)
      .set('from', params.from)
      .set('to', params.to);

    const request$ = this.http.get<ResourceAllocationResponse>(`${this.apiUrl}/resourceAllocation`, { params: httpParams });

    return request$.pipe(
      tap(response => {
      }),
      catchError(error => {
        throw error;
      })
    );
  }
}

