import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Staff {
  mecanographicNumber?: string;
  name: string;
  email: string;
  phone: string;
  shortName: string;
  status: string;
  qualifications?: string[];
}

/**
 * Staff Management Service
 *
 * Modular service for staff CRUD operations.
 * All methods are reusable and can be called from any component.
 */
@Injectable({
  providedIn: 'root'
})
export class StaffManagementService {
  private apiUrl = '/api/staff'; // Configure your API URL
  private staffSubject = new BehaviorSubject<Staff[]>([]);
  public staff$ = this.staffSubject.asObservable();

  constructor(private http: HttpClient) {}

  /**
   * Get all staff members
   *
   * @returns Observable of staff array
   *
   * @example
   * staffService.getAllStaff().subscribe(staff => {
   *   console.log('Staff:', staff);
   * });
   */
  getAllStaff(): Observable<Staff[]> {
    return this.http.get<Staff[]>(this.apiUrl).pipe(
      tap(staff => this.staffSubject.next(staff))
    );
  }

  /**
   * Get staff by ID
   *
   * @param id - Staff ID
   * @returns Observable of staff member
   *
   * @example
   * staffService.getStaffById('123').subscribe(staff => {
   *   console.log('Staff:', staff);
   * });
   */
  getStaffById(id: string): Observable<Staff> {
    return this.http.get<Staff>(`${this.apiUrl}/${id}`);
  }

  /**
   * Get staff by mecanographic number (exact match)
   *
   * @param mecanographicNumber - Staff mecanographic number
   * @returns Observable of staff member
   *
   * @example
   * staffService.getStaffByMecanographicNumber('EMP001').subscribe(staff => {
   *   console.log('Staff:', staff);
   * });
   */
  getStaffByMecanographicNumber(mecanographicNumber: string): Observable<Staff> {
    return this.http.get<Staff>(`${this.apiUrl}/${mecanographicNumber}`);
  }

  /**
   * Create new staff member
   *
   * @param staff - Staff data
   * @returns Observable of created staff member
   *
   * @example
   * const newStaff = {
   *   name: 'John Doe',
   *   email: 'john@example.com',
   *   position: 'Manager',
   *   department: 'Operations',
   *   active: true
   * };
   * staffService.createStaff(newStaff).subscribe(staff => {
   *   console.log('Created staff:', staff);
   * });
   */
  createStaff(staff: Omit<Staff, 'id' | 'createdAt' | 'updatedAt'>): Observable<Staff> {
    return this.http.post<Staff>(this.apiUrl, staff).pipe(
      tap((response) => {
        // Add new staff to the list
        const currentStaff = this.staffSubject.value;
        this.staffSubject.next([...currentStaff, response]);
      })
    );
  }

  /**
   * Update existing staff member
   *
   * @param id - Staff ID
   * @param staff - Updated staff data
   * @returns Observable of updated staff member
   *
   * @example
   * staffService.updateStaff('123', { position: 'Senior Manager' })
   *   .subscribe(staff => {
   *     console.log('Updated staff:', staff);
   *   });
   */
  updateStaff(mecanographicNumber: string, staff: Partial<Staff>): Observable<Staff> {
    console.log('📤 updateStaff() in service - mecanographicNumber:', mecanographicNumber);
    console.log('📤 updateStaff() in service - staff data:', staff);

    return this.http.put<Staff>(`${this.apiUrl}/${mecanographicNumber}`, staff).pipe(
      tap((response) => {
        console.log('📥 updateStaff() response from backend:', response);
        // Update in local list
        const currentStaff = this.staffSubject.value;
        const index = currentStaff.findIndex(s => s.mecanographicNumber === mecanographicNumber);
        if (index !== -1) {
          currentStaff[index] = response;
          this.staffSubject.next([...currentStaff]);
        }
      })
    );
  }

  /**
   * Delete staff member
   *
   * @param id - Staff ID
   * @returns Observable of void
   *
   * @example
   * staffService.deleteStaff('123').subscribe(() => {
   *   console.log('Staff deleted');
   * });
   */
  deleteStaff(mecanographicNumber: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${mecanographicNumber}`).pipe(
      tap(() => {
        // Remove from local list
        const currentStaff = this.staffSubject.value.filter(s => s.mecanographicNumber !== mecanographicNumber);
        this.staffSubject.next(currentStaff);
      })
    );
  }

  /**
   * Get staff by department
   *
   * @param department - Department name
   * @returns Observable of staff array
   *
   * @example
   * staffService.getStaffByDepartment('Operations').subscribe(staff => {
   *   console.log('Operations staff:', staff);
   * });
   */
  getStaffByDepartment(department: string): Observable<Staff[]> {
    return this.http.get<Staff[]>(`${this.apiUrl}/department/${department}`);
  }

  /**
   * Get staff by position
   *
   * @param position - Position name
   * @returns Observable of staff array
   *
   * @example
   * staffService.getStaffByPosition('Manager').subscribe(staff => {
   *   console.log('Managers:', staff);
   * });
   */
  getStaffByPosition(position: string): Observable<Staff[]> {
    return this.http.get<Staff[]>(`${this.apiUrl}/position/${position}`);
  }

  /**
   * Search staff members by multiple criteria
   *
   * @param params - Search parameters
   * @returns Observable of staff array
   *
   * @example
   * staffService.searchStaff({ name: 'Silva', status: 'AVAILABLE' }).subscribe(staff => {
   *   console.log('Filtered staff:', staff);
   * });
   */
  searchStaff(params: {
    id?: string,
    name?: string,
    status?: string,
    qualification?: string
  }): Observable<Staff[]> {
    let queryParams = '?';
    if (params.id) queryParams += `id=${params.id}&`;
    if (params.name) queryParams += `name=${params.name}&`;
    if (params.status) queryParams += `status=${params.status}&`;
    if (params.qualification) queryParams += `qualification=${params.qualification}&`;

    return this.http.get<Staff[]>(`${this.apiUrl}/search${queryParams}`).pipe(
      tap(staff => this.staffSubject.next(staff))
    );
  }

  /**
   * Toggle staff status
   *
   * @param mecanographicNumber - Staff mecanographic number
   * @param status - New status
   * @returns Observable of updated staff member
   *
   * @example
   * staffService.toggleStaffStatus('STF001', 'UNAVAILABLE').subscribe(staff => {
   *   console.log('Staff deactivated:', staff);
   * });
   */
  toggleStaffStatus(mecanographicNumber: string, status: string): Observable<Staff> {
    return this.updateStaff(mecanographicNumber, { status });
  }


  /**
   * Remove a qualification from a staff member
   *
   * @param mecanographicNumber - Staff member's mecanographic number
   * @param qualificationCode - Qualification code to remove (e.g., "FORKLIFT", "CRANE")
   * @returns Observable of response message
   *
   * @example
   * staffService.removeQualification('EMP001', 'FORKLIFT').subscribe(() => {
   *   console.log('Qualification removed');
   * });
   */
  removeQualification(mecanographicNumber: string, qualificationCode: string): Observable<any> {
    return this.http.delete<any>(`${this.apiUrl}/${mecanographicNumber}/qualifications/${qualificationCode}`);
  }

  /**
   * Get current staff from subject
   *
   * @returns Current staff array
   */
  getCurrentStaff(): Staff[] {
    return this.staffSubject.value;
  }
}
