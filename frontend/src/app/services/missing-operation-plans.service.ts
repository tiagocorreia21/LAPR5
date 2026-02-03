import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

/**
 * DTO representing a VVN without an operation plan
 * Used for displaying VVNs that need operation plans
 */
export interface VVNWithoutPlan {
  vvnId: string;          // Unique identifier for the VVN
  vesselName: string;     // Name of the vessel
  date: string;           // ISO date string (YYYY-MM-DD)
  arrivalTime: string;    // ISO datetime string for estimated arrival
  departureTime: string;  // ISO datetime string for estimated departure
}

/**
 * Response from the missing plans endpoint
 * Contains all VVNs that don't have operation plans
 */
export interface MissingPlansResponse {
  totalCount: number;          // Total number of VVNs without plans
  vvns: VVNWithoutPlan[];      // Array of VVNs without plans
}

/**
 * Request for regenerating plans for a specific day
 * WARNING: Regeneration will overwrite existing plans for that day
 */
export interface RegeneratePlansRequest {
  targetDay: string;                                      // YYYY-MM-DD format
  algorithm: 'OPTIMAL' | 'HEURISTIC' | 'GENETIC' | 'AUTO'; // Algorithm to use
}

/**
 * Metadata about a plan regeneration operation
 * Records information about when and how plans were created
 */
export interface PlanRegenerationMetadata {
  createdAt: string;       // ISO datetime when plan was generated
  createdBy: string;       // User who triggered regeneration
  algorithmUsed: string;   // Algorithm that was used
  wasOverwritten: boolean; // Whether this plan replaced an existing one
}

/**
 * Response from the regenerate endpoint
 * Contains results of the regeneration operation
 */
export interface RegeneratePlansResponse {
  success: boolean;              // Whether operation succeeded
  message: string;               // Human-readable message
  targetDay: string;             // The day that was processed (YYYY-MM-DD)
  algorithmUsed: string;         // Algorithm that was used
  plansCreated: number;          // Number of new plans created
  plansOverwritten: number;      // Number of existing plans replaced
  plans: any[];                  // Array of generated operation plans
  metadata?: PlanRegenerationMetadata[]; // Optional metadata for each plan
}

/**
 * Service for managing VVNs without operation plans
 * Implements US 4.1.5 - Identify VVNs without Operation Plans
 *
 * Features:
 * - Fetch VVNs that don't have operation plans
 * - Regenerate plans for specific days using selected algorithm
 * - Get available scheduling algorithms
 * - All operations record metadata (creation date, author, algorithm)
 *
 * API Endpoints:
 * - GET /api/operationPlans/missing - Get VVNs without plans
 * - POST /api/operationPlans/regenerate - Regenerate plans for a day
 * - GET /api/operationPlans/algorithms - Get available algorithms
 */
@Injectable({
  providedIn: 'root'
})
export class MissingOperationPlansService {
  private apiUrl = `${environment.apiUrl}/operationPlans`;

  constructor(private http: HttpClient) {}

  /**
   * Get all VVNs that do not have an operation plan
   * Returns a list grouped by date for easier management
   *
   * @returns Observable with missing plans data including total count and VVN list
   * @example
   * this.service.getVvnsWithoutPlans().subscribe(response => {
   *   console.log(`Found ${response.totalCount} VVNs without plans`);
   * });
   */
  getVvnsWithoutPlans(): Observable<MissingPlansResponse> {
    return this.http.get<MissingPlansResponse>(`${this.apiUrl}/missing`);
  }

  /**
   * Regenerate operation plans for all VVNs on a specific day
   *
   * IMPORTANT WARNINGS:
   * - This will OVERWRITE any existing plans for that day
   * - The operation cannot be undone
   * - Always confirm with the operator before executing
   * - Metadata (creation date, author, algorithm) is recorded for each plan
   *
   * @param request - Contains targetDay (YYYY-MM-DD) and algorithm to use
   * @returns Observable with regeneration result including success status and statistics
   * @example
   * const request = { targetDay: '2026-01-15', algorithm: 'AUTO' };
   * this.service.regeneratePlansForDay(request).subscribe(response => {
   *   console.log(`Generated ${response.plansGenerated} plans`);
   *   console.log(`Overwritten ${response.plansOverwritten} existing plans`);
   * });
   */
  regeneratePlansForDay(request: RegeneratePlansRequest): Observable<RegeneratePlansResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<RegeneratePlansResponse>(
      `${this.apiUrl}/regenerate`,
      request,
      { headers }
    );
  }

  /**
   * Get list of available scheduling algorithms
   * Falls back to default algorithms if endpoint is unavailable
   *
   * Typical algorithms:
   * - OPTIMAL: Best quality, slowest execution
   * - HEURISTIC: Balanced quality and speed
   * - GENETIC: Evolutionary approach, good for complex scenarios
   * - AUTO: System automatically selects best algorithm
   *
   * @returns Observable with array of algorithm names
   */
  getAvailableAlgorithms(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/algorithms`);
  }
}
