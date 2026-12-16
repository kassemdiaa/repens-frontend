import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Order, OrderStatus, OrdersResponse, PaymentStatus, ShippingAddress } from '../models/api.models';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/orders`;

  placeOrder(payload: {
    shippingAddress: ShippingAddress;
    paymentMethod: 'COD';
    shippingFee?: number;
  }): Observable<{ success: boolean; message: string; order: Order }> {
    return this.http.post<{ success: boolean; message: string; order: Order }>(this.baseUrl, payload);
  }

  getMyOrders(): Observable<OrdersResponse> {
    return this.http.get<OrdersResponse>(`${this.baseUrl}/my-orders`);
  }

  getAllOrders(query: { orderStatus?: string; page?: number; limit?: number } = {}): Observable<OrdersResponse> {
    let params = new HttpParams();
    if (query.orderStatus) params = params.set('orderStatus', query.orderStatus);
    if (query.page) params = params.set('page', String(query.page));
    if (query.limit) params = params.set('limit', String(query.limit));
    return this.http.get<OrdersResponse>(this.baseUrl, { params });
  }

  getOrdersOfUser(userId: string): Observable<OrdersResponse> {
    return this.http.get<OrdersResponse>(`${this.baseUrl}/user/${userId}`);
  }

  getOrderById(id: string): Observable<{ success: boolean; order: Order }> {
    return this.http.get<{ success: boolean; order: Order }>(`${this.baseUrl}/${id}`);
  }

  updateOrder(
    id: string,
    payload: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ): Observable<{ success: boolean; message: string; order: Order }> {
    return this.http.patch<{ success: boolean; message: string; order: Order }>(`${this.baseUrl}/${id}`, payload);
  }

  deleteOrder(id: string): Observable<{ success: boolean; message: string }> {
    return this.http.delete<{ success: boolean; message: string }>(`${this.baseUrl}/${id}`);
  }
}
