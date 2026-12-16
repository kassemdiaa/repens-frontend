import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { Category, Product } from '../../core/models/api.models';
import { ProductCardComponent } from '../../shared/components/product-card/product-card.component';
import { QuickViewModalComponent } from '../../shared/components/quick-view-modal/quick-view-modal.component';

@Component({
  selector: 'app-shop',
  standalone: true,
  imports: [CommonModule, FormsModule, ProductCardComponent, QuickViewModalComponent],
  template: `
    <!-- Sticky Light-Gray Toolbar matching /collections/all -->
    <div class="shop-toolbar">
      <div class="container toolbar-inner">
        <div class="toolbar-left">
          <button type="button" class="filter-toggle-btn" (click)="showFilters.set(!showFilters())">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
            </svg>
            {{ showFilters() ? 'Hide filters' : 'Show filters' }}
          </button>
          <span class="product-count">{{ total() }} products</span>
        </div>
      </div>
    </div>

    <div class="container shop-layout" [class.no-sidebar]="!showFilters()">
      <!-- Left Filter Sidebar -->
      @if (showFilters()) {
        <aside class="filter-sidebar">
          <div class="filter-block">
            <h3>Categories</h3>
            <ul class="cat-filter-list">
              <li>
                <button
                  type="button"
                  [class.active]="selectedCategory === ''"
                  (click)="selectCategory('')"
                >
                  All Products
                </button>
              </li>
              @for (cat of categories(); track cat._id) {
                <li>
                  <button
                    type="button"
                    [class.active]="selectedCategory === cat._id"
                    (click)="selectCategory(cat._id)"
                  >
                    {{ cat.name }}
                  </button>
                </li>
              }
            </ul>
          </div>

          <div class="filter-block">
            <h3>Availability</h3>
            <label class="checkbox-row">
              <input type="checkbox" [(ngModel)]="inStockOnly" (ngModelChange)="applyFilters(1)" />
              <span>In stock only</span>
            </label>
            <label class="checkbox-row">
              <input type="checkbox" [(ngModel)]="featuredOnly" (ngModelChange)="applyFilters(1)" />
              <span>Featured items</span>
            </label>
          </div>

          <div class="filter-block">
            <h3>Price (LE)</h3>
            <div class="price-inputs">
              <input type="number" [(ngModel)]="minPrice" placeholder="Min" min="0" />
              <span>—</span>
              <input type="number" [(ngModel)]="maxPrice" placeholder="Max" min="0" />
            </div>
            <div class="filter-btn-row">
              <button type="button" class="btn-pill btn-forest small-btn" (click)="applyFilters(1)">
                Apply
              </button>
              <button type="button" class="clear-btn" (click)="resetFilters()">Reset</button>
            </div>
          </div>
        </aside>
      }

      <!-- Product Grid -->
      <main class="shop-main">
        @if (loading()) {
          <div class="products-grid-4">
            @for (i of [1, 2, 3, 4, 5, 6, 7, 8]; track i) {
              <div class="skeleton-box"></div>
            }
          </div>
        } @else if (products().length === 0) {
          <div class="empty-state">
            <h3>No products matched your filters</h3>
            <p>Try clearing some filters or searching with another keyword.</p>
            <button type="button" class="btn-pill btn-forest" (click)="resetFilters()">
              Show All Products
            </button>
          </div>
        } @else {
          <div class="products-grid-4">
            @for (prod of products(); track prod._id) {
              <app-product-card [product]="prod" (quickView)="quickViewProduct.set($event)" />
            }
          </div>

          @if (pages() > 1) {
            <div class="pagination-row">
              <button
                type="button"
                class="circle-arrow-btn"
                [disabled]="page() <= 1"
                (click)="applyFilters(page() - 1)"
              >
                ←
              </button>
              <span>Page {{ page() }} of {{ pages() }}</span>
              <button
                type="button"
                class="circle-arrow-btn"
                [disabled]="page() >= pages()"
                (click)="applyFilters(page() + 1)"
              >
                →
              </button>
            </div>
          }
        }
      </main>
    </div>

    <app-quick-view-modal
      [product]="quickViewProduct()"
      (close)="quickViewProduct.set(null)"
    />
  `,
  styles: [`
    .shop-toolbar {
      position: sticky;
      top: 74px;
      z-index: 900;
      background-color: var(--surface-bar);
      border-bottom: 1px solid #dcdcdc;
      padding: 12px 0;
    }

    .toolbar-inner {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 14px;
    }

    .toolbar-left {
      display: flex;
      align-items: center;
      gap: 18px;
    }

    .filter-toggle-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      border: none;
      background: transparent;
      font-family: var(--font-body);
      font-weight: 600;
      font-size: 0.9rem;
      color: var(--forest);
    }

    .product-count {
      font-size: 0.88rem;
      color: var(--text-muted);
    }

    .shop-layout {
      display: grid;
      grid-template-columns: 240px 1fr;
      gap: 32px;
      padding-top: 32px;
      padding-bottom: 56px;
      align-items: start;
    }

    .shop-layout.no-sidebar {
      grid-template-columns: 1fr;
    }

    @media (max-width: 900px) {
      .shop-layout {
        grid-template-columns: 1fr;
      }
    }

    .filter-sidebar {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .filter-block {
      border-bottom: 1px solid var(--border-light);
      padding-bottom: 20px;
    }

    .filter-block h3 {
      font-size: 1rem;
      color: var(--forest);
      margin-bottom: 12px;
    }

    .cat-filter-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .cat-filter-list button {
      border: none;
      background: transparent;
      padding: 4px 0;
      text-align: left;
      font-size: 0.88rem;
      color: var(--text-dark);
    }

    .cat-filter-list button.active,
    .cat-filter-list button:hover {
      color: var(--emerald);
      font-weight: 700;
    }

    .checkbox-row {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.88rem;
      margin-bottom: 8px;
      cursor: pointer;
    }

    .price-inputs {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;
    }

    .price-inputs input {
      width: 100%;
      padding: 8px 10px;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.85rem;
    }

    .filter-btn-row {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .small-btn {
      padding: 8px 18px;
      font-size: 0.78rem;
    }

    .clear-btn {
      border: none;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.82rem;
      text-decoration: underline;
    }

    .products-grid-4 {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 18px;
    }

    @media (max-width: 1120px) {
      .products-grid-4 {
        grid-template-columns: repeat(3, minmax(0, 1fr));
      }
    }

    @media (max-width: 640px) {
      .products-grid-4 {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .skeleton-box {
      aspect-ratio: 3 / 4;
      background: #efefef;
    }

    .empty-state {
      text-align: center;
      padding: 64px 24px;
      background: var(--surface-gray);
      border-radius: 12px;
    }

    .empty-state h3 {
      color: var(--forest);
      margin-bottom: 8px;
    }

    .empty-state p {
      color: var(--text-muted);
      margin-bottom: 20px;
    }

    .pagination-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      margin-top: 36px;
      font-size: 0.9rem;
      font-weight: 600;
      color: var(--forest);
    }
  `],
})
export class ShopComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly products = signal<Product[]>([]);
  readonly total = signal(0);
  readonly page = signal(1);
  readonly pages = signal(1);
  readonly loading = signal(true);
  readonly showFilters = signal(true);
  readonly quickViewProduct = signal<Product | null>(null);

  selectedCategory = '';
  search = '';
  inStockOnly = false;
  featuredOnly = false;
  minPrice: number | string = '';
  maxPrice: number | string = '';

  ngOnInit(): void {
    this.categoryService.getAllCategories(true).subscribe({
      next: (res) => this.categories.set(res.categories || []),
      error: () => {},
    });

    this.route.queryParams.subscribe((params) => {
      this.selectedCategory = params['category'] || '';
      this.search = params['search'] || '';
      this.featuredOnly = params['isFeatured'] === 'true';
      this.fetchProducts(1);
    });
  }

  selectCategory(catId: string): void {
    this.selectedCategory = catId;
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        category: catId || null,
        search: this.search || null,
        isFeatured: this.featuredOnly ? 'true' : null,
      },
      queryParamsHandling: 'merge',
    });
  }

  applyFilters(targetPage = 1): void {
    this.fetchProducts(targetPage);
  }

  resetFilters(): void {
    this.selectedCategory = '';
    this.search = '';
    this.inStockOnly = false;
    this.featuredOnly = false;
    this.minPrice = '';
    this.maxPrice = '';
    this.router.navigate(['/shop']);
    this.fetchProducts(1);
  }

  private fetchProducts(targetPage: number): void {
    this.loading.set(true);
    this.productService
      .getAllProducts({
        category: this.selectedCategory || undefined,
        search: this.search.trim() || undefined,
        minPrice: this.minPrice,
        maxPrice: this.maxPrice,
        isFeatured: this.featuredOnly ? true : undefined,
        inStock: this.inStockOnly ? true : undefined,
        page: targetPage,
        limit: 12,
      })
      .subscribe({
        next: (res) => {
          this.products.set(res.products || []);
          this.total.set(res.total || 0);
          this.page.set(res.page || 1);
          this.pages.set(res.pages || 1);
          this.loading.set(false);
        },
        error: () => this.loading.set(false),
      });
  }
}
