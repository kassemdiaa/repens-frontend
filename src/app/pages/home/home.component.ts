import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { Category, Product } from '../../core/models/api.models';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <!-- Full-Bleed Hero Banner -->
    <section class="hero-section">
      <div class="hero-bg">
        @if (heroImage()) {
          <img [src]="heroImage()" alt="Repens New Season Collection" class="hero-photo" />
        } @else {
          <div class="hero-studio-art">
            <div class="studio-monogram">REPENS</div>
          </div>
        }
        <div class="hero-gradient-overlay"></div>
      </div>

      <div class="container hero-content">
        <h1 class="hero-headline">
          SAME ENERGY.<br />NEW SEASON.
        </h1>
        <div class="hero-cta-row">
          <a routerLink="/shop" class="btn-pill btn-forest">Shop Collection</a>
          <a routerLink="/shop" [queryParams]="{ isFeatured: true }" class="btn-pill btn-white">
            Featured Drops
          </a>
        </div>
      </div>
    </section>

    <!-- Shop by Category Carousel -->
    <section class="category-section container">
      <div class="category-split">
        <div class="category-intro">
          <h2>BOLD LOOKS FOR EVERY UNIQUE MOMENT</h2>
          <p>
            Express yourself confidently with bold styles designed to elevate every unique
            moment in your fashion journey.
          </p>
          <div class="carousel-nav">
            <button type="button" class="circle-arrow-btn" (click)="shiftCategories(-1)" aria-label="Previous categories">
              ←
            </button>
            <button type="button" class="circle-arrow-btn" (click)="shiftCategories(1)" aria-label="Next categories">
              →
            </button>
          </div>
        </div>

        <div class="category-strip">
          @for (cat of visibleCategories(); track cat._id) {
            <a [routerLink]="['/shop']" [queryParams]="{ category: cat._id }" class="category-card">
              @if (cat.image?.url) {
                <img [src]="cat.image?.url" [alt]="cat.name" />
              } @else {
                <div class="cat-fallback">
                  <span>{{ cat.name.slice(0, 2).toUpperCase() }}</span>
                </div>
              }
              <div class="cat-overlay"></div>
              <span class="cat-label">{{ cat.name }}</span>
            </a>
          }
          @if (categories().length === 0) {
            <a routerLink="/shop" class="category-card">
              <div class="cat-fallback"><span>ALL</span></div>
              <div class="cat-overlay"></div>
              <span class="cat-label">All Collections</span>
            </a>
          }
        </div>
      </div>
    </section>

    <!-- 5. Editorial Showcase Banner ("DROP IN BOLD WAVES") -->
    <section class="waves-section">
      <div class="waves-stripes" aria-hidden="true">
        <span></span><span></span><span></span><span></span><span></span><span></span>
      </div>
      <div class="waves-frame">
        @if (showcaseThumb()) {
          <a [routerLink]="['/product', showcaseProductId()]" class="floating-thumb">
            <img [src]="showcaseThumb()" alt="Featured drop" />
          </a>
        }
        <div class="waves-center">
          <div class="waves-kicker">DROP IN</div>
          <div class="waves-highlight">BOLD WAVES</div>
          <p>Repens' new wave of streetwear. Clean, bold, and made for everyday movement.</p>
          <a routerLink="/shop" class="btn-pill btn-white">SHOP ALL COLLECTIONS</a>
        </div>
      </div>
    </section>

    <!-- Statement Banner -->
    <section class="statement-band">
      <div class="container">
        <h2>
          EACH PIECE IS THOUGHTFULLY DESIGNED TO HELP YOU MIX, MATCH, AND EXPRESS YOUR UNIQUE STYLE WITH CONFIDENCE.
        </h2>
      </div>
    </section>

  `,
  styles: [`
    /* Hero */
    .hero-section {
      position: relative;
      height: 82vh;
      min-height: 540px;
      max-height: 780px;
      background-color: #efefef;
      overflow: hidden;
      display: flex;
      align-items: flex-end;
    }

    .hero-bg {
      position: absolute;
      inset: 0;
    }

    .hero-photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center 20%;
    }

    .hero-studio-art {
      width: 100%;
      height: 100%;
      background: radial-gradient(circle at 60% 35%, #ffffff 0%, #e4e6e3 65%, #d6dbd6 100%);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .studio-monogram {
      font-family: var(--font-accent);
      font-size: clamp(6rem, 18vw, 15rem);
      color: rgba(153, 27, 27, 0.08);
      letter-spacing: 0.06em;
      user-select: none;
    }

    .hero-gradient-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, rgba(255, 255, 255, 0) 45%, rgba(242, 244, 242, 0.85) 100%);
    }

    .hero-content {
      position: relative;
      z-index: 2;
      padding-bottom: 56px;
    }

    .hero-headline {
      font-size: clamp(2.4rem, 5vw, 4.1rem);
      color: var(--emerald);
      text-transform: uppercase;
      letter-spacing: -0.01em;
      margin-bottom: 22px;
      text-shadow: 0 2px 14px rgba(255, 255, 255, 0.7);
    }

    .hero-cta-row {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    /* 4. Category Carousel */
    .category-section {
      padding-top: 64px;
      padding-bottom: 64px;
    }

    .category-split {
      display: grid;
      grid-template-columns: 360px 1fr;
      gap: 36px;
      align-items: center;
    }

    @media (max-width: 1024px) {
      .category-split {
        grid-template-columns: 1fr;
      }
    }

    .category-intro h2 {
      font-size: 2.1rem;
      color: var(--forest);
      text-transform: uppercase;
      margin-bottom: 14px;
    }

    .category-intro p {
      font-size: 0.9rem;
      color: var(--text-muted);
      margin: 0 0 22px;
    }

    .carousel-nav {
      display: flex;
      gap: 10px;
    }

    .category-strip {
      display: grid;
      grid-template-columns: repeat(4, minmax(0, 1fr));
      gap: 14px;
    }

    @media (max-width: 768px) {
      .category-strip {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    .category-card {
      position: relative;
      border-radius: 16px;
      overflow: hidden;
      aspect-ratio: 3 / 4;
      background: var(--surface-gray);
      display: block;
    }

    .category-card img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      transition: transform 0.35s ease;
    }

    .category-card:hover img {
      transform: scale(1.06);
    }

    .cat-fallback {
      width: 100%;
      height: 100%;
      background: linear-gradient(145deg, #fef2f2 0%, #fecaca 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: var(--font-accent);
      font-size: 3rem;
      color: var(--forest);
    }

    .cat-overlay {
      position: absolute;
      inset: 0;
      background: linear-gradient(180deg, transparent 50%, rgba(127, 29, 29, 0.62) 100%);
    }

    .cat-label {
      position: absolute;
      left: 16px;
      bottom: 14px;
      z-index: 2;
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 1.15rem;
      color: var(--white);
      text-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
    }

    /* 5. Editorial Waves Showcase */
    .waves-section {
      position: relative;
      background-color: var(--forest);
      padding: 40px 24px;
      overflow: hidden;
    }

    .waves-stripes {
      position: absolute;
      inset: -40px 30%;
      display: flex;
      gap: 18px;
      transform: skewX(-18deg);
      pointer-events: none;
      opacity: 0.32;
    }

    .waves-stripes span {
      flex: 1;
      height: 130%;
    }

    .waves-stripes span:nth-child(odd) {
      background: var(--emerald);
    }

    .waves-stripes span:nth-child(even) {
      background: var(--white);
    }

    .waves-frame {
      position: relative;
      z-index: 2;
      max-width: 1340px;
      margin: 0 auto;
      border: 1px solid rgba(255, 255, 255, 0.55);
      min-height: 440px;
      padding: 40px 28px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .floating-thumb {
      position: absolute;
      top: 24px;
      left: 10%;
      width: 140px;
      height: 175px;
      background: var(--white);
      box-shadow: 0 14px 32px rgba(0, 0, 0, 0.35);
      overflow: hidden;
    }

    @media (max-width: 768px) {
      .floating-thumb {
        display: none;
      }
    }

    .floating-thumb img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .waves-center {
      text-align: center;
      color: var(--white);
      max-width: 640px;
      background: radial-gradient(circle, rgba(127, 29, 29, 0.9) 0%, rgba(127, 29, 29, 0.58) 70%, transparent 100%);
      padding: 28px 36px;
      border-radius: 20px;
    }

    .waves-kicker {
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: clamp(2rem, 4vw, 3.2rem);
      line-height: 1;
      margin-bottom: 6px;
    }

    .waves-highlight {
      display: inline-block;
      background-color: var(--lime);
      color: var(--white);
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: clamp(2.4rem, 5vw, 4rem);
      padding: 4px 26px;
      transform: rotate(-1.2deg);
      margin-bottom: 18px;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.25);
    }

    .waves-center p {
      font-size: 0.95rem;
      margin: 0 0 24px;
      color: rgba(255, 255, 255, 0.92);
    }

    /* Statement */
    .statement-band {
      background-color: var(--forest);
      color: var(--white);
      padding: 64px 0;
      text-align: center;
    }

    .statement-band h2 {
      font-size: clamp(1.4rem, 3vw, 2.4rem);
      line-height: 1.2;
      max-width: 1020px;
      margin: 0 auto;
    }

  `],
})
export class HomeComponent implements OnInit {
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);

  readonly categories = signal<Category[]>([]);
  readonly newArrivals = signal<Product[]>([]);
  readonly featuredProducts = signal<Product[]>([]);

  readonly catOffset = signal(0);

  readonly visibleCategories = computed(() => {
    const list = this.categories();
    if (list.length <= 4) return list;
    const out: Category[] = [];
    for (let i = 0; i < 4; i++) {
      out.push(list[(this.catOffset() + i) % list.length]);
    }
    return out;
  });

  readonly heroImage = computed(() => {
    const f = this.featuredProducts()[0] || this.newArrivals()[0];
    return f?.images?.[0]?.url || '';
  });

  readonly showcaseThumb = computed(() => {
    const p = this.featuredProducts()[1] || this.featuredProducts()[0] || this.newArrivals()[0];
    return p?.images?.[0]?.url || '';
  });

  readonly showcaseProductId = computed(() => {
    const p = this.featuredProducts()[1] || this.featuredProducts()[0] || this.newArrivals()[0];
    return p?._id || '';
  });

  ngOnInit(): void {
    this.categoryService.getAllCategories(true).subscribe({
      next: (res) => this.categories.set(res.categories || []),
      error: () => {},
    });

    this.productService.getAllProducts({ sort: '-createdAt', limit: 15 }).subscribe({
      next: (res) => this.newArrivals.set(res.products || []),
      error: () => {},
    });

    this.productService.getAllProducts({ isFeatured: true, limit: 15 }).subscribe({
      next: (res) => this.featuredProducts.set(res.products || []),
      error: () => {},
    });
  }

  shiftCategories(delta: number): void {
    const len = this.categories().length;
    if (len <= 4) return;
    this.catOffset.update((v) => (v + delta + len) % len);
  }
}
