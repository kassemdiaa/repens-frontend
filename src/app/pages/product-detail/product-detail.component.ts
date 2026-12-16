import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Product } from '../../core/models/api.models';

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="container pdp-wrap">
      @if (loading()) {
        <div class="pdp-loading">Loading product details...</div>
      } @else if (!product()) {
        <div class="pdp-empty">
          <h2>Product not found</h2>
          <a routerLink="/shop" class="btn-pill btn-forest">Back to Shop</a>
        </div>
      } @else {
        <div class="breadcrumb">
          <a routerLink="/">Home</a> /
          <a routerLink="/shop">Shop</a> /
          <span>{{ product()!.name }}</span>
        </div>

        <div class="pdp-grid">
          <!-- Left Gallery: Vertical Thumbs + Main Stage -->
          <div class="pdp-gallery">
            @if (product()!.images.length > 0) {
              <div class="thumb-col">
                @for (img of product()!.images; track img.publicId; let idx = $index) {
                  <button
                    type="button"
                    class="thumb-btn"
                    [class.active-thumb]="activeImgIndex() === idx"
                    (click)="activeImgIndex.set(idx)"
                  >
                    <img [src]="img.url" [alt]="product()!.name" />
                  </button>
                }
              </div>
            }

            <div class="main-img-box">
              @if (currentImage) {
                <img [src]="currentImage" [alt]="product()!.name" />
              } @else {
                <div class="img-fallback">REPENS</div>
              }

              @if (product()!.images.length > 1) {
                <div class="slider-arrows">
                  <button type="button" class="circle-arrow-btn" (click)="prevImg()" aria-label="Previous image">
                    ←
                  </button>
                  <button type="button" class="circle-arrow-btn" (click)="nextImg()" aria-label="Next image">
                    →
                  </button>
                </div>
              }
            </div>
          </div>

          <!-- Right Details -->
          <div class="pdp-info">
            @if (categoryName) {
              <div class="pdp-cat">{{ categoryName }}</div>
            }
            <h1 class="pdp-title">{{ product()!.name }}</h1>

            <div class="pdp-price-row">
              <span class="pdp-price">LE {{ effectivePrice | number:'1.2-2' }}</span>
              @if (hasDiscount) {
                <span class="pdp-compare">LE {{ product()!.price | number:'1.2-2' }}</span>
                <span class="sale-badge">SALE</span>
              }
            </div>

            <p class="pdp-desc">{{ product()!.description }}</p>

            @if (product()!.sizes.length > 0) {
              <div class="variant-group">
                <div class="variant-head">
                  <span>Size : <strong>{{ selectedSize() }}</strong></span>
                  <button type="button" class="info-link" (click)="openInfoDrawer('specs')">
                    ↔ Size &amp; Fit
                  </button>
                </div>
                <div class="size-boxes">
                  @for (sz of product()!.sizes; track sz) {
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

            @if (product()!.colors.length > 0) {
              <div class="variant-group">
                <div class="variant-head">
                  <span>Color : <strong>{{ selectedColor() }}</strong></span>
                </div>
                <div class="color-chips">
                  @for (clr of product()!.colors; track clr) {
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

            <div class="variant-group">
              <div class="variant-head"><span>Quantity</span></div>
              <div class="qty-pill">
                <button type="button" (click)="decQty()" [disabled]="quantity() <= 1">−</button>
                <span>{{ quantity() }}</span>
                <button type="button" (click)="incQty()" [disabled]="quantity() >= product()!.stock">+</button>
              </div>
            </div>

            <div class="pdp-cta-stack">
              <button
                type="button"
                class="btn-pill btn-forest full"
                [disabled]="submitting() || product()!.stock <= 0"
                (click)="addToCart(false)"
              >
                {{ product()!.stock <= 0 ? 'OUT OF STOCK' : submitting() ? 'ADDING...' : 'ADD TO CART' }}
              </button>
              <button
                type="button"
                class="btn-pill btn-emerald full"
                [disabled]="submitting() || product()!.stock <= 0"
                (click)="addToCart(true)"
              >
                BUY IT NOW
              </button>
            </div>

            <div class="stock-status" [class.out]="product()!.stock <= 0">
              <span class="dot"></span>
              @if (product()!.stock > 0) {
                <span>In stock, ready to be shipped ({{ product()!.stock }} available)</span>
              } @else {
                <span>Currently out of stock</span>
              }
            </div>
          </div>
        </div>
      }
    </div>

    <!-- Right-side Slide-over Info Drawer (matching step_52.png) -->
    @if (infoDrawerOpen()) {
      <div class="info-backdrop" (click)="infoDrawerOpen.set(false)">
        <aside class="info-drawer" (click)="$event.stopPropagation()">
          <button type="button" class="drawer-x" (click)="infoDrawerOpen.set(false)">✕</button>
          <div class="info-tabs">
            <button [class.active]="infoTab() === 'specs'" (click)="infoTab.set('specs')">
              Features &amp; Specs
            </button>
            <button [class.active]="infoTab() === 'material'" (click)="infoTab.set('material')">
              Material &amp; Care
            </button>
            <button [class.active]="infoTab() === 'delivery'" (click)="infoTab.set('delivery')">
              Delivery &amp; COD
            </button>
          </div>

          <div class="info-body">
            @if (infoTab() === 'specs') {
              <h4>Features &amp; Specifications</h4>
              <p>{{ product()?.description }}</p>
              <ul>
                <li>Category: {{ categoryName || 'Repens Casual Wear' }}</li>
                @if (product()?.sizes?.length) {
                  <li>Available Sizes: {{ product()!.sizes.join(', ') }}</li>
                }
                @if (product()?.colors?.length) {
                  <li>Available Colors: {{ product()!.colors.join(', ') }}</li>
                }
                <li>Sold: {{ product()?.sold || 0 }} units</li>
              </ul>
            } @else if (infoTab() === 'material') {
              <h4>Material &amp; Care</h4>
              <p>Crafted for everyday movement and lasting comfort.</p>
              <ul>
                <li>Machine wash cold (30°C) inside out</li>
                <li>Do not bleach or tumble dry on high heat</li>
                <li>Steam or iron on low heat</li>
              </ul>
            } @else {
              <h4>Delivery &amp; COD Returns</h4>
              <p>Repens Store supports Cash on Delivery (COD) nationwide across Egypt.</p>
              <ul>
                <li>Payment method: Cash on Delivery (COD)</li>
                <li>Order tracking available in your Account dashboard</li>
                <li>Easy 14-day exchange on unworn items with tags</li>
              </ul>
            }
          </div>
        </aside>
      </div>
    }
  `,
  styles: [`
    .pdp-wrap {
      padding-top: 28px;
      padding-bottom: 64px;
    }

    .breadcrumb {
      font-size: 0.82rem;
      color: var(--text-muted);
      margin-bottom: 24px;
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .breadcrumb a:hover {
      color: var(--forest);
    }

    .pdp-loading, .pdp-empty {
      text-align: center;
      padding: 64px 20px;
    }

    .pdp-grid {
      display: grid;
      grid-template-columns: 1.15fr 1fr;
      gap: 44px;
      align-items: start;
    }

    @media (max-width: 900px) {
      .pdp-grid {
        grid-template-columns: 1fr;
      }
    }

    .pdp-gallery {
      display: flex;
      gap: 14px;
    }

    .thumb-col {
      display: flex;
      flex-direction: column;
      gap: 10px;
      width: 72px;
      flex-shrink: 0;
    }

    .thumb-btn {
      width: 72px;
      height: 86px;
      padding: 0;
      border: 2px solid var(--border-light);
      background: var(--surface-gray);
      overflow: hidden;
      border-radius: 4px;
    }

    .thumb-btn.active-thumb {
      border-color: #eab308;
    }

    .thumb-btn img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .main-img-box {
      position: relative;
      flex: 1;
      aspect-ratio: 3 / 4;
      background: var(--surface-gray);
      overflow: hidden;
    }

    .main-img-box img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .img-fallback {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-accent);
      font-size: 2.5rem;
      color: var(--forest);
      opacity: 0.35;
    }

    .slider-arrows {
      position: absolute;
      bottom: 16px;
      right: 16px;
      display: flex;
      gap: 8px;
    }

    .pdp-cat {
      font-size: 0.78rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      color: var(--emerald);
      margin-bottom: 6px;
    }

    .pdp-title {
      font-size: clamp(1.5rem, 2.5vw, 2.1rem);
      color: var(--forest);
      text-transform: uppercase;
      margin-bottom: 14px;
    }

    .pdp-price-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 18px;
    }

    .pdp-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--forest);
    }

    .pdp-compare {
      font-size: 1rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }

    .pdp-desc {
      font-size: 0.92rem;
      color: var(--text-dark);
      margin: 0 0 22px;
      line-height: 1.6;
    }

    .variant-group {
      margin-bottom: 20px;
    }

    .variant-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 0.85rem;
      color: var(--text-muted);
      margin-bottom: 10px;
    }

    .variant-head strong {
      color: var(--text-dark);
    }

    .info-link {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.82rem;
      text-decoration: underline;
    }

    .size-boxes {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .size-box {
      min-width: 46px;
      height: 42px;
      padding: 0 14px;
      border-radius: 6px;
      border: 1px solid #d1d5db;
      background: var(--white);
      font-weight: 600;
    }

    .size-box.active {
      background: var(--forest);
      border-color: var(--forest);
      color: var(--white);
    }

    .color-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    .color-chip {
      padding: 7px 16px;
      border-radius: 100px;
      border: 1px solid #d1d5db;
      background: var(--white);
      font-weight: 600;
      font-size: 0.84rem;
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
      height: 44px;
      padding: 0 10px;
      gap: 18px;
    }

    .qty-pill button {
      border: none;
      background: transparent;
      font-size: 1.15rem;
      color: var(--forest);
      width: 28px;
      height: 28px;
    }

    .pdp-cta-stack {
      display: flex;
      flex-direction: column;
      gap: 10px;
      margin: 24px 0 16px;
    }

    .full {
      width: 100%;
    }

    .stock-status {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.85rem;
      color: var(--text-dark);
      margin-bottom: 28px;
    }

    .stock-status .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--btn-green);
      box-shadow: 0 0 0 4px rgba(31, 156, 36, 0.2);
    }

    .stock-status.out .dot {
      background: var(--badge-sale);
      box-shadow: 0 0 0 4px rgba(214, 58, 47, 0.2);
    }

    /* Info Drawer */
    .info-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1250;
      background: rgba(0, 0, 0, 0.65);
      backdrop-filter: blur(4px);
      display: flex;
      justify-content: flex-end;
      padding: 16px;
    }

    .info-drawer {
      position: relative;
      width: 100%;
      max-width: 480px;
      height: 100%;
      background: var(--white);
      border-radius: 14px;
      padding: 28px;
      overflow-y: auto;
    }

    .drawer-x {
      position: absolute;
      top: 16px;
      right: 16px;
      width: 36px;
      height: 36px;
      border-radius: 8px;
      border: 2px solid #d97706;
      background: var(--forest);
      color: var(--white);
      font-weight: 700;
    }

    .info-tabs {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 24px;
      padding-right: 44px;
    }

    .info-tabs button {
      border: 1px solid #d1d5db;
      background: var(--white);
      border-radius: 100px;
      padding: 8px 14px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .info-tabs button.active {
      background: var(--forest);
      border-color: var(--forest);
      color: var(--white);
    }

    .info-body h4 {
      color: var(--forest);
      font-size: 1.2rem;
      margin-bottom: 12px;
    }

    .info-body ul {
      padding-left: 18px;
      line-height: 1.8;
      font-size: 0.9rem;
    }
  `],
})
export class ProductDetailComponent implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly productService = inject(ProductService);
  private readonly cartService = inject(CartService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly product = signal<Product | null>(null);
  readonly loading = signal(true);
  readonly activeImgIndex = signal(0);
  readonly selectedSize = signal('');
  readonly selectedColor = signal('');
  readonly quantity = signal(1);
  readonly submitting = signal(false);

  readonly infoDrawerOpen = signal(false);
  readonly infoTab = signal<'specs' | 'material' | 'delivery'>('specs');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) return;
      this.loading.set(true);
      this.productService.getProductById(id).subscribe({
        next: (res) => {
          this.product.set(res.product);
          this.activeImgIndex.set(0);
          this.quantity.set(1);
          this.selectedSize.set(res.product.sizes?.[0] ?? '');
          this.selectedColor.set(res.product.colors?.[0] ?? '');
          this.loading.set(false);
        },
        error: () => {
          this.product.set(null);
          this.loading.set(false);
        },
      });
    });
  }

  get currentImage(): string | null {
    const prod = this.product();
    if (!prod?.images?.length) return null;
    return prod.images[this.activeImgIndex()]?.url || prod.images[0].url;
  }

  get categoryName(): string {
    const cat = this.product()?.category;
    return cat && typeof cat === 'object' ? cat.name : '';
  }

  get hasDiscount(): boolean {
    const p = this.product();
    return Boolean(p && p.discountPrice !== undefined && p.discountPrice !== null && p.discountPrice < p.price);
  }

  get effectivePrice(): number {
    const p = this.product();
    if (!p) return 0;
    return this.hasDiscount ? (p.discountPrice as number) : p.price;
  }

  prevImg(): void {
    const len = this.product()?.images?.length || 0;
    if (len > 1) this.activeImgIndex.update((i) => (i - 1 + len) % len);
  }

  nextImg(): void {
    const len = this.product()?.images?.length || 0;
    if (len > 1) this.activeImgIndex.update((i) => (i + 1) % len);
  }

  incQty(): void {
    const p = this.product();
    if (p && this.quantity() < p.stock) this.quantity.update((q) => q + 1);
  }

  decQty(): void {
    if (this.quantity() > 1) this.quantity.update((q) => q - 1);
  }

  openInfoDrawer(tab: 'specs' | 'material' | 'delivery'): void {
    this.infoTab.set(tab);
    this.infoDrawerOpen.set(true);
  }

  addToCart(buyNow: boolean): void {
    const p = this.product();
    if (!p) return;

    if (!this.authService.isAuthenticated()) {
      this.toast.show('Please sign in to add items to your bag', 'info');
      this.router.navigate(['/auth/login'], { queryParams: { returnUrl: `/product/${p._id}` } });
      return;
    }

    this.submitting.set(true);
    this.cartService
      .addToCart({
        productId: p._id,
        quantity: this.quantity(),
        size: this.selectedSize() || undefined,
        color: this.selectedColor() || undefined,
      })
      .subscribe({
        next: () => {
          this.submitting.set(false);
          if (buyNow) {
            this.router.navigate(['/checkout']);
          } else {
            this.toast.show('Product added to your bag', 'success');
            this.cartService.openDrawer();
          }
        },
        error: (err) => {
          this.submitting.set(false);
          this.toast.show(err?.error?.message || 'Failed to add to cart', 'error');
        },
      });
  }
}
