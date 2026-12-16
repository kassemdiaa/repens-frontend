import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../../../core/models/api.models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <article class="product-card">
      <div class="image-stage">
        <a [routerLink]="['/product', product._id]" class="image-link" [attr.aria-label]="product.name">
          @if (primaryImage) {
            <img [src]="primaryImage" [alt]="product.name" loading="lazy" />
          } @else {
            <div class="no-image">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" />
                <circle cx="8.5" cy="8.5" r="1.5" />
                <path d="m21 15-5-5L5 21" />
              </svg>
              <span>REPENS</span>
            </div>
          }
        </a>

        @if (product.stock <= 0) {
          <span class="badge-pos soldout-badge">Soldout</span>
        } @else if (hasDiscount) {
          <span class="badge-pos sale-badge">Sale</span>
        }

        <button
          type="button"
          class="quick-view-btn"
          title="Quick View"
          aria-label="Quick view product"
          (click)="onQuickView($event)"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        </button>
      </div>

      <div class="card-info">
        <a [routerLink]="['/product', product._id]" class="product-title">
          {{ product.name }}
        </a>
        <div class="price-row">
          <span class="current-price">LE {{ effectivePrice | number:'1.2-2' }}</span>
          @if (hasDiscount) {
            <span class="compare-price">LE {{ product.price | number:'1.2-2' }}</span>
          }
        </div>
      </div>
    </article>
  `,
  styles: [`
    .product-card {
      display: flex;
      flex-direction: column;
      background: var(--white);
    }

    .image-stage {
      position: relative;
      background-color: var(--surface-gray);
      aspect-ratio: 3 / 4;
      overflow: hidden;
      border-radius: 0;
    }

    .image-link {
      display: block;
      width: 100%;
      height: 100%;
    }

    .image-stage img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }

    .product-card:hover .image-stage img {
      transform: scale(1.04);
    }

    .no-image {
      width: 100%;
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      color: var(--forest);
      opacity: 0.45;
      font-family: var(--font-heading);
      font-weight: 700;
      letter-spacing: 0.1em;
    }

    .badge-pos {
      position: absolute;
      top: 12px;
      left: 12px;
      z-index: 2;
    }

    .quick-view-btn {
      position: absolute;
      top: 10px;
      right: 10px;
      z-index: 2;
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background-color: var(--white);
      color: var(--forest);
      border: none;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
    }

    .quick-view-btn:hover {
      background-color: var(--forest);
      color: var(--white);
      transform: scale(1.06);
    }

    .card-info {
      padding: 12px 2px 6px;
    }

    .product-title {
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--forest);
      line-height: 1.35;
      margin-bottom: 5px;
      transition: color 0.15s ease;
    }

    .product-title:hover {
      color: var(--emerald);
    }

    .price-row {
      display: flex;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      font-size: 0.84rem;
    }

    .current-price {
      color: var(--text-dark);
      font-weight: 600;
    }

    .compare-price {
      color: var(--text-muted);
      text-decoration: line-through;
      font-size: 0.8rem;
    }
  `],
})
export class ProductCardComponent {
  @Input({ required: true }) product!: Product;
  @Output() quickView = new EventEmitter<Product>();

  get primaryImage(): string | null {
    return this.product.images && this.product.images.length > 0
      ? this.product.images[0].url
      : null;
  }

  get hasDiscount(): boolean {
    return (
      this.product.discountPrice !== undefined &&
      this.product.discountPrice !== null &&
      this.product.discountPrice < this.product.price
    );
  }

  get effectivePrice(): number {
    return this.hasDiscount ? (this.product.discountPrice as number) : this.product.price;
  }

  onQuickView(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.quickView.emit(this.product);
  }
}
