import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface SystemUser {
  id: number;
  name: string;
  email: string;
  role: string;
  status: 'PENDING' | 'READY_TO_INVITE' | 'INVITED' | 'ACTIVE' | 'BLOCKED';
  externalId?: string;
}

export interface CreateUserRequest {
  name: string;
  email: string;
}

export interface AssignRoleRequest {
  role: string;
}

@Injectable({
  providedIn: 'root'
})
export class SystemUserService {
  private apiUrl = '/api/system-users';

  constructor(private http: HttpClient) {}

  /**
   * Create a new pending system user (Admin only)
   */
  createUser(request: CreateUserRequest): Observable<SystemUser> {
    return this.http.post<SystemUser>(this.apiUrl, request);
  }

  /**
   * Assign role to a system user (Admin only)
   */
  assignRole(userId: number, request: AssignRoleRequest): Observable<SystemUser> {
    return this.http.put<SystemUser>(`${this.apiUrl}/${userId}/role`, request);
  }

  /**
   * Send invitation to a system user (Admin only)
   */
  sendInvitation(userId: number): Observable<SystemUser> {
    return this.http.post<SystemUser>(`${this.apiUrl}/${userId}/invite`, {});
  }

  /**
   * Get all system users (Admin only)
   */
  getAllUsers(): Observable<SystemUser[]> {
    return this.http.get<SystemUser[]>(this.apiUrl);
  }

  /**
   * Get a specific system user by ID (Admin only)
   */
  getUserById(userId: number): Observable<SystemUser> {
    return this.http.get<SystemUser>(`${this.apiUrl}/${userId}`);
  }
}

