import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container bag-page">
      <div class="bag-head">
        <h1>Your Bag</h1>
        @if (authService.isAuthenticated() && cartService.cart().items.length > 0) {
          <button type="button" class="clear-bag-btn" (click)="clearBag()">Clear Bag</button>
        }
      </div>

      @if (!authService.isAuthenticated()) {
        <div class="bag-empty-card">
          <h3>Sign in to view your shopping bag</h3>
          <p>Your bag is synced with your Repens Store account.</p>
          <a routerLink="/auth/login" [queryParams]="{ returnUrl: '/cart' }" class="btn-pill btn-forest">
            Sign In
          </a>
        </div>
      } @else if (cartService.cart().items.length === 0) {
        <div class="bag-empty-card">
          <h3>Your bag is empty</h3>
          <p>Looks like you haven't added any pieces yet.</p>
          <a routerLink="/shop" class="btn-pill btn-forest">Explore Collection</a>
        </div>
      } @else {
        <div class="bag-grid">
          <!-- Left Table Card -->
          <div class="bag-table-card">
            <div class="table-header">
              <span>Product</span>
              <span>Price</span>
              <span>Quantity</span>
              <span>Total</span>
              <span>Action</span>
            </div>

            @for (item of cartService.cart().items; track item.itemId) {
              <div class="bag-row">
                <div class="prod-cell">
                  <div class="bag-thumb">
                    @if (item.product.image) {
                      <img [src]="item.product.image" [alt]="item.product.name" />
                    } @else {
                      <div class="thumb-placeholder">R</div>
                    }
                  </div>
                  <div>
                    <a [routerLink]="['/product', item.product.id]" class="bag-prod-title">
                      {{ item.product.name }}
                    </a>
                    @if (item.size) {
                      <div class="bag-variant">Size: {{ item.size }}</div>
                    }
                    @if (item.color) {
                      <div class="bag-variant">Color: {{ item.color }}</div>
                    }
                  </div>
                </div>

                <div class="price-cell">LE {{ item.product.effectivePrice | number:'1.2-2' }}</div>

                <div class="qty-cell">
                  <div class="bag-qty">
                    <button type="button" (click)="updateQty(item.itemId, item.quantity - 1)">−</button>
                    <span>{{ item.quantity }}</span>
                    <button
                      type="button"
                      (click)="updateQty(item.itemId, item.quantity + 1)"
                      [disabled]="item.quantity >= item.product.stock"
                    >+</button>
                  </div>
                </div>

                <div class="total-cell">LE {{ item.lineTotal | number:'1.2-2' }}</div>

                <div class="action-cell">
                  <button
                    type="button"
                    class="trash-btn"
                    title="Remove item"
                    aria-label="Remove item"
                    (click)="remove(item.itemId)"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                      <polyline points="3 6 5 6 21 6" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                    </svg>
                  </button>
                </div>
              </div>
            }
          </div>

          <!-- Right Order Summary Card -->
          <aside class="summary-card">
            <h3>Order summary</h3>
            <div class="sum-row">
              <span>Subtotal ({{ cartService.totalItems() }} items)</span>
              <span>LE {{ cartService.totalPrice() | number:'1.2-2' }}</span>
            </div>
            <div class="sum-row grand">
              <span>Grand total</span>
              <span>LE {{ cartService.totalPrice() | number:'1.2-2' }}</span>
            </div>
            <p class="sum-note">
              Cash on Delivery (COD) is the supported payment method. Shipping details confirmed at checkout.
            </p>

            <button type="button" class="btn-pill btn-forest checkout-btn" (click)="checkout()">
              CHECK OUT : LE {{ cartService.totalPrice() | number:'1.2-2' }}
            </button>

            <div class="accept-box">
              <span>We accept</span>
              <span class="cod-pill">Cash on Delivery (COD)</span>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .bag-page {
      padding-top: 36px;
      padding-bottom: 64px;
    }

    .bag-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24px;
    }

    .bag-head h1 {
      font-size: 2.2rem;
      color: var(--forest);
    }

    .clear-bag-btn {
      border: 1px solid #d1d5db;
      background: var(--white);
      color: var(--badge-sale);
      border-radius: 100px;
      padding: 8px 16px;
      font-size: 0.82rem;
      font-weight: 600;
    }

    .bag-empty-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 56px 24px;
      text-align: center;
    }

    .bag-empty-card h3 {
      color: var(--forest);
      margin-bottom: 8px;
    }

    .bag-empty-card p {
      color: var(--text-muted);
      margin-bottom: 22px;
    }

    .bag-grid {
      display: grid;
      grid-template-columns: 1.65fr 1fr;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 960px) {
      .bag-grid {
        grid-template-columns: 1fr;
      }
    }

    .bag-table-card,
    .summary-card {
      background-color: var(--surface-bar);
      border-radius: 12px;
      padding: 24px;
    }

    .table-header,
    .bag-row {
      display: grid;
      grid-template-columns: 2.4fr 1fr 1fr 1fr 60px;
      gap: 14px;
      align-items: center;
    }

    .table-header {
      font-family: var(--font-heading);
      font-weight: 700;
      color: var(--forest);
      font-size: 0.9rem;
      padding-bottom: 14px;
      border-bottom: 1px solid #d5d7d5;
    }

    .bag-row {
      padding: 18px 0;
      border-bottom: 1px solid #dcdedc;
    }

    .bag-row:last-child {
      border-bottom: none;
    }

    @media (max-width: 680px) {
      .table-header {
        display: none;
      }
      .bag-row {
        grid-template-columns: 1fr auto;
      }
    }

    .prod-cell {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .bag-thumb {
      width: 78px;
      height: 92px;
      border-radius: 8px;
      background: var(--white);
      overflow: hidden;
      flex-shrink: 0;
    }

    .bag-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .thumb-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--forest);
      font-family: var(--font-heading);
    }

    .bag-prod-title {
      font-weight: 700;
      color: var(--forest);
      font-size: 0.94rem;
      display: block;
      margin-bottom: 4px;
    }

    .bag-variant {
      font-size: 0.8rem;
      color: var(--text-muted);
    }

    .bag-qty {
      display: inline-flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
    }

    .bag-qty button {
      border: none;
      background: transparent;
      color: var(--forest);
      font-size: 1.05rem;
      padding: 4px;
    }

    .trash-btn {
      border: none;
      background: transparent;
      color: var(--forest);
      padding: 6px;
    }

    .trash-btn:hover {
      color: var(--badge-sale);
    }

    .summary-card h3 {
      color: var(--forest);
      font-size: 1.2rem;
      margin-bottom: 20px;
    }

    .sum-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 12px;
      font-size: 0.94rem;
    }

    .sum-row.grand {
      font-weight: 700;
      font-size: 1.05rem;
      color: var(--forest);
      padding-top: 8px;
      border-top: 1px solid #d5d7d5;
    }

    .sum-note {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin: 12px 0 22px;
    }

    .checkout-btn {
      width: 100%;
      margin-bottom: 18px;
    }

    .accept-box {
      text-align: center;
      font-size: 0.82rem;
      color: var(--forest);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }

    .cod-pill {
      background: var(--white);
      border: 1px solid var(--forest);
      border-radius: 100px;
      padding: 5px 14px;
      font-weight: 700;
      font-size: 0.78rem;
    }
  `],
})
export class CartComponent implements OnInit {
  readonly cartService = inject(CartService);
  readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  ngOnInit(): void {
    if (this.authService.isAuthenticated()) {
      this.cartService.loadCart().subscribe({ error: () => {} });
    }
  }

  updateQty(itemId: string, quantity: number): void {
    this.cartService.updateQuantity({ itemId, quantity }).subscribe({
      error: (err) => this.toast.show(err?.error?.message || 'Could not update quantity', 'error'),
    });
  }

  remove(itemId: string): void {
    this.cartService.removeItem({ itemId }).subscribe({
      next: () => this.toast.show('Item removed from bag', 'info'),
      error: (err) => this.toast.show(err?.error?.message || 'Could not remove item', 'error'),
    });
  }

  clearBag(): void {
    this.cartService.clearCart().subscribe({
      next: () => this.toast.show('Bag cleared', 'info'),
      error: (err) => this.toast.show(err?.error?.message || 'Could not clear bag', 'error'),
    });
  }

  checkout(): void {
    this.router.navigate(['/checkout']);
  }
}
