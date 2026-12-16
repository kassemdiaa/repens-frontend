import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../../core/services/cart.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-cart-drawer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (cartService.drawerOpen()) {
      <div class="drawer-backdrop" (click)="cartService.closeDrawer()">
        <aside class="cart-drawer" (click)="$event.stopPropagation()">
          <div class="drawer-head">
            <h3>Your Bag ({{ cartService.totalItems() }})</h3>
            <button type="button" class="close-btn" (click)="cartService.closeDrawer()" aria-label="Close bag">
              ✕
            </button>
          </div>

          <div class="drawer-body">
            @if (cartService.cart().items.length === 0) {
              <div class="empty-bag">
                <p>Your bag is currently empty.</p>
                <a routerLink="/shop" (click)="cartService.closeDrawer()" class="btn-pill btn-forest">
                  Continue Shopping
                </a>
              </div>
            } @else {
              <div class="drawer-items">
                @for (item of cartService.cart().items; track item.itemId) {
                  <div class="drawer-item">
                    <div class="item-thumb">
                      @if (item.product.image) {
                        <img [src]="item.product.image" [alt]="item.product.name" />
                      } @else {
                        <div class="thumb-fallback">R</div>
                      }
                    </div>
                    <div class="item-meta">
                      <a [routerLink]="['/product', item.product.id]" (click)="cartService.closeDrawer()" class="item-name">
                        {{ item.product.name }}
                      </a>
                      <div class="item-variants">
                        @if (item.size) { <span>Size: {{ item.size }}</span> }
                        @if (item.color) { <span>Color: {{ item.color }}</span> }
                      </div>
                      <div class="item-price">LE {{ item.product.effectivePrice | number:'1.2-2' }}</div>

                      <div class="item-controls">
                        <div class="mini-qty">
                          <button type="button" (click)="changeQty(item.itemId, item.quantity - 1)">−</button>
                          <span>{{ item.quantity }}</span>
                          <button
                            type="button"
                            (click)="changeQty(item.itemId, item.quantity + 1)"
                            [disabled]="item.quantity >= item.product.stock"
                          >+</button>
                        </div>
                        <button type="button" class="remove-link" (click)="remove(item.itemId)">Remove</button>
                      </div>
                    </div>
                  </div>
                }
              </div>
            }
          </div>

          @if (cartService.cart().items.length > 0) {
            <div class="drawer-foot">
              <div class="subtotal-row">
                <span>Subtotal</span>
                <strong>LE {{ cartService.totalPrice() | number:'1.2-2' }}</strong>
              </div>
              <p class="cod-note">Cash on Delivery (COD) supported across Egypt.</p>
              <div class="foot-actions">
                <a routerLink="/cart" (click)="cartService.closeDrawer()" class="btn-pill btn-outline full">
                  View Bag
                </a>
                <button type="button" class="btn-pill btn-forest full" (click)="goCheckout()">
                  Check Out : LE {{ cartService.totalPrice() | number:'1.2-2' }}
                </button>
              </div>
            </div>
          }
        </aside>
      </div>
    }
  `,
  styles: [`
    .drawer-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1150;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(4px);
      display: flex;
      justify-content: flex-end;
    }

    .cart-drawer {
      width: 100%;
      max-width: 420px;
      height: 100%;
      background: var(--white);
      display: flex;
      flex-direction: column;
      box-shadow: -8px 0 32px rgba(0, 0, 0, 0.2);
    }

    .drawer-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 20px 24px;
      border-bottom: 1px solid var(--border-light);
    }

    .drawer-head h3 {
      color: var(--forest);
      font-size: 1.2rem;
      text-transform: uppercase;
    }

    .close-btn {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      border: none;
      background: var(--surface-gray);
      color: var(--forest);
      font-size: 1rem;
      font-weight: 700;
    }

    .drawer-body {
      flex: 1;
      overflow-y: auto;
      padding: 20px 24px;
    }

    .empty-bag {
      text-align: center;
      padding: 48px 16px;
      color: var(--text-muted);
    }

    .empty-bag p {
      margin-bottom: 20px;
    }

    .drawer-items {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .drawer-item {
      display: flex;
      gap: 14px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border-light);
    }

    .item-thumb {
      width: 78px;
      height: 98px;
      background: var(--surface-gray);
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
    }

    .item-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .thumb-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-heading);
      color: var(--forest);
    }

    .item-meta {
      flex: 1;
      min-width: 0;
    }

    .item-name {
      display: block;
      font-weight: 600;
      color: var(--forest);
      font-size: 0.9rem;
      margin-bottom: 4px;
    }

    .item-variants {
      display: flex;
      gap: 10px;
      font-size: 0.78rem;
      color: var(--text-muted);
      margin-bottom: 4px;
    }

    .item-price {
      font-weight: 700;
      font-size: 0.88rem;
      margin-bottom: 8px;
    }

    .item-controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .mini-qty {
      display: inline-flex;
      align-items: center;
      border: 1px solid #d1d5db;
      border-radius: 100px;
      padding: 2px 8px;
      gap: 12px;
      font-size: 0.85rem;
    }

    .mini-qty button {
      border: none;
      background: transparent;
      color: var(--forest);
      font-size: 1rem;
      padding: 2px 4px;
    }

    .remove-link {
      border: none;
      background: transparent;
      color: var(--badge-sale);
      font-size: 0.78rem;
      font-weight: 600;
      text-decoration: underline;
    }

    .drawer-foot {
      padding: 20px 24px;
      border-top: 1px solid var(--border-light);
      background: var(--surface-gray);
    }

    .subtotal-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 1.05rem;
      margin-bottom: 6px;
      color: var(--forest);
    }

    .cod-note {
      font-size: 0.78rem;
      color: var(--text-muted);
      margin: 0 0 14px;
    }

    .foot-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .full {
      width: 100%;
    }
  `],
})
export class CartDrawerComponent {
  readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  changeQty(itemId: string, quantity: number): void {
    this.cartService.updateQuantity({ itemId, quantity }).subscribe({
      error: (err) => this.toast.show(err?.error?.message || 'Failed to update quantity', 'error'),
    });
  }

  remove(itemId: string): void {
    this.cartService.removeItem({ itemId }).subscribe({
      error: (err) => this.toast.show(err?.error?.message || 'Failed to remove item', 'error'),
    });
  }

  goCheckout(): void {
    this.cartService.closeDrawer();
    this.router.navigate(['/checkout']);
  }
}
