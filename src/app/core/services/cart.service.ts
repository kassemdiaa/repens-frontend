import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Cart } from '../models/api.models';

export interface CartResponse {
  success: boolean;
  message?: string;
  cart: Cart;
}

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/cart`;

  private readonly _cart = signal<Cart>({ items: [], totalItems: 0, totalPrice: 0 });
  private readonly _drawerOpen = signal<boolean>(false);

  readonly cart = this._cart.asReadonly();
  readonly drawerOpen = this._drawerOpen.asReadonly();
  readonly totalItems = computed(() => this._cart().totalItems);
  readonly totalPrice = computed(() => this._cart().totalPrice);

  openDrawer(): void {
    this._drawerOpen.set(true);
  }

  closeDrawer(): void {
    this._drawerOpen.set(false);
  }

  toggleDrawer(): void {
    this._drawerOpen.update((v) => !v);
  }

  resetLocalCart(): void {
    this._cart.set({ items: [], totalItems: 0, totalPrice: 0 });
  }

  loadCart(): Observable<CartResponse> {
    return this.http.get<CartResponse>(this.baseUrl).pipe(
      tap((res) => {
        if (res.cart) this._cart.set(res.cart);
      })
    );
  }

  getCartByUserId(userId: string): Observable<CartResponse> {
    return this.http.get<CartResponse>(`${this.baseUrl}/user/${userId}`);
  }

  addToCart(payload: {
    productId: string;
    quantity?: number;
    size?: string;
    color?: string;
  }): Observable<CartResponse> {
    return this.http.post<CartResponse>(`${this.baseUrl}/add`, payload).pipe(
      tap((res) => {
        if (res.cart) this._cart.set(res.cart);
      })
    );
  }

  updateQuantity(payload: {
    itemId?: string;
    productId?: string;
    quantity: number;
    size?: string | null;
    color?: string | null;
  }): Observable<CartResponse> {
    return this.http.patch<CartResponse>(`${this.baseUrl}/quantity`, payload).pipe(
      tap((res) => {
        if (res.cart) this._cart.set(res.cart);
      })
    );
  }

  removeItem(payload: {
    itemId?: string;
    productId?: string;
    size?: string | null;
    color?: string | null;
  }): Observable<CartResponse> {
    return this.http
      .delete<CartResponse>(`${this.baseUrl}/remove`, { body: payload })
      .pipe(
        tap((res) => {
          if (res.cart) this._cart.set(res.cart);
        })
      );
  }

  clearCart(): Observable<CartResponse> {
    return this.http.delete<CartResponse>(`${this.baseUrl}/clear`).pipe(
      tap((res) => {
        if (res.cart) this._cart.set(res.cart);
      })
    );
  }
}
