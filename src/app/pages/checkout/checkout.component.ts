import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="container checkout-page">
      <h1>Cash on Delivery Checkout</h1>

      @if (cartService.cart().items.length === 0) {
        <div class="empty-box">
          <h3>Your bag is empty</h3>
          <p>Add some products before placing a COD order.</p>
          <a routerLink="/shop" class="btn-pill btn-forest">Shop Now</a>
        </div>
      } @else {
        <div class="checkout-grid">
          <form class="shipping-card" (ngSubmit)="placeCodOrder()">
            <h2>Shipping Information</h2>

            <div class="field">
              <label for="fullName">Full Name *</label>
              <input id="fullName" class="form-input" [(ngModel)]="fullName" name="fullName" required />
            </div>

            <div class="field">
              <label for="phone">Phone Number *</label>
              <input id="phone" class="form-input" [(ngModel)]="phone" name="phone" placeholder="+20..." required />
            </div>

            <div class="field-row">
              <div class="field">
                <label for="city">City *</label>
                <input id="city" class="form-input" [(ngModel)]="city" name="city" placeholder="Cairo" required />
              </div>
              <div class="field">
                <label for="street">Street Address *</label>
                <input id="street" class="form-input" [(ngModel)]="street" name="street" required />
              </div>
            </div>

            <div class="field">
              <label for="notes">Delivery Notes (optional)</label>
              <textarea id="notes" rows="3" class="form-input" [(ngModel)]="notes" name="notes" placeholder="Apartment, landmark, preferred call time..."></textarea>
            </div>

            <div class="payment-box">
              <div class="pm-header">
                <strong>Payment Method</strong>
                <span class="cod-tag">COD ONLY</span>
              </div>
              <p>Pay in cash upon delivery at your doorstep. No online card payment required.</p>
            </div>

            @if (errorMsg()) {
              <div class="error-banner">{{ errorMsg() }}</div>
            }

            <button type="submit" class="btn-pill btn-forest full" [disabled]="submitting()">
              {{ submitting() ? 'PLACING ORDER...' : 'PLACE COD ORDER — LE ' + (cartService.totalPrice() | number:'1.2-2') }}
            </button>
          </form>

          <aside class="order-preview">
            <h3>Order Items ({{ cartService.totalItems() }})</h3>
            <div class="preview-list">
              @for (item of cartService.cart().items; track item.itemId) {
                <div class="preview-item">
                  <div>
                    <div class="p-name">{{ item.product.name }}</div>
                    <div class="p-sub">
                      Qty {{ item.quantity }}
                      @if (item.size) { · {{ item.size }} }
                      @if (item.color) { · {{ item.color }} }
                    </div>
                  </div>
                  <strong>LE {{ item.lineTotal | number:'1.2-2' }}</strong>
                </div>
              }
            </div>

            <div class="preview-totals">
              <div class="t-row">
                <span>Subtotal</span>
                <span>LE {{ cartService.totalPrice() | number:'1.2-2' }}</span>
              </div>
              <div class="t-row">
                <span>Shipping</span>
                <span>LE 0.00</span>
              </div>
              <div class="t-row grand">
                <span>Total (COD)</span>
                <span>LE {{ cartService.totalPrice() | number:'1.2-2' }}</span>
              </div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .checkout-page {
      padding-top: 36px;
      padding-bottom: 64px;
    }

    .checkout-page h1 {
      color: var(--forest);
      font-size: 2rem;
      margin-bottom: 24px;
      text-transform: uppercase;
    }

    .empty-box {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 52px 24px;
      text-align: center;
    }

    .checkout-grid {
      display: grid;
      grid-template-columns: 1.4fr 1fr;
      gap: 28px;
      align-items: start;
    }

    @media (max-width: 880px) {
      .checkout-grid {
        grid-template-columns: 1fr;
      }
    }

    .shipping-card,
    .order-preview {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 28px;
    }

    .shipping-card h2,
    .order-preview h3 {
      color: var(--forest);
      margin-bottom: 20px;
    }

    .field {
      margin-bottom: 16px;
    }

    .field label {
      display: block;
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--forest);
      margin-bottom: 6px;
    }

    .field-row {
      display: grid;
      grid-template-columns: 1fr 1.4fr;
      gap: 14px;
    }

    @media (max-width: 600px) {
      .field-row {
        grid-template-columns: 1fr;
      }
    }

    .payment-box {
      background: var(--white);
      border: 1.5px solid var(--forest);
      border-radius: 10px;
      padding: 16px;
      margin: 18px 0 22px;
    }

    .pm-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
      color: var(--forest);
    }

    .cod-tag {
      background: var(--lime-soft);
      color: var(--forest);
      font-weight: 700;
      font-size: 0.72rem;
      padding: 3px 10px;
      border-radius: 100px;
    }

    .payment-box p {
      margin: 0;
      font-size: 0.84rem;
      color: var(--text-muted);
    }

    .error-banner {
      background: #fee2e2;
      color: #991b1b;
      padding: 12px 14px;
      border-radius: 8px;
      font-size: 0.86rem;
      margin-bottom: 14px;
    }

    .full {
      width: 100%;
    }

    .preview-list {
      display: flex;
      flex-direction: column;
      gap: 14px;
      border-bottom: 1px solid #d5d7d5;
      padding-bottom: 16px;
      margin-bottom: 16px;
    }

    .preview-item {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      font-size: 0.88rem;
    }

    .p-name {
      font-weight: 600;
      color: var(--forest);
    }

    .p-sub {
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .preview-totals {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .t-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.92rem;
    }

    .t-row.grand {
      font-weight: 700;
      font-size: 1.08rem;
      color: var(--forest);
      padding-top: 8px;
      border-top: 1px solid #d5d7d5;
    }
  `],
})
export class CheckoutComponent implements OnInit {
  readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  fullName = '';
  phone = '';
  city = '';
  street = '';
  notes = '';

  readonly submitting = signal(false);
  readonly errorMsg = signal('');

  ngOnInit(): void {
    const user = this.authService.user();
    if (user) {
      this.fullName = user.name || '';
      this.phone = user.phone || '';
      this.city = user.address?.city || '';
      this.street = user.address?.street || '';
      this.notes = user.address?.notes || '';
    }
    this.cartService.loadCart().subscribe({ error: () => {} });
  }

  placeCodOrder(): void {
    this.errorMsg.set('');
    this.submitting.set(true);

    this.orderService
      .placeOrder({
        shippingAddress: {
          fullName: this.fullName.trim(),
          phone: this.phone.trim(),
          street: this.street.trim(),
          city: this.city.trim(),
          notes: this.notes.trim() || undefined,
        },
        paymentMethod: 'COD',
        shippingFee: 0,
      })
      .subscribe({
        next: (res) => {
          this.submitting.set(false);
          this.cartService.resetLocalCart();
          this.toast.show('COD order placed successfully!', 'success');
          this.router.navigate(['/orders', res.order._id]);
        },
        error: (err) => {
          this.submitting.set(false);
          this.errorMsg.set(err?.error?.message || 'Failed to place order');
        },
      });
  }
}
