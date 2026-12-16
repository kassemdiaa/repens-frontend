import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Category } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/categories`;

  getAllCategories(activeOnly = false): Observable<{ success: boolean; count: number; categories: Category[] }> {
    let params = new HttpParams();
    if (activeOnly) {
      params = params.set('activeOnly', 'true');
    }
    return this.http.get<{ success: boolean; count: number; categories: Category[] }>(this.baseUrl, { params });
  }

  getCategoryById(id: string): Observable<{ success: boolean; category: Category }> {
    return this.http.get<{ success: boolean; category: Category }>(`${this.baseUrl}/${id}`);
  }

  addCategory(formData: FormData): Observable<{ success: boolean; message: string; category: Category }> {
    return this.http.post<{ success: boolean; message: string; category: Category }>(this.baseUrl, formData);
  }

  updateCategory(id: string, formData: FormData): Observable<{ success: boolean; message: string; category: Category }> {
    return this.http.patch<{ success: boolean; message: string; category: Category }>(`${this.baseUrl}/${id}`, formData);
  }

  deleteCategory(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
