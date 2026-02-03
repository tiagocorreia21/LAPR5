import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface ActivationResponse {
  message: string;
  user: {
    id: number;
    name: string;
    email: string;
    role: string;
    status: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthActivationService {
  private apiUrl = '/api/auth';

  constructor(private http: HttpClient) {}

  /**
   * Activate user account after invitation
   */
  activateAccount(): Observable<ActivationResponse> {
    return this.http.post<ActivationResponse>(`${this.apiUrl}/activate`, {});
  }

  /**
   * Get current authenticated user info
   */
  getCurrentUser(): Observable<any> {
    return this.http.get(`${this.apiUrl}/me`);
  }
}

