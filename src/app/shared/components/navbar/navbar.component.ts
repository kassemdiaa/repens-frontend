import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { CartService } from '../../../core/services/cart.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/api.models';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <header class="site-header">
      <div class="header-inner container">
        <!-- Mobile Hamburger -->
        <button
          type="button"
          class="mobile-toggle"
          aria-label="Open navigation menu"
          (click)="mobileOpen.set(!mobileOpen())"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>

        <!-- Left Navigation -->
        <nav class="left-nav" aria-label="Primary navigation">
          <a routerLink="/" routerLinkActive="active-link" [routerLinkActiveOptions]="{ exact: true }">
            Home
          </a>

          <a routerLink="/shop" routerLinkActive="active-link">Shop</a>

          <a routerLink="/policies" routerLinkActive="active-link">Our Policies</a>

          @if (authService.isAdmin()) {
            <a routerLink="/admin" routerLinkActive="active-admin" class="admin-nav-pill">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
                <rect x="3" y="3" width="7" height="9" rx="1" />
                <rect x="14" y="3" width="7" height="5" rx="1" />
                <rect x="14" y="12" width="7" height="9" rx="1" />
                <rect x="3" y="16" width="7" height="5" rx="1" />
              </svg>
              Admin Dashboard
            </a>
          }
        </nav>

        <!-- Center Brand Logo (WebP) -->
        <a routerLink="/" class="brand-logo" aria-label="Repens Store Home">
          <img src="/logo.webp" alt="Repens Logo" class="brand-logo-img" />
          <span class="brand-text-col">
            <span class="logo-word">REPENS</span>
            <span class="logo-bottom">CASUAL WEAR</span>
          </span>
        </a>

        <!-- Right Utility Icons -->
        <div class="right-utils">
          <button
            type="button"
            class="icon-btn"
            aria-label="Search products"
            (click)="openSearch()"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </button>

          <a
            [routerLink]="authService.isAuthenticated() ? '/account' : '/auth/login'"
            class="icon-btn account-btn"
            [title]="authService.isAuthenticated() ? (authService.user()?.name || 'My Account') : 'Sign In'"
            aria-label="Account"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
              <circle cx="12" cy="7" r="4" />
            </svg>
            @if (authService.isAuthenticated()) {
              <span class="online-dot"></span>
            }
          </a>

          <button
            type="button"
            class="icon-btn bag-btn"
            aria-label="Open shopping bag"
            (click)="openBag()"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span class="bag-badge">{{ cartService.totalItems() }}</span>
          </button>
        </div>
      </div>

      <!-- Mobile Drawer -->
      @if (mobileOpen()) {
        <div class="mobile-drawer">
          <a routerLink="/" (click)="mobileOpen.set(false)">Home</a>
          <a routerLink="/shop" (click)="mobileOpen.set(false)">Shop All</a>
          @for (cat of categories(); track cat._id) {
            <a
              class="mobile-sub"
              [routerLink]="['/shop']"
              [queryParams]="{ category: cat._id }"
              (click)="mobileOpen.set(false)"
            >
              {{ cat.name }}
            </a>
          }
          <a routerLink="/policies" (click)="mobileOpen.set(false)">Our Policies</a>
          @if (authService.isAdmin()) {
            <a routerLink="/admin" class="mobile-admin" (click)="mobileOpen.set(false)">
              Admin Dashboard
            </a>
          }
        </div>
      }
    </header>

    <!-- Search Drawer Overlay (Matching Emerald Search Modal) -->
    @if (searchOpen()) {
      <div class="search-backdrop" (click)="searchOpen.set(false)">
        <div class="search-modal" (click)="$event.stopPropagation()">
          <form class="search-top-row" (ngSubmit)="submitSearch()">
            <span class="search-circle-icon">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
              </svg>
            </span>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              name="searchQuery"
              placeholder="Search for products, categories and styles..."
              autofocus
            />
            <button type="button" class="btn-pill btn-forest close-search-btn" (click)="searchOpen.set(false)">
              Close
            </button>
          </form>
        </div>
      </div>
    }
  `,
  styles: [`
    :host {
      position: sticky;
      top: 0;
      z-index: 1000;
      display: block;
    }

    .site-header {
      background-color: var(--white);
      border-bottom: 1px solid var(--surface-bar);
      color: var(--forest);
    }

    .header-inner {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: center;
      min-height: 74px;
      gap: 16px;
    }

    .mobile-toggle {
      display: none;
      border: none;
      background: transparent;
      color: var(--forest);
      padding: 6px;
      justify-self: start;
    }

    .left-nav {
      display: flex;
      align-items: center;
      gap: 22px;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .left-nav a {
      color: var(--forest);
      transition: color 0.18s ease;
      white-space: nowrap;
      padding: 6px 0;
      display: inline-flex;
      align-items: center;
      gap: 4px;
    }

    .left-nav a:hover,
    .active-link {
      color: var(--emerald) !important;
    }

    .admin-nav-pill {
      display: inline-flex !important;
      align-items: center;
      gap: 6px;
      background-color: var(--black) !important;
      color: var(--white) !important;
      border: 1.5px solid var(--emerald);
      padding: 6px 14px !important;
      border-radius: 100px;
      font-family: var(--font-heading);
      font-weight: 700 !important;
      font-size: 0.78rem !important;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      transition: background-color 0.2s ease, transform 0.15s ease;
    }

    .admin-nav-pill:hover,
    .active-admin {
      background-color: var(--emerald) !important;
      color: var(--white) !important;
      transform: translateY(-1px);
    }

    /* Center Brand Logo with WebP Mark */
    .brand-logo {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      line-height: 1;
      user-select: none;
    }

    .brand-logo-img {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      object-fit: cover;
      background-color: var(--black);
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      flex-shrink: 0;
    }

    .brand-text-col {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
    }

    .logo-word {
      font-family: var(--font-accent);
      font-size: 1.45rem;
      letter-spacing: 0.06em;
      line-height: 1;
      color: var(--forest);
    }

    .logo-bottom {
      font-size: 0.52rem;
      font-weight: 700;
      letter-spacing: 0.16em;
      color: var(--emerald);
      margin-top: 2px;
    }

    .right-utils {
      display: flex;
      align-items: center;
      justify-content: flex-end;
      gap: 16px;
    }

    .icon-btn {
      position: relative;
      background: transparent;
      border: none;
      color: var(--emerald);
      padding: 6px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: color 0.18s ease, transform 0.18s ease;
    }

    .icon-btn:hover {
      color: var(--forest);
      transform: translateY(-1px);
    }

    .online-dot {
      position: absolute;
      bottom: 4px;
      right: 4px;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: var(--lime);
      border: 1.5px solid var(--forest);
    }

    .bag-badge {
      position: absolute;
      top: -2px;
      right: -4px;
      min-width: 19px;
      height: 19px;
      padding: 0 5px;
      border-radius: 50%;
      background-color: var(--emerald);
      color: var(--white);
      font-size: 0.68rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .mobile-drawer {
      display: none;
    }

    @media (max-width: 960px) {
      .left-nav {
        display: none;
      }

      .mobile-toggle {
        display: inline-flex;
      }

      .mobile-drawer {
        display: flex;
        flex-direction: column;
        padding: 14px 20px 20px;
        background: var(--white);
        border-top: 1px solid var(--border-light);
        gap: 10px;
      }

      .mobile-drawer a {
        font-weight: 600;
        color: var(--forest);
        padding: 6px 0;
      }

      .mobile-sub {
        padding-left: 16px !important;
        font-weight: 400 !important;
        font-size: 0.9rem;
        color: var(--text-dark) !important;
      }

      .mobile-admin {
        background: var(--black);
        color: var(--white) !important;
        border: 1.5px solid var(--emerald);
        padding: 10px 14px !important;
        border-radius: 8px;
        text-align: center;
        font-family: var(--font-heading);
        text-transform: uppercase;
      }
    }

    /* Search Drawer Modal */
    .search-backdrop {
      position: fixed;
      inset: 0;
      z-index: 1300;
      background: rgba(0, 0, 0, 0.55);
      backdrop-filter: blur(5px);
      display: flex;
      justify-content: flex-end;
      align-items: flex-start;
      padding: 14px 24px;
    }

    .search-modal {
      width: 100%;
      max-width: 960px;
      background: var(--white);
      border-radius: 14px;
      padding: 18px 24px;
      box-shadow: 0 20px 50px rgba(0, 0, 0, 0.25);
    }

    .search-top-row {
      display: flex;
      align-items: center;
      gap: 14px;
    }

    .search-circle-icon {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 1px solid var(--forest);
      color: var(--forest);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .search-top-row input {
      flex: 1;
      border: none;
      outline: none;
      font-family: var(--font-body);
      font-size: 1rem;
      color: var(--text-dark);
    }

    .close-search-btn {
      padding: 10px 22px;
      font-size: 0.8rem;
    }
  `],
})
export class NavbarComponent implements OnInit {
  readonly authService = inject(AuthService);
  readonly cartService = inject(CartService);
  private readonly categoryService = inject(CategoryService);
  readonly router = inject(Router);

  readonly categories = signal<Category[]>([]);
  readonly mobileOpen = signal(false);
  readonly searchOpen = signal(false);
  searchQuery = '';

  ngOnInit(): void {
    this.categoryService.getAllCategories(true).subscribe({
      next: (res) => this.categories.set(res.categories || []),
      error: () => {},
    });

    if (this.authService.isAuthenticated()) {
      this.cartService.loadCart().subscribe({ error: () => {} });
    }
  }

  openSearch(): void {
    this.searchOpen.set(true);
  }

  openBag(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/cart']);
      return;
    }
    this.cartService.loadCart().subscribe({ error: () => {} });
    this.cartService.openDrawer();
  }

  submitSearch(): void {
    const trimmed = this.searchQuery.trim();
    if (!trimmed) {
      this.goAllShop();
      return;
    }
    this.searchOpen.set(false);
    this.router.navigate(['/shop'], { queryParams: { search: trimmed } });
  }

  goAllShop(): void {
    this.searchOpen.set(false);
    this.router.navigate(['/shop']);
  }
}
