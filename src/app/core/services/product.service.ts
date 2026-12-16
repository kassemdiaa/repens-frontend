import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Product, ProductsResponse } from '../models/api.models';

export interface ProductQueryParams {
  category?: string;
  search?: string;
  minPrice?: number | string;
  maxPrice?: number | string;
  isFeatured?: boolean;
  inStock?: boolean;
  activeOnly?: boolean;
  sort?: string;
  page?: number;
  limit?: number;
}

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/products`;

  getAllProducts(query: ProductQueryParams = {}): Observable<ProductsResponse> {
    let params = new HttpParams();
    if (query.category) params = params.set('category', query.category);
    if (query.search) params = params.set('search', query.search);
    if (query.minPrice !== undefined && query.minPrice !== '') params = params.set('minPrice', String(query.minPrice));
    if (query.maxPrice !== undefined && query.maxPrice !== '') params = params.set('maxPrice', String(query.maxPrice));
    if (query.isFeatured !== undefined) params = params.set('isFeatured', String(query.isFeatured));
    if (query.inStock !== undefined) params = params.set('inStock', String(query.inStock));
    if (query.activeOnly !== undefined) params = params.set('activeOnly', String(query.activeOnly));
    if (query.sort) params = params.set('sort', query.sort);
    if (query.page) params = params.set('page', String(query.page));
    if (query.limit) params = params.set('limit', String(query.limit));

    return this.http.get<ProductsResponse>(this.baseUrl, { params });
  }

  getProductById(id: string): Observable<{ success: boolean; product: Product }> {
    return this.http.get<{ success: boolean; product: Product }>(`${this.baseUrl}/${id}`);
  }

  addProduct(formData: FormData): Observable<{ success: boolean; message: string; product: Product }> {
    return this.http.post<{ success: boolean; message: string; product: Product }>(this.baseUrl, formData);
  }

  updateProduct(id: string, formData: FormData): Observable<{ success: boolean; message: string; product: Product }> {
    return this.http.patch<{ success: boolean; message: string; product: Product }>(`${this.baseUrl}/${id}`, formData);
  }

  deleteProduct(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
