import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, User, UserAddress } from '../models/api.models';

export interface CreateVerifiedUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  address?: UserAddress;
  role?: 'user' | 'admin';
}

export interface AdminUsersResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  count: number;
  users: User[];
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/admin`;

  getAllUsers(query: {
    page?: number;
    limit?: number;
    search?: string;
    role?: string;
  } = {}): Observable<AdminUsersResponse> {
    let params = new HttpParams();
    if (query.page) params = params.set('page', String(query.page));
    if (query.limit) params = params.set('limit', String(query.limit));
    if (query.search) params = params.set('search', query.search);
    if (query.role) params = params.set('role', query.role);
    return this.http.get<AdminUsersResponse>(`${this.baseUrl}/users`, { params });
  }

  addVerifiedUser(
    payload: CreateVerifiedUserPayload
  ): Observable<{ success: boolean; message: string; user: User }> {
    return this.http.post<{ success: boolean; message: string; user: User }>(
      `${this.baseUrl}/users`,
      payload
    );
  }

  upgradeUser(userId: string): Observable<{ success: boolean; message: string; user: User }> {
    return this.http.patch<{ success: boolean; message: string; user: User }>(
      `${this.baseUrl}/users/${userId}/upgrade`,
      {}
    );
  }

  downgradeUser(userId: string): Observable<{ success: boolean; message: string; user: User }> {
    return this.http.patch<{ success: boolean; message: string; user: User }>(
      `${this.baseUrl}/users/${userId}/downgrade`,
      {}
    );
  }

  getBestsellers(limit = 10): Observable<{ success: boolean; count: number; products: Product[] }> {
    const params = new HttpParams().set('limit', String(limit));
    return this.http.get<{ success: boolean; count: number; products: Product[] }>(
      `${this.baseUrl}/bestsellers`,
      { params }
    );
  }
}
