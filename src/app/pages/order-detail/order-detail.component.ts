import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/api.models';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container order-page">
      <a routerLink="/account" class="back-link">← Back to My Account</a>

      @if (loading()) {
        <div class="loading-card">Loading order details...</div>
      } @else if (!order()) {
        <div class="loading-card">
          <h3>Order not found or access denied</h3>
          <a routerLink="/account" class="btn-pill btn-forest">Back to Account</a>
        </div>
      } @else {
        <div class="order-header">
          <div>
            <h1>Order #{{ order()!._id.slice(-8).toUpperCase() }}</h1>
            <p>Placed on {{ order()!.createdAt | date:'medium' }}</p>
          </div>
          <div class="badges">
            <span class="status-pill" [ngClass]="'status-' + order()!.orderStatus">
              Order: {{ order()!.orderStatus }}
            </span>
            <span class="status-pill" [ngClass]="'status-' + order()!.paymentStatus">
              COD: {{ order()!.paymentStatus }}
            </span>
          </div>
        </div>

        <div class="order-grid">
          <div class="items-card">
            <h3>Items Ordered</h3>
            @for (item of order()!.items; track $index) {
              <div class="item-row">
                <div class="item-img">
                  @if (item.image) {
                    <img [src]="item.image" [alt]="item.name" />
                  } @else {
                    <div class="img-fb">R</div>
                  }
                </div>
                <div class="item-info">
                  <strong>{{ item.name }}</strong>
                  <div class="item-meta">
                    Qty: {{ item.quantity }} · Unit: LE {{ item.price | number:'1.2-2' }}
                    @if (item.size) { · Size: {{ item.size }} }
                    @if (item.color) { · Color: {{ item.color }} }
                  </div>
                </div>
                <div class="item-sub">LE {{ (item.price * item.quantity) | number:'1.2-2' }}</div>
              </div>
            }
          </div>

          <aside class="info-col">
            <div class="box-card">
              <h3>Shipping Address</h3>
              <p><strong>{{ order()!.shippingAddress.fullName }}</strong></p>
              <p>{{ order()!.shippingAddress.phone }}</p>
              <p>{{ order()!.shippingAddress.street }}, {{ order()!.shippingAddress.city }}</p>
              @if (order()!.shippingAddress.notes) {
                <p class="notes">Notes: {{ order()!.shippingAddress.notes }}</p>
              }
            </div>

            <div class="box-card">
              <h3>Payment Summary</h3>
              <div class="sum-line"><span>Payment Method</span><strong>{{ order()!.paymentMethod }}</strong></div>
              <div class="sum-line"><span>Subtotal</span><span>LE {{ order()!.subtotal | number:'1.2-2' }}</span></div>
              <div class="sum-line"><span>Shipping Fee</span><span>LE {{ order()!.shippingFee | number:'1.2-2' }}</span></div>
              <div class="sum-line total"><span>Total</span><strong>LE {{ order()!.totalPrice | number:'1.2-2' }}</strong></div>
            </div>
          </aside>
        </div>
      }
    </div>
  `,
  styles: [`
    .order-page {
      padding-top: 32px;
      padding-bottom: 64px;
    }

    .back-link {
      display: inline-block;
      color: var(--forest);
      font-weight: 600;
      font-size: 0.9rem;
      margin-bottom: 18px;
    }

    .loading-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 48px;
      text-align: center;
    }

    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
      margin-bottom: 24px;
    }

    .order-header h1 {
      color: var(--forest);
      font-size: 1.9rem;
    }

    .order-header p {
      margin: 4px 0 0;
      color: var(--text-muted);
      font-size: 0.88rem;
    }

    .badges {
      display: flex;
      gap: 10px;
    }

    .order-grid {
      display: grid;
      grid-template-columns: 1.45fr 1fr;
      gap: 24px;
      align-items: start;
    }

    @media (max-width: 860px) {
      .order-grid {
        grid-template-columns: 1fr;
      }
    }

    .items-card,
    .box-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 24px;
    }

    .info-col {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .items-card h3,
    .box-card h3 {
      color: var(--forest);
      margin-bottom: 16px;
      font-size: 1.15rem;
    }

    .item-row {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 14px 0;
      border-bottom: 1px solid #dfe1df;
    }

    .item-row:last-child {
      border-bottom: none;
    }

    .item-img {
      width: 64px;
      height: 78px;
      border-radius: 6px;
      background: var(--white);
      overflow: hidden;
      flex-shrink: 0;
    }

    .item-img img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .img-fb {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--forest);
    }

    .item-info {
      flex: 1;
    }

    .item-meta {
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-top: 4px;
    }

    .item-sub {
      font-weight: 700;
      color: var(--forest);
    }

    .box-card p {
      margin: 0 0 6px;
      font-size: 0.9rem;
    }

    .notes {
      color: var(--text-muted);
      font-style: italic;
    }

    .sum-line {
      display: flex;
      justify-content: space-between;
      margin-bottom: 10px;
      font-size: 0.9rem;
    }

    .sum-line.total {
      padding-top: 10px;
      border-top: 1px solid #d5d7d5;
      font-size: 1.05rem;
      color: var(--forest);
    }
  `],
})
export class OrderDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orderService = inject(OrderService);

  readonly order = signal<Order | null>(null);
  readonly loading = signal(true);

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.loading.set(false);
      return;
    }
    this.orderService.getOrderById(id).subscribe({
      next: (res) => {
        this.order.set(res.order);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }
}
