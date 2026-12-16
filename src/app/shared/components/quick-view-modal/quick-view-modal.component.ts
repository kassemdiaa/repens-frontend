import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { Product } from '../../../core/models/api.models';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-quick-view-modal',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    @if (product) {
      <div class="qv-backdrop" (click)="close.emit()">
        <div class="qv-modal" (click)="$event.stopPropagation()">
          <button type="button" class="qv-close" aria-label="Close quick view" (click)="close.emit()">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>

          <div class="qv-grid">
            <div class="qv-gallery">
              @if (currentImage) {
                <img [src]="currentImage" [alt]="product.name" />
              } @else {
                <div class="qv-placeholder">REPENS</div>
              }

              @if (product.images.length > 1) {
                <div class="qv-arrows">
                  <button type="button" class="circle-arrow-btn" (click)="prevImage()" aria-label="Previous image">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <path d="m15 18-6-6 6-6" />
                    </svg>
                  </button>
                  <button type="button" class="circle-arrow-btn" (click)="nextImage()" aria-label="Next image">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </button>
                </div>
              }
            </div>

            <div class="qv-details">
              <h2 class="qv-title">{{ product.name }}</h2>

              <div class="qv-price-row">
                <span class="qv-price">LE {{ effectivePrice | number:'1.2-2' }}</span>
                @if (hasDiscount) {
                  <span class="qv-compare">LE {{ product.price | number:'1.2-2' }}</span>
                  <span class="sale-badge">SALE</span>
                }
                @if (product.stock <= 0) {
                  <span class="soldout-badge">SOLDOUT</span>
                }
              </div>

              @if (product.sizes && product.sizes.length > 0) {
                <div class="qv-group">
                  <div class="qv-label">Size : <strong>{{ selectedSize() }}</strong></div>
                  <div class="size-grid">
                    @for (sz of product.sizes; track sz) {
                      <button
                        type="button"
                        class="size-box"
                        [class.active]="selectedSize() === sz"
                        (click)="selectedSize.set(sz)"
                      >
                        {{ sz }}
                      </button>
                    }
                  </div>
                </div>
              }

              @if (product.colors && product.colors.length > 0) {
                <div class="qv-group">
                  <div class="qv-label">Color : <strong>{{ selectedColor() }}</strong></div>
                  <div class="color-row">
                    @for (clr of product.colors; track clr) {
                      <button
                        type="button"
                        class="color-chip"
                        [class.active]="selectedColor() === clr"
                        (click)="selectedColor.set(clr)"
                      >
                        {{ clr }}
                      </button>
                    }
                  </div>
                </div>
              }

              <div class="qv-group">
                <div class="qv-label">Quantity</div>
                <div class="qty-pill">
                  <button type="button" (click)="decrement()" [disabled]="quantity() <= 1">−</button>
                  <span>{{ quantity() }}</span>
                  <button type="button" (click)="increment()" [disabled]="quantity() >= product.stock">+</button>
                </div>
              </div>

              <div class="qv-actions">
                <button
                  type="button"
                  class="btn-pill btn-forest full-btn"
                  [disabled]="submitting() || product.stock <= 0"
                  (click)="addToCart(false)"
                >
                  {{ product.stock <= 0 ? 'Out of Stock' : submitting() ? 'Adding...' : 'Add to Cart' }}
                </button>
                <button
                  type="button"
                  class="btn-pill btn-emerald full-btn"
                  [disabled]="submitting() || product.stock <= 0"
                  (click)="addToCart(true)"
                >
                  Buy It Now
                </button>
              </div>

              <a [routerLink]="['/product', product._id]" (click)="close.emit()" class="full-details-link">
                View full product details →
              </a>
            </div>
          </div>
        </div>
      </div>
    }
  `,
  styles: [`
    .qv-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1200;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(5px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }

    .qv-modal {
      position: relative;
      width: 100%;
      max-width: 900px;
      max-height: 90vh;
      overflow-y: auto;
      background: var(--white);
      border-radius: 14px;
      padding: 24px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35);
    }

    .qv-close {
      position: absolute;
      top: 14px;
      right: 14px;
      z-index: 5;
      width: 38px;
      height: 38px;
      border-radius: 10px;
      border: 2px solid #d97706;
      background: var(--forest);
      color: var(--white);
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s ease;
    }

    .qv-close:hover {
      transform: rotate(90deg);
    }

    .qv-grid {
      display: grid;
      grid-template-columns: 1.05fr 1fr;
      gap: 28px;
      align-items: start;
    }

    @media (max-width: 768px) {
      .qv-grid {
        grid-template-columns: 1fr;
      }
    }

    .qv-gallery {
      position: relative;
      background: var(--surface-gray);
      aspect-ratio: 3 / 4;
      border-radius: 10px;
      overflow: hidden;
    }

    .qv-gallery img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .qv-placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-heading);
      font-size: 1.5rem;
      color: var(--forest);
      opacity: 0.4;
    }

    .qv-arrows {
      position: absolute;
      bottom: 14px;
      right: 14px;
      display: flex;
      gap: 8px;
    }

    .qv-title {
      font-size: 1.4rem;
      color: var(--forest);
      margin-bottom: 12px;
      padding-right: 40px;
    }

    .qv-price-row {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 20px;
    }

    .qv-price {
      font-size: 1.15rem;
      font-weight: 700;
      color: var(--forest);
    }

    .qv-compare {
      color: var(--text-muted);
      text-decoration: line-through;
      font-size: 0.95rem;
    }

    .qv-group {
      margin-bottom: 18px;
    }

    .qv-label {
      font-size: 0.84rem;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .qv-label strong {
      color: var(--text-dark);
    }

    .size-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .size-box {
      min-width: 44px;
      height: 40px;
      padding: 0 12px;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: var(--white);
      color: var(--text-dark);
      font-weight: 600;
      font-size: 0.85rem;
      transition: all 0.15s ease;
    }

    .size-box.active {
      background: var(--forest);
      border-color: var(--forest);
      color: var(--white);
    }

    .color-row {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .color-chip {
      padding: 6px 14px;
      border-radius: 100px;
      border: 1px solid #d1d5db;
      background: var(--white);
      font-size: 0.82rem;
      font-weight: 600;
    }

    .color-chip.active {
      background: var(--forest);
      border-color: var(--forest);
      color: var(--white);
    }

    .qty-pill {
      display: inline-flex;
      align-items: center;
      border: 1px solid #d1d5db;
      border-radius: 100px;
      height: 42px;
      padding: 0 6px;
      gap: 16px;
    }

    .qty-pill button {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: none;
      background: transparent;
      font-size: 1.1rem;
      color: var(--forest);
    }

    .qty-pill span {
      min-width: 20px;
      text-align: center;
      font-weight: 600;
    }

    .qv-actions {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin-top: 20px;
    }

    .full-btn {
      width: 100%;
    }

    .full-details-link {
      display: inline-block;
      margin-top: 16px;
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--forest);
      text-decoration: underline;
    }
  `],
})
export class QuickViewModalComponent implements OnChanges {
  @Input() product: Product | null = null;
  @Output() close = new EventEmitter<void>();

  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly imageIndex = signal(0);
  readonly selectedSize = signal<string>('');
  readonly selectedColor = signal<string>('');
  readonly quantity = signal(1);
  readonly submitting = signal(false);

  ngOnChanges(): void {
    this.imageIndex.set(0);
    this.quantity.set(1);
    this.selectedSize.set(this.product?.sizes?.[0] ?? '');
    this.selectedColor.set(this.product?.colors?.[0] ?? '');
  }

  get currentImage(): string | null {
    if (!this.product?.images?.length) return null;
    return this.product.images[this.imageIndex()]?.url || this.product.images[0].url;
  }

  get hasDiscount(): boolean {
    return (
      this.product?.discountPrice !== undefined &&
      this.product.discountPrice !== null &&
      this.product.discountPrice < this.product.price
    );
  }

  get effectivePrice(): number {
    if (!this.product) return 0;
    return this.hasDiscount ? (this.product.discountPrice as number) : this.product.price;
  }

  prevImage(): void {
    if (!this.product?.images?.length) return;
    const len = this.product.images.length;
    this.imageIndex.update((i) => (i - 1 + len) % len);
  }

  nextImage(): void {
    if (!this.product?.images?.length) return;
    const len = this.product.images.length;
    this.imageIndex.update((i) => (i + 1) % len);
  }

  increment(): void {
    if (this.product && this.quantity() < this.product.stock) {
      this.quantity.update((q) => q + 1);
    }
  }

  decrement(): void {
    if (this.quantity() > 1) {
      this.quantity.update((q) => q - 1);
    }
  }

  addToCart(buyNow: boolean): void {
    if (!this.product) return;
    if (!this.authService.isAuthenticated()) {
      this.toast.show('Please log in to add items to your bag', 'info');
      this.close.emit();
      this.router.navigate(['/auth/login'], {
        queryParams: { returnUrl: `/product/${this.product._id}` },
      });
      return;
    }

    this.submitting.set(true);
    this.cartService
      .addToCart({
        productId: this.product._id,
        quantity: this.quantity(),
        size: this.selectedSize() || undefined,
        color: this.selectedColor() || undefined,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          this.close.emit();
          if (buyNow) {
            this.router.navigate(['/checkout']);
          } else {
            this.toast.show('Added to your bag', 'success');
            this.cartService.openDrawer();
          }
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.show(err?.error?.message || 'Could not add item to bag', 'error');
        },
      });
  }
}
