import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { CategoryService } from '../../core/services/category.service';
import { ProductService } from '../../core/services/product.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import {
  Category,
  Order,
  OrderStatus,
  PaymentStatus,
  Product,
  User,
} from '../../core/models/api.models';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="admin-hero">
      <div class="container admin-hero-inner">
        <div>
          <span class="admin-pill">ADMIN CONTROL CENTER</span>
          <h1>Repens Admin Dashboard</h1>
          <p>Manage products, categories, COD orders, bestsellers, and user roles.</p>
        </div>
        <a routerLink="/shop" class="btn-pill btn-white">View Live Store</a>
      </div>
    </div>

    <div class="container admin-wrap">
      <!-- Tab Bar -->
      <div class="admin-tabs">
        <button [class.active]="tab() === 'overview'" (click)="tab.set('overview')">
          Overview &amp; Bestsellers
        </button>
        <button [class.active]="tab() === 'products'" (click)="tab.set('products')">
          Products ({{ totalProducts() }})
        </button>
        <button [class.active]="tab() === 'categories'" (click)="tab.set('categories')">
          Categories ({{ categories().length }})
        </button>
        <button [class.active]="tab() === 'orders'" (click)="tab.set('orders')">
          Orders ({{ totalOrders() }})
        </button>
        <button [class.active]="tab() === 'users'" (click)="tab.set('users')">
          Users &amp; Roles ({{ totalUsers() }})
        </button>
      </div>

      <!-- 1. OVERVIEW & BESTSELLERS -->
      @if (tab() === 'overview') {
        <div class="kpi-grid">
          <div class="kpi-card">
            <span>Total Products</span>
            <strong>{{ totalProducts() }}</strong>
          </div>
          <div class="kpi-card">
            <span>Categories</span>
            <strong>{{ categories().length }}</strong>
          </div>
          <div class="kpi-card">
            <span>Total Orders</span>
            <strong>{{ totalOrders() }}</strong>
          </div>
        </div>

        <section class="panel">
          <div class="panel-head">
            <h2>Bestsellers Leaderboard</h2>
            <button type="button" class="btn-pill btn-outline sm" (click)="loadBestsellers()">Refresh</button>
          </div>

          @if (bestsellers().length === 0) {
            <p class="empty-msg">No product sales recorded yet.</p>
          } @else {
            <div class="table-scroll">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Category</th>
                    <th>Price</th>
                    <th>Stock</th>
                    <th>Sold</th>
                  </tr>
                </thead>
                <tbody>
                  @for (p of bestsellers(); track p._id; let i = $index) {
                    <tr>
                      <td><strong>{{ i + 1 }}</strong></td>
                      <td class="prod-cell">
                        @if (p.images[0]?.url) {
                          <img [src]="p.images[0].url" [alt]="p.name" class="mini-img" />
                        }
                        <span>{{ p.name }}</span>
                      </td>
                      <td>{{ categoryNameOf(p) }}</td>
                      <td>LE {{ (p.discountPrice && p.discountPrice < p.price ? p.discountPrice : p.price) | number:'1.2-2' }}</td>
                      <td>{{ p.stock }}</td>
                      <td><span class="sold-badge">{{ p.sold }}</span></td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </section>
      }

      <!-- 2. PRODUCTS -->
      @if (tab() === 'products') {
        <section class="panel">
          <div class="panel-head">
            <h2>Products Management</h2>
            <button type="button" class="btn-pill btn-forest sm" (click)="openNewProduct()">
              + Add Product
            </button>
          </div>

          @if (productFormOpen()) {
            <form class="editor-card" (ngSubmit)="saveProduct()">
              <div class="editor-head">
                <h3>{{ editingProductId ? 'Edit Product' : 'New Product' }}</h3>
                <button type="button" class="close-x" (click)="productFormOpen.set(false)">✕</button>
              </div>

              <div class="form-grid-2">
                <div class="field">
                  <label>Product Name *</label>
                  <input class="form-input" [(ngModel)]="prodForm.name" name="pName" required />
                </div>

                <div class="field">
                  <label>Category *</label>
                  <select class="form-input" [(ngModel)]="prodForm.category" name="pCat" required>
                    <option value="">Select category...</option>
                    @for (c of categories(); track c._id) {
                      <option [value]="c._id">{{ c.name }}</option>
                    }
                  </select>
                </div>

                <div class="field">
                  <label>Price (LE) *</label>
                  <input type="number" class="form-input" [(ngModel)]="prodForm.price" name="pPrice" min="0" step="0.01" required />
                </div>

                <div class="field">
                  <label>Discount Price (LE, optional)</label>
                  <input type="number" class="form-input" [(ngModel)]="prodForm.discountPrice" name="pDisc" min="0" step="0.01" />
                </div>

                <div class="field">
                  <label>Stock Quantity *</label>
                  <input type="number" class="form-input" [(ngModel)]="prodForm.stock" name="pStock" min="0" required />
                </div>

                <div class="field">
                  <label>Sizes (comma-separated, e.g. M, L, XL)</label>
                  <input class="form-input" [(ngModel)]="prodForm.sizes" name="pSizes" placeholder="M, L, XL, XXL" />
                </div>

                <div class="field">
                  <label>Colors (comma-separated, e.g. Black, White)</label>
                  <input class="form-input" [(ngModel)]="prodForm.colors" name="pColors" placeholder="Black, Gray" />
                </div>

                <div class="field">
                  <label>Product Images (up to 5)</label>
                  <input type="file" multiple accept="image/*" (change)="onProductFiles($event)" class="form-input" />
                </div>
              </div>

              <div class="field">
                <label>Description *</label>
                <textarea rows="3" class="form-input" [(ngModel)]="prodForm.description" name="pDesc" required></textarea>
              </div>

              <div class="checks-row">
                <label><input type="checkbox" [(ngModel)]="prodForm.isFeatured" name="pFeat" /> Featured</label>
                <label><input type="checkbox" [(ngModel)]="prodForm.isActive" name="pAct" /> Active</label>
                @if (editingProductId) {
                  <label><input type="checkbox" [(ngModel)]="prodForm.replaceImages" name="pRep" /> Replace existing images on upload</label>
                }
              </div>

              @if (editingProductImages.length > 0) {
                <div class="existing-imgs">
                  <span class="sub-lbl">Existing images (click to toggle removal):</span>
                  <div class="img-chip-row">
                    @for (img of editingProductImages; track img.publicId) {
                      <button
                        type="button"
                        class="img-toggle"
                        [class.marked]="removeImageIds.includes(img.publicId)"
                        (click)="toggleRemoveImage(img.publicId)"
                      >
                        <img [src]="img.url" alt="Existing product" />
                        <span>{{ removeImageIds.includes(img.publicId) ? 'Remove' : 'Keep' }}</span>
                      </button>
                    }
                  </div>
                </div>
              }

              <div class="editor-actions">
                <button type="submit" class="btn-pill btn-forest" [disabled]="savingProduct()">
                  {{ savingProduct() ? 'Saving...' : (editingProductId ? 'Update Product' : 'Create Product') }}
                </button>
                <button type="button" class="btn-pill btn-outline" (click)="productFormOpen.set(false)">Cancel</button>
              </div>
            </form>
          }

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Sold</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (p of products(); track p._id) {
                  <tr>
                    <td class="prod-cell">
                      @if (p.images[0]?.url) {
                        <img [src]="p.images[0].url" [alt]="p.name" class="mini-img" />
                      }
                      <div>
                        <strong>{{ p.name }}</strong>
                        @if (p.isFeatured) { <span class="feat-tag">Featured</span> }
                      </div>
                    </td>
                    <td>{{ categoryNameOf(p) }}</td>
                    <td>
                      LE {{ p.price | number:'1.2-2' }}
                      @if (p.discountPrice && p.discountPrice < p.price) {
                        <div class="disc-sub">Sale: LE {{ p.discountPrice | number:'1.2-2' }}</div>
                      }
                    </td>
                    <td>{{ p.stock }}</td>
                    <td>{{ p.sold }}</td>
                    <td>
                      <span class="status-pill" [class.status-delivered]="p.isActive" [class.status-cancelled]="!p.isActive">
                        {{ p.isActive ? 'Active' : 'Hidden' }}
                      </span>
                    </td>
                    <td class="act-cell">
                      <button type="button" class="tbl-btn" (click)="editProduct(p)">Edit</button>
                      <button type="button" class="tbl-btn danger" (click)="deleteProduct(p)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- 3. CATEGORIES -->
      @if (tab() === 'categories') {
        <section class="panel">
          <div class="panel-head">
            <h2>Categories Management</h2>
            <button type="button" class="btn-pill btn-forest sm" (click)="openNewCategory()">
              + Add Category
            </button>
          </div>

          @if (categoryFormOpen()) {
            <form class="editor-card" (ngSubmit)="saveCategory()">
              <div class="editor-head">
                <h3>{{ editingCategoryId ? 'Edit Category' : 'New Category' }}</h3>
                <button type="button" class="close-x" (click)="categoryFormOpen.set(false)">✕</button>
              </div>

              <div class="form-grid-2">
                <div class="field">
                  <label>Category Name *</label>
                  <input class="form-input" [(ngModel)]="catForm.name" name="cName" required />
                </div>
                <div class="field">
                  <label>Category Image (optional)</label>
                  <input type="file" accept="image/*" (change)="onCategoryFile($event)" class="form-input" />
                </div>
              </div>

              <div class="field">
                <label>Description</label>
                <textarea rows="2" class="form-input" [(ngModel)]="catForm.description" name="cDesc"></textarea>
              </div>

              <div class="checks-row">
                <label><input type="checkbox" [(ngModel)]="catForm.isActive" name="cAct" /> Active</label>
              </div>

              <div class="editor-actions">
                <button type="submit" class="btn-pill btn-forest" [disabled]="savingCategory()">
                  {{ savingCategory() ? 'Saving...' : (editingCategoryId ? 'Update Category' : 'Create Category') }}
                </button>
                <button type="button" class="btn-pill btn-outline" (click)="categoryFormOpen.set(false)">Cancel</button>
              </div>
            </form>
          }

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Slug</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (c of categories(); track c._id) {
                  <tr>
                    <td class="prod-cell">
                      @if (c.image?.url) {
                        <img [src]="c.image?.url" [alt]="c.name" class="mini-img" />
                      }
                      <strong>{{ c.name }}</strong>
                    </td>
                    <td><code>{{ c.slug }}</code></td>
                    <td>{{ c.description || '—' }}</td>
                    <td>
                      <span class="status-pill" [class.status-delivered]="c.isActive" [class.status-cancelled]="!c.isActive">
                        {{ c.isActive ? 'Active' : 'Hidden' }}
                      </span>
                    </td>
                    <td class="act-cell">
                      <button type="button" class="tbl-btn" (click)="editCategory(c)">Edit</button>
                      <button type="button" class="tbl-btn danger" (click)="deleteCategory(c)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- 4. ORDERS -->
      @if (tab() === 'orders') {
        <section class="panel">
          <div class="panel-head">
            <h2>Orders Management (COD)</h2>
            <div class="order-filters">
              <select [(ngModel)]="orderStatusFilter" (ngModelChange)="loadOrders()" class="filter-sel">
                <option value="">All statuses</option>
                <option value="pending">Pending</option>
                <option value="confirmed">Confirmed</option>
                <option value="shipped">Shipped</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
              <input
                class="filter-input"
                [(ngModel)]="orderUserFilter"
                placeholder="Filter by User ID..."
                (keyup.enter)="filterOrdersByUser()"
              />
              @if (orderUserFilter) {
                <button type="button" class="tbl-btn" (click)="clearUserOrderFilter()">Clear</button>
              }
            </div>
          </div>

          <div class="table-scroll">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
                  <th>Total</th>
                  <th>Order Status</th>
                  <th>Payment (COD)</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (o of orders(); track o._id) {
                  <tr>
                    <td>
                      <a [routerLink]="['/orders', o._id]" class="ord-link">
                        #{{ o._id.slice(-8).toUpperCase() }}
                      </a>
                      <div class="disc-sub">{{ o.createdAt | date:'short' }}</div>
                    </td>
                    <td>
                      <div><strong>{{ orderUserName(o) }}</strong></div>
                      <div class="disc-sub">{{ orderUserEmail(o) }}</div>
                    </td>
                    <td><strong>LE {{ o.totalPrice | number:'1.2-2' }}</strong></td>
                    <td>
                      <select
                        [ngModel]="o.orderStatus"
                        (ngModelChange)="updateOrderStatus(o._id, $event, undefined)"
                        class="status-sel"
                      >
                        <option value="pending">pending</option>
                        <option value="confirmed">confirmed</option>
                        <option value="shipped">shipped</option>
                        <option value="delivered">delivered</option>
                        <option value="cancelled">cancelled</option>
                      </select>
                    </td>
                    <td>
                      <select
                        [ngModel]="o.paymentStatus"
                        (ngModelChange)="updateOrderStatus(o._id, undefined, $event)"
                        class="status-sel"
                      >
                        <option value="pending">pending</option>
                        <option value="paid">paid</option>
                      </select>
                    </td>
                    <td class="act-cell">
                      <a [routerLink]="['/orders', o._id]" class="tbl-btn">View</a>
                      <button type="button" class="tbl-btn danger" (click)="deleteOrder(o._id)">Delete</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>
      }

      <!-- 5. USERS & ROLES -->
      @if (tab() === 'users') {
        <div class="users-grid">
          <section class="panel">
            <h2>Create Verified User</h2>
            <p class="panel-sub">Bypass OTP and create an immediately verified user or admin.</p>

            <form (ngSubmit)="createVerifiedUser()">
              <div class="field">
                <label>Full Name *</label>
                <input class="form-input" [(ngModel)]="userForm.name" name="uName" required />
              </div>
              <div class="field">
                <label>Email *</label>
                <input type="email" class="form-input" [(ngModel)]="userForm.email" name="uEmail" required />
              </div>
              <div class="field">
                <label>Password (min 6 chars) *</label>
                <input type="password" class="form-input" [(ngModel)]="userForm.password" name="uPass" minlength="6" required />
              </div>
              <div class="form-grid-2">
                <div class="field">
                  <label>Phone</label>
                  <input class="form-input" [(ngModel)]="userForm.phone" name="uPhone" />
                </div>
                <div class="field">
                  <label>Role</label>
                  <select class="form-input" [(ngModel)]="userForm.role" name="uRole">
                    <option value="user">user</option>
                    <option value="admin">admin</option>
                  </select>
                </div>
              </div>

              <button type="submit" class="btn-pill btn-forest" [disabled]="creatingUser()">
                {{ creatingUser() ? 'Creating...' : 'Create Verified User' }}
              </button>
            </form>
          </section>

          <section class="panel">
            <div class="panel-head">
              <div>
                <h2>All Users ({{ totalUsers() }})</h2>
                <p class="panel-sub">Browse all registered users and upgrade or downgrade any user role.</p>
              </div>
              <div class="order-filters">
                <input
                  class="filter-input"
                  [(ngModel)]="userSearch"
                  placeholder="Search name, email, phone..."
                  (keyup.enter)="loadUsers(1)"
                />
                <select [(ngModel)]="userRoleFilter" (ngModelChange)="loadUsers(1)" class="filter-sel">
                  <option value="">All roles</option>
                  <option value="user">user</option>
                  <option value="admin">admin</option>
                </select>
                <button type="button" class="tbl-btn" (click)="loadUsers(1)">Search</button>
              </div>
            </div>

            @if (loadingUsers()) {
              <p class="empty-msg">Loading users...</p>
            } @else if (users().length === 0) {
              <p class="empty-msg">No users matched your search.</p>
            } @else {
              <div class="table-scroll">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Phone</th>
                      <th>Status</th>
                      <th>Role</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    @for (u of users(); track userIdOf(u)) {
                      <tr>
                        <td>
                          <strong>{{ u.name }}</strong>
                          <div class="disc-sub">{{ u.email }}</div>
                        </td>
                        <td>{{ u.phone || '—' }}</td>
                        <td>
                          <span class="status-pill" [class.status-delivered]="u.isVerified" [class.status-pending]="!u.isVerified">
                            {{ u.isVerified ? 'Verified' : 'Unverified' }}
                          </span>
                        </td>
                        <td>
                          <span class="status-pill" [class.status-confirmed]="u.role === 'admin'" [class.status-shipped]="u.role !== 'admin'">
                            {{ u.role }}
                          </span>
                        </td>
                        <td class="act-cell">
                          @if (u.role !== 'admin') {
                            <button type="button" class="tbl-btn" (click)="upgradeUser(userIdOf(u))">
                              Upgrade to Admin
                            </button>
                          } @else {
                            <button
                              type="button"
                              class="tbl-btn danger"
                              [disabled]="isSelfUser(u)"
                              [title]="isSelfUser(u) ? 'You cannot downgrade your own account' : 'Downgrade to user'"
                              (click)="downgradeUser(userIdOf(u))"
                            >
                              {{ isSelfUser(u) ? 'Current Admin' : 'Downgrade to User' }}
                            </button>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              @if (usersPages() > 1) {
                <div class="pagination-bar">
                  <button
                    type="button"
                    class="tbl-btn"
                    [disabled]="usersPage() <= 1"
                    (click)="loadUsers(usersPage() - 1)"
                  >
                    ← Previous
                  </button>
                  <span>Page {{ usersPage() }} of {{ usersPages() }} ({{ totalUsers() }} users)</span>
                  <button
                    type="button"
                    class="tbl-btn"
                    [disabled]="usersPage() >= usersPages()"
                    (click)="loadUsers(usersPage() + 1)"
                  >
                    Next →
                  </button>
                </div>
              }
            }
          </section>
        </div>
      }
    </div>
  `,
  styles: [`
    .admin-hero {
      background: var(--forest);
      color: var(--white);
      padding: 40px 0;
    }

    .admin-hero-inner {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 16px;
    }

    .admin-pill {
      display: inline-block;
      background: var(--lime-soft);
      color: var(--forest);
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 0.72rem;
      padding: 4px 12px;
      border-radius: 100px;
      margin-bottom: 10px;
    }

    .admin-hero h1 {
      font-size: 2rem;
      margin-bottom: 6px;
    }

    .admin-hero p {
      margin: 0;
      color: rgba(255, 255, 255, 0.85);
      font-size: 0.9rem;
    }

    .admin-wrap {
      padding-top: 28px;
      padding-bottom: 64px;
    }

    .admin-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 24px;
      border-bottom: 2px solid var(--border-light);
      padding-bottom: 12px;
    }

    .admin-tabs button {
      border: none;
      background: var(--surface-gray);
      color: var(--forest);
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 0.86rem;
      text-transform: uppercase;
      padding: 10px 18px;
      border-radius: 100px;
      transition: all 0.18s ease;
    }

    .admin-tabs button.active {
      background: var(--forest);
      color: var(--white);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      margin-bottom: 24px;
    }

    @media (max-width: 720px) {
      .kpi-grid {
        grid-template-columns: 1fr;
      }
    }

    .kpi-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 22px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .kpi-card span {
      font-size: 0.82rem;
      color: var(--forest);
      font-weight: 600;
    }

    .kpi-card strong {
      font-family: var(--font-heading);
      font-size: 1.7rem;
      color: var(--forest);
    }

    .panel {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 24px;
    }

    .panel-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
      margin-bottom: 20px;
    }

    .panel h2 {
      color: var(--forest);
      font-size: 1.35rem;
    }

    .panel-sub {
      color: var(--text-muted);
      font-size: 0.86rem;
      margin: 4px 0 18px;
    }

    .sm {
      padding: 9px 18px;
      font-size: 0.78rem;
    }

    .table-scroll {
      overflow-x: auto;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
      background: var(--white);
      border-radius: 10px;
      overflow: hidden;
      font-size: 0.86rem;
    }

    .data-table th,
    .data-table td {
      padding: 12px 14px;
      text-align: left;
      border-bottom: 1px solid var(--border-light);
      vertical-align: middle;
    }

    .data-table th {
      background: var(--surface-bar);
      color: var(--forest);
      font-family: var(--font-heading);
      font-size: 0.8rem;
      text-transform: uppercase;
    }

    .prod-cell {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .mini-img {
      width: 42px;
      height: 50px;
      object-fit: cover;
      border-radius: 6px;
      background: var(--surface-gray);
      flex-shrink: 0;
    }

    .sold-badge {
      background: var(--forest);
      color: var(--white);
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 100px;
      font-size: 0.78rem;
    }

    .feat-tag {
      display: inline-block;
      margin-left: 6px;
      background: var(--lime-soft);
      color: var(--forest);
      font-size: 0.68rem;
      font-weight: 700;
      padding: 2px 7px;
      border-radius: 100px;
    }

    .disc-sub {
      font-size: 0.76rem;
      color: var(--text-muted);
    }

    .act-cell {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .tbl-btn {
      border: 1px solid #d1d5db;
      background: var(--white);
      color: var(--forest);
      border-radius: 6px;
      padding: 5px 10px;
      font-size: 0.78rem;
      font-weight: 600;
    }

    .tbl-btn:hover {
      background: var(--forest);
      color: var(--white);
    }

    .tbl-btn.danger {
      color: var(--badge-sale);
      border-color: #fecaca;
    }

    .tbl-btn.danger:hover {
      background: var(--badge-sale);
      color: var(--white);
    }

    .editor-card {
      background: var(--white);
      border: 1.5px solid var(--forest);
      border-radius: 12px;
      padding: 22px;
      margin-bottom: 22px;
    }

    .editor-head {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
    }

    .editor-head h3 {
      color: var(--forest);
    }

    .close-x {
      border: none;
      background: var(--surface-gray);
      width: 30px;
      height: 30px;
      border-radius: 50%;
    }

    .form-grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 14px;
    }

    @media (max-width: 700px) {
      .form-grid-2 {
        grid-template-columns: 1fr;
      }
    }

    .field {
      margin-bottom: 12px;
    }

    .field label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--forest);
      margin-bottom: 5px;
    }

    .checks-row {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
      margin: 12px 0 16px;
      font-size: 0.88rem;
      font-weight: 600;
    }

    .existing-imgs {
      margin-bottom: 16px;
    }

    .sub-lbl {
      display: block;
      font-size: 0.8rem;
      color: var(--text-muted);
      margin-bottom: 8px;
    }

    .img-chip-row {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .img-toggle {
      position: relative;
      padding: 0;
      border: 2px solid var(--forest);
      border-radius: 6px;
      overflow: hidden;
      width: 70px;
      height: 82px;
      background: var(--surface-gray);
    }

    .img-toggle.marked {
      border-color: var(--badge-sale);
      opacity: 0.55;
    }

    .img-toggle img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .img-toggle span {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      background: rgba(0, 0, 0, 0.72);
      color: var(--white);
      font-size: 0.65rem;
      padding: 2px 0;
    }

    .editor-actions {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .order-filters {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
    }

    .filter-sel,
    .filter-input,
    .status-sel {
      padding: 7px 12px;
      border-radius: 8px;
      border: 1px solid #d1d5db;
      background: var(--white);
      font-family: var(--font-body);
      font-size: 0.82rem;
    }

    .ord-link {
      color: var(--forest);
      font-weight: 700;
      text-decoration: underline;
    }

    .users-grid {
      display: grid;
      grid-template-columns: 1fr 1.2fr;
      gap: 20px;
      align-items: start;
    }

    @media (max-width: 900px) {
      .users-grid {
        grid-template-columns: 1fr;
      }
    }

    .role-id-bar {
      display: flex;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 18px;
    }

    .role-id-bar input {
      flex: 1;
      min-width: 190px;
    }

    .empty-msg {
      color: var(--text-muted);
    }

    .pagination-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 12px;
      margin-top: 16px;
      font-size: 0.85rem;
      color: var(--forest);
      font-weight: 600;
    }

    .tbl-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `],
})
export class AdminDashboardComponent implements OnInit {
  private readonly adminService = inject(AdminService);
  private readonly categoryService = inject(CategoryService);
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);

  readonly tab = signal<'overview' | 'products' | 'categories' | 'orders' | 'users'>('overview');

  readonly bestsellers = signal<Product[]>([]);
  readonly products = signal<Product[]>([]);
  readonly totalProducts = signal(0);
  readonly categories = signal<Category[]>([]);
  readonly orders = signal<Order[]>([]);
  readonly totalOrders = signal(0);
  readonly users = signal<User[]>([]);
  readonly totalUsers = signal(0);
  readonly usersPage = signal(1);
  readonly usersPages = signal(1);
  readonly loadingUsers = signal(false);

  // Product editor state
  readonly productFormOpen = signal(false);
  readonly savingProduct = signal(false);
  editingProductId: string | null = null;
  editingProductImages: { url: string; publicId: string }[] = [];
  removeImageIds: string[] = [];
  productFiles: File[] = [];
  prodForm = {
    name: '',
    description: '',
    price: 0,
    discountPrice: '' as string | number,
    category: '',
    stock: 10,
    sizes: '',
    colors: '',
    isFeatured: false,
    isActive: true,
    replaceImages: false,
  };

  // Category editor state
  readonly categoryFormOpen = signal(false);
  readonly savingCategory = signal(false);
  editingCategoryId: string | null = null;
  categoryFile: File | null = null;
  catForm = {
    name: '',
    description: '',
    isActive: true,
  };

  // Order filters
  orderStatusFilter = '';
  orderUserFilter = '';

  // User management
  readonly creatingUser = signal(false);
  userSearch = '';
  userRoleFilter = '';
  userForm = {
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'user' as 'user' | 'admin',
  };

  ngOnInit(): void {
    this.loadBestsellers();
    this.loadProducts();
    this.loadCategories();
    this.loadOrders();
    this.loadUsers(1);
  }

  loadBestsellers(): void {
    this.adminService.getBestsellers(10).subscribe({
      next: (res) => this.bestsellers.set(res.products || []),
      error: () => {},
    });
  }

  loadProducts(): void {
    this.productService.getAllProducts({ activeOnly: false, limit: 50, sort: '-createdAt' }).subscribe({
      next: (res) => {
        this.products.set(res.products || []);
        this.totalProducts.set(res.total || 0);
      },
      error: () => {},
    });
  }

  loadCategories(): void {
    this.categoryService.getAllCategories(false).subscribe({
      next: (res) => this.categories.set(res.categories || []),
      error: () => {},
    });
  }

  loadOrders(): void {
    this.orderService
      .getAllOrders({
        orderStatus: this.orderStatusFilter || undefined,
        limit: 50,
      })
      .subscribe({
        next: (res) => {
          this.orders.set(res.orders || []);
          this.totalOrders.set(res.total ?? res.count ?? 0);
        },
        error: () => {},
      });
  }

  filterOrdersByUser(): void {
    const uid = this.orderUserFilter.trim();
    if (!uid) {
      this.loadOrders();
      return;
    }
    this.orderService.getOrdersOfUser(uid).subscribe({
      next: (res) => {
        this.orders.set(res.orders || []);
        this.totalOrders.set(res.count || 0);
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to load user orders', 'error'),
    });
  }

  clearUserOrderFilter(): void {
    this.orderUserFilter = '';
    this.loadOrders();
  }

  categoryNameOf(p: Product): string {
    return p.category && typeof p.category === 'object' ? p.category.name : '—';
  }

  orderUserName(o: Order): string {
    return o.user && typeof o.user === 'object' ? o.user.name : o.shippingAddress.fullName;
  }

  orderUserEmail(o: Order): string {
    return o.user && typeof o.user === 'object' ? o.user.email : String(o.user);
  }

  // --- Product CRUD ---
  openNewProduct(): void {
    this.editingProductId = null;
    this.editingProductImages = [];
    this.removeImageIds = [];
    this.productFiles = [];
    this.prodForm = {
      name: '',
      description: '',
      price: 0,
      discountPrice: '',
      category: this.categories()[0]?._id || '',
      stock: 10,
      sizes: 'M, L, XL',
      colors: 'Black',
      isFeatured: false,
      isActive: true,
      replaceImages: false,
    };
    this.productFormOpen.set(true);
  }

  editProduct(p: Product): void {
    this.editingProductId = p._id;
    this.editingProductImages = p.images || [];
    this.removeImageIds = [];
    this.productFiles = [];
    this.prodForm = {
      name: p.name,
      description: p.description,
      price: p.price,
      discountPrice: p.discountPrice ?? '',
      category: typeof p.category === 'object' ? p.category._id : p.category,
      stock: p.stock,
      sizes: (p.sizes || []).join(', '),
      colors: (p.colors || []).join(', '),
      isFeatured: p.isFeatured,
      isActive: p.isActive,
      replaceImages: false,
    };
    this.productFormOpen.set(true);
  }

  onProductFiles(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.productFiles = input.files ? Array.from(input.files).slice(0, 5) : [];
  }

  toggleRemoveImage(publicId: string): void {
    if (this.removeImageIds.includes(publicId)) {
      this.removeImageIds = this.removeImageIds.filter((id) => id !== publicId);
    } else {
      this.removeImageIds = [...this.removeImageIds, publicId];
    }
  }

  saveProduct(): void {
    const fd = new FormData();
    fd.append('name', this.prodForm.name.trim());
    fd.append('description', this.prodForm.description.trim());
    fd.append('price', String(this.prodForm.price));
    if (this.prodForm.discountPrice !== '' && this.prodForm.discountPrice !== null) {
      fd.append('discountPrice', String(this.prodForm.discountPrice));
    } else if (this.editingProductId) {
      fd.append('discountPrice', '');
    }
    fd.append('category', this.prodForm.category);
    fd.append('stock', String(this.prodForm.stock));
    fd.append('sizes', this.prodForm.sizes);
    fd.append('colors', this.prodForm.colors);
    fd.append('isFeatured', String(this.prodForm.isFeatured));
    fd.append('isActive', String(this.prodForm.isActive));

    if (this.editingProductId) {
      fd.append('replaceImages', String(this.prodForm.replaceImages));
      if (this.removeImageIds.length > 0) {
        fd.append('removeImageIds', JSON.stringify(this.removeImageIds));
      }
    }

    for (const file of this.productFiles) {
      fd.append('images', file);
    }

    this.savingProduct.set(true);
    const req$ = this.editingProductId
      ? this.productService.updateProduct(this.editingProductId, fd)
      : this.productService.addProduct(fd);

    req$.subscribe({
      next: (res) => {
        this.savingProduct.set(false);
        this.productFormOpen.set(false);
        this.toast.show(res.message || 'Product saved', 'success');
        this.loadProducts();
        this.loadBestsellers();
      },
      error: (err) => {
        this.savingProduct.set(false);
        this.toast.show(err?.error?.message || 'Failed to save product', 'error');
      },
    });
  }

  deleteProduct(p: Product): void {
    if (!confirm(`Delete "${p.name}"?`)) return;
    this.productService.deleteProduct(p._id).subscribe({
      next: () => {
        this.toast.show('Product deleted', 'info');
        this.loadProducts();
        this.loadBestsellers();
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to delete product', 'error'),
    });
  }

  // --- Category CRUD ---
  openNewCategory(): void {
    this.editingCategoryId = null;
    this.categoryFile = null;
    this.catForm = { name: '', description: '', isActive: true };
    this.categoryFormOpen.set(true);
  }

  editCategory(c: Category): void {
    this.editingCategoryId = c._id;
    this.categoryFile = null;
    this.catForm = {
      name: c.name,
      description: c.description || '',
      isActive: c.isActive,
    };
    this.categoryFormOpen.set(true);
  }

  onCategoryFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.categoryFile = input.files?.[0] || null;
  }

  saveCategory(): void {
    const fd = new FormData();
    fd.append('name', this.catForm.name.trim());
    fd.append('description', this.catForm.description.trim());
    fd.append('isActive', String(this.catForm.isActive));
    if (this.categoryFile) {
      fd.append('image', this.categoryFile);
    }

    this.savingCategory.set(true);
    const req$ = this.editingCategoryId
      ? this.categoryService.updateCategory(this.editingCategoryId, fd)
      : this.categoryService.addCategory(fd);

    req$.subscribe({
      next: (res) => {
        this.savingCategory.set(false);
        this.categoryFormOpen.set(false);
        this.toast.show(res.message || 'Category saved', 'success');
        this.loadCategories();
      },
      error: (err) => {
        this.savingCategory.set(false);
        this.toast.show(err?.error?.message || 'Failed to save category', 'error');
      },
    });
  }

  deleteCategory(c: Category): void {
    if (!confirm(`Delete category "${c.name}"?`)) return;
    this.categoryService.deleteCategory(c._id).subscribe({
      next: () => {
        this.toast.show('Category deleted', 'info');
        this.loadCategories();
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to delete category', 'error'),
    });
  }

  // --- Order Management ---
  updateOrderStatus(id: string, orderStatus?: OrderStatus, paymentStatus?: PaymentStatus): void {
    this.orderService.updateOrder(id, { orderStatus, paymentStatus }).subscribe({
      next: (res) => {
        this.toast.show(res.message || 'Order updated', 'success');
        this.loadOrders();
        this.loadProducts();
        this.loadBestsellers();
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to update order', 'error'),
    });
  }

  deleteOrder(id: string): void {
    if (!confirm('Delete this order?')) return;
    this.orderService.deleteOrder(id).subscribe({
      next: () => {
        this.toast.show('Order deleted', 'info');
        this.loadOrders();
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to delete order', 'error'),
    });
  }

  // --- Users & Roles ---
  loadUsers(page = 1): void {
    this.loadingUsers.set(true);
    this.adminService
      .getAllUsers({
        page,
        limit: 10,
        search: this.userSearch.trim() || undefined,
        role: this.userRoleFilter || undefined,
      })
      .subscribe({
        next: (res) => {
          this.users.set(res.users || []);
          this.totalUsers.set(res.total || 0);
          this.usersPage.set(res.page || 1);
          this.usersPages.set(res.pages || 1);
          this.loadingUsers.set(false);
        },
        error: (err) => {
          this.loadingUsers.set(false);
          this.toast.show(err?.error?.message || 'Failed to load users', 'error');
        },
      });
  }

  userIdOf(u: User): string {
    return u._id || u.id || '';
  }

  isSelfUser(u: User): boolean {
    const currentId = this.authService.user()?.id || this.authService.user()?._id;
    return Boolean(currentId && currentId === this.userIdOf(u));
  }

  createVerifiedUser(): void {
    this.creatingUser.set(true);
    this.adminService
      .addVerifiedUser({
        name: this.userForm.name.trim(),
        email: this.userForm.email.trim(),
        password: this.userForm.password,
        phone: this.userForm.phone.trim() || undefined,
        role: this.userForm.role,
      })
      .subscribe({
        next: (res) => {
          this.creatingUser.set(false);
          this.toast.show(res.message || 'Verified user created', 'success');
          this.userForm = { name: '', email: '', password: '', phone: '', role: 'user' };
          this.loadUsers(1);
        },
        error: (err) => {
          this.creatingUser.set(false);
          this.toast.show(err?.error?.message || 'Failed to create user', 'error');
        },
      });
  }

  upgradeUser(userId: string): void {
    const id = userId.trim();
    if (!id) return;
    this.adminService.upgradeUser(id).subscribe({
      next: (res) => {
        this.toast.show(res.message || 'User upgraded to admin', 'success');
        this.loadUsers(this.usersPage());
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to upgrade user', 'error'),
    });
  }

  downgradeUser(userId: string): void {
    const id = userId.trim();
    if (!id) return;
    if (this.authService.user()?.id === id) {
      this.toast.show('You cannot downgrade your own admin account', 'error');
      return;
    }
    this.adminService.downgradeUser(id).subscribe({
      next: (res) => {
        this.toast.show(res.message || 'User downgraded to regular user', 'success');
        this.loadUsers(this.usersPage());
      },
      error: (err) => this.toast.show(err?.error?.message || 'Failed to downgrade user', 'error'),
    });
  }
}
