import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Qualification {
  id?: string;  // GUID ID returned from backend
  code?: string;
  designation: string;
  description: string;
}

/**
 * Qualification Management Service
 *
 * Modular service for qualification CRUD operations.
 * All methods are reusable and can be called from any component.
 */
@Injectable({
  providedIn: 'root'
})
export class QualificationManagementService {
  private apiUrl = '/api/qualification'; // Configure your API URL
  private qualificationsSubject = new BehaviorSubject<Qualification[]>([]);
  public qualifications$ = this.qualificationsSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all qualifications
   *
   * @returns Observable of qualifications array
   *
   * @example
   * qualificationService.getAllQualifications().subscribe(qualifications => {
   *   console.log('Qualifications:', qualifications);
   * });
   */
  getAllQualifications(): Observable<Qualification[]> {
    return this.http.get<Qualification[]>(this.apiUrl).pipe(
      tap(qualifications => this.qualificationsSubject.next(qualifications))
    );
  }

  /**
   * Get qualification by ID
   *
   * @param id - Qualification ID
   * @returns Observable of qualification
   *
   * @example
   * qualificationService.getQualificationById('123').subscribe(qualification => {
   *   console.log('Qualification:', qualification);
   * });
   */
  getQualificationById(id: string): Observable<Qualification> {
    return this.http.get<Qualification>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get qualification by code (exact match)
   *
   * @param code - Qualification code
   * @returns Observable of qualification
   *
   * @example
   * qualificationService.getQualificationByCode('CRANE-OP').subscribe(qualification => {
   *   console.log('Qualification:', qualification);
   * });
   */
  getQualificationByCode(code: string): Observable<Qualification> {
    return this.http.get<Qualification>(`${this.apiUrl}/${code}`);
  }

  /**
   * Create new qualification
   *
   * @param qualification - Qualification data
   * @returns Observable of created qualification
   *
   * @example
   * const newQualification = {
   *   name: 'Safety Training',
   *   description: 'Basic safety training',
   *   category: 'Safety',
   *   required: true,
   *   active: true
   * };
   * qualificationService.createQualification(newQualification).subscribe(qualification => {
   *   console.log('Created qualification:', qualification);
   * });
   */
  createQualification(qualification: Omit<Qualification, 'id' | 'createdAt' | 'updatedAt'>): Observable<Qualification> {
    return this.http.post<Qualification>(this.apiUrl, qualification).pipe(
      tap(() => this.refreshQualifications())
    );
  }

  /**
   * Update existing qualification
   *
   * @param id - Qualification ID
   * @param qualification - Updated qualification data
   * @returns Observable of updated qualification
   *
   * @example
   * qualificationService.updateQualification('123', { description: 'Advanced safety training' })
   *   .subscribe(qualification => {
   *     console.log('Updated qualification:', qualification);
   *   });
   */
  updateQualification(code: string, qualification: Partial<Qualification>): Observable<Qualification> {
    return this.http.put<Qualification>(`${this.apiUrl}/${code}`, qualification).pipe(
      tap(() => this.refreshQualifications())
    );
  }

  /**
   * Delete qualification - NOT IMPLEMENTED IN BACKEND
   * Use deactivation or other soft delete approach instead
   *
   * @param code - Qualification code
   * @returns Observable of void
   */
  deleteQualification(code: string): Observable<void> {
    // Backend does not support hard delete for qualifications
    // This would need to be implemented as a soft delete or deactivation
    throw new Error('Delete operation not supported for qualifications. Use update to change status instead.');
  }

  /**
   * Get qualifications by category
   *
   * @param category - Category name
   * @returns Observable of qualifications array
   *
   * @example
   * qualificationService.getQualificationsByCategory('Safety').subscribe(qualifications => {
   *   console.log('Safety qualifications:', qualifications);
   * });
   */
  getQualificationsByCategory(category: string): Observable<Qualification[]> {
    return this.http.get<Qualification[]>(`${this.apiUrl}/category/${category}`);
  }

  /**
   * Get required qualifications
   *
   * @returns Observable of required qualifications array
   *
   * @example
   * qualificationService.getRequiredQualifications().subscribe(qualifications => {
   *   console.log('Required qualifications:', qualifications);
   * });
   */
  getRequiredQualifications(): Observable<Qualification[]> {
    return this.http.get<Qualification[]>(`${this.apiUrl}/required`);
  }

  /**
   * Search qualifications by code or name
   *
   * @param params - Search parameters
   * @returns Observable of qualifications array
   *
   * @example
   * qualificationService.searchQualifications({ code: 'CRANE', name: 'Operator' }).subscribe(qualifications => {
   *   console.log('Filtered qualifications:', qualifications);
   * });
   */
  searchQualifications(params: {
    code?: string,
    name?: string
  }): Observable<Qualification[]> {
    let queryParams = '?';
    if (params.code) queryParams += `code=${params.code}&`;
    if (params.name) queryParams += `name=${params.name}&`;

    return this.http.get<Qualification[]>(`${this.apiUrl}/search${queryParams}`).pipe(
      tap(qualifications => this.qualificationsSubject.next(qualifications))
    );
  }

  /**
   * Refresh qualifications list
   *
   * @private
   */
  private refreshQualifications(): void {
    this.getAllQualifications().subscribe();
  }

  /**
   * Get current qualifications from subject
   *
   * @returns Current qualifications array
   */
  getCurrentQualifications(): Qualification[] {
    return this.qualificationsSubject.value;
  }
}
