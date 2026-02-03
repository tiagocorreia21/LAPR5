import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface ComplementaryTaskCategory {
  identifier: string;
  name: string;
  description: string;
  duration: number;
}

export interface CreateComplementaryTaskCategoryRequest {
  identifier: string;
  name: string;
  description: string;
  duration: number;
}

export interface UpdateComplementaryTaskCategoryRequest {
  name?: string;
  description?: string;
  duration?: number;
}

@Injectable({
  providedIn: 'root'
})
export class ComplementaryTaskCategoryService {
  private apiUrl = `${environment.apiUrl}/complementaryTaskCategories`;

  constructor(private http: HttpClient) {
    console.log('🔧 ComplementaryTaskCategoryService initialized with URL:', this.apiUrl);
  }

  getAllCategories(): Observable<ComplementaryTaskCategory[]> {
    console.log('📡 Fetching all complementary task categories from:', this.apiUrl);
    return this.http.get<ComplementaryTaskCategory[]>(this.apiUrl);
  }

  getCategoryByIdentifier(identifier: string): Observable<ComplementaryTaskCategory> {
    return this.http.get<ComplementaryTaskCategory>(`${this.apiUrl}/${identifier}`);
  }

  createCategory(category: CreateComplementaryTaskCategoryRequest): Observable<ComplementaryTaskCategory> {
    return this.http.post<ComplementaryTaskCategory>(this.apiUrl, category);
  }

  updateCategory(identifier: string, updates: UpdateComplementaryTaskCategoryRequest): Observable<ComplementaryTaskCategory> {
    return this.http.patch<ComplementaryTaskCategory>(`${this.apiUrl}/${identifier}`, updates);
  }

  deleteCategory(identifier: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${identifier}`);
  }
}
