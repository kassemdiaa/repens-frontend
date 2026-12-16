import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { OrderService } from '../../core/services/order.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';
import { Order } from '../../core/models/api.models';

@Component({
  selector: 'app-account',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container account-page">
      <div class="acc-header">
        <div>
          <h1>My Account</h1>
          <p>Welcome back, <strong>{{ authService.user()?.name }}</strong></p>
        </div>

        <div class="acc-actions">
          @if (authService.isAdmin()) {
            <a routerLink="/admin" class="btn-pill btn-emerald">Admin Dashboard</a>
          }
          <button type="button" class="btn-pill btn-outline" (click)="logout()">Sign Out</button>
        </div>
      </div>

      <div class="acc-grid">
        <!-- Profile Card -->
        <aside class="profile-card">
          <h3>Profile Details</h3>
          <div class="detail-row">
            <span>Name</span>
            <strong>{{ authService.user()?.name }}</strong>
          </div>
          <div class="detail-row">
            <span>Email</span>
            <strong>{{ authService.user()?.email }}</strong>
          </div>
          <div class="detail-row">
            <span>Phone</span>
            <strong>{{ authService.user()?.phone || 'Not set' }}</strong>
          </div>
          <div class="detail-row">
            <span>Address</span>
            <strong>
              @if (authService.user()?.address?.street || authService.user()?.address?.city) {
                {{ authService.user()?.address?.street }} {{ authService.user()?.address?.city }}
              } @else {
                Not set
              }
            </strong>
          </div>
          <div class="detail-row">
            <span>Role</span>
            <span class="role-badge">{{ authService.user()?.role | uppercase }}</span>
          </div>
          <div class="detail-row">
            <span>Verification</span>
            <span class="verified-badge">{{ authService.user()?.isVerified ? 'Verified' : 'Unverified' }}</span>
          </div>
        </aside>

        <!-- My Orders -->
        <section class="orders-card">
          <h3>My Orders ({{ orders().length }})</h3>

          @if (loading()) {
            <p class="muted">Loading your orders...</p>
          } @else if (orders().length === 0) {
            <div class="no-orders">
              <p>You haven't placed any orders yet.</p>
              <a routerLink="/shop" class="btn-pill btn-forest">Start Shopping</a>
            </div>
          } @else {
            <div class="orders-list">
              @for (ord of orders(); track ord._id) {
                <a [routerLink]="['/orders', ord._id]" class="order-item-card">
                  <div class="ord-top">
                    <div>
                      <strong>Order #{{ ord._id.slice(-8).toUpperCase() }}</strong>
                      <span class="ord-date">{{ ord.createdAt | date:'mediumDate' }}</span>
                    </div>
                    <div class="ord-pills">
                      <span class="status-pill" [ngClass]="'status-' + ord.orderStatus">
                        {{ ord.orderStatus }}
                      </span>
                      <span class="status-pill" [ngClass]="'status-' + ord.paymentStatus">
                        COD · {{ ord.paymentStatus }}
                      </span>
                    </div>
                  </div>
                  <div class="ord-bottom">
                    <span>{{ ord.items.length }} item(s) · {{ ord.shippingAddress.city }}</span>
                    <strong class="ord-total">LE {{ ord.totalPrice | number:'1.2-2' }} →</strong>
                  </div>
                </a>
              }
            </div>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .account-page {
      padding-top: 36px;
      padding-bottom: 64px;
    }

    .acc-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 28px;
    }

    .acc-header h1 {
      color: var(--forest);
      font-size: 2.1rem;
      text-transform: uppercase;
    }

    .acc-header p {
      margin: 4px 0 0;
      color: var(--text-muted);
    }

    .acc-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .acc-grid {
      display: grid;
      grid-template-columns: 340px 1fr;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 900px) {
      .acc-grid {
        grid-template-columns: 1fr;
      }
    }

    .profile-card,
    .orders-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 24px;
    }

    .profile-card h3,
    .orders-card h3 {
      color: var(--forest);
      margin-bottom: 18px;
      font-size: 1.2rem;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      padding: 10px 0;
      border-bottom: 1px solid #e2e4e2;
      font-size: 0.88rem;
    }

    .detail-row:last-child {
      border-bottom: none;
    }

    .detail-row span:first-child {
      color: var(--text-muted);
    }

    .role-badge {
      background: var(--forest);
      color: var(--white);
      font-weight: 700;
      font-size: 0.72rem;
      padding: 2px 10px;
      border-radius: 100px;
    }

    .verified-badge {
      background: #dcfce7;
      color: #166534;
      font-weight: 700;
      font-size: 0.72rem;
      padding: 2px 10px;
      border-radius: 100px;
    }

    .muted {
      color: var(--text-muted);
    }

    .no-orders {
      text-align: center;
      padding: 36px 16px;
    }

    .no-orders p {
      color: var(--text-muted);
      margin-bottom: 18px;
    }

    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .order-item-card {
      display: block;
      background: var(--white);
      border-radius: 10px;
      padding: 16px 18px;
      border: 1px solid var(--border-light);
      transition: border-color 0.2s ease, transform 0.15s ease;
    }

    .order-item-card:hover {
      border-color: var(--forest);
      transform: translateY(-1px);
    }

    .ord-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 10px;
    }

    .ord-date {
      display: block;
      font-size: 0.78rem;
      color: var(--text-muted);
    }

    .ord-pills {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .ord-bottom {
      display: flex;
      justify-content: space-between;
      font-size: 0.86rem;
      color: var(--text-muted);
    }

    .ord-total {
      color: var(--forest);
    }
  `],
})
export class AccountComponent implements OnInit {
  readonly authService = inject(AuthService);
  private readonly orderService = inject(OrderService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly orders = signal<Order[]>([]);
  readonly loading = signal(true);

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe({
      next: (res) => {
        this.orders.set(res.orders || []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.cartService.resetLocalCart();
        this.toast.show('Signed out successfully', 'info');
        this.router.navigate(['/']);
      },
      error: () => {
        this.authService.clearAuth();
        this.cartService.resetLocalCart();
        this.router.navigate(['/']);
      },
    });
  }
}
