import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export enum ComplementaryTaskStatus {
  ONGOING = 'ONGOING',
  COMPLETED = 'COMPLETED'
}

export enum ComplementaryTaskMode {
  PARALLEL = 'PARALLEL',
  BLOCKING = 'BLOCKING'
}

export interface ComplementaryTask {
  identifier: string;
  responsibleTeam: string;
  categoryId: string;
  mode: ComplementaryTaskMode;
  status: ComplementaryTaskStatus;
  vesselVisitId: string;
  startTime: string; // ISO 8601 datetime
  endTime: string; // ISO 8601 datetime
}

export interface CreateComplementaryTaskRequest {
  identifier: string;
  responsibleTeam: string;
  categoryId: string;
  mode: ComplementaryTaskMode;
  status: ComplementaryTaskStatus;
  vesselVisitId: string;
  startTime: string; // ISO 8601 datetime
  endTime: string; // ISO 8601 datetime
}

export interface UpdateComplementaryTaskRequest {
  responsibleTeam?: string;
  categoryId?: string;
  mode?: ComplementaryTaskMode;
  status?: ComplementaryTaskStatus;
  vesselVisitId?: string;
  startTime?: string; // ISO 8601 datetime
  endTime?: string; // ISO 8601 datetime
}

@Injectable({
  providedIn: 'root'
})
export class ComplementaryTaskService {
  private apiUrl = `${environment.apiUrl}/complementaryTasks`;

  constructor(private http: HttpClient) {
    console.log('🔧 ComplementaryTaskService initialized with URL:', this.apiUrl);
  }

  getAllComplementaryTasks(): Observable<ComplementaryTask[]> {
    console.log('📡 Fetching all complementary tasks from:', this.apiUrl);
    return this.http.get<ComplementaryTask[]>(this.apiUrl);
  }

  getComplementaryTaskByIdentifier(identifier: string): Observable<ComplementaryTask> {
    return this.http.get<ComplementaryTask>(`${this.apiUrl}/${identifier}`);
  }

  createComplementaryTask(task: CreateComplementaryTaskRequest): Observable<ComplementaryTask> {
    return this.http.post<ComplementaryTask>(this.apiUrl, task);
  }

  updateComplementaryTask(identifier: string, updates: UpdateComplementaryTaskRequest): Observable<ComplementaryTask> {
    return this.http.patch<ComplementaryTask>(`${this.apiUrl}/${identifier}`, updates);
  }

  deleteComplementaryTask(identifier: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${identifier}`);
  }
}
