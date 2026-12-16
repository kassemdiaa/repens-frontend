import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrap container">
      <div class="auth-card">
        <div class="auth-badge">REPENS ACCOUNT</div>
        <h1>Sign In</h1>
        <p class="auth-sub">Access your bag, COD orders, and account settings.</p>

        <form (ngSubmit)="submit()">
          <div class="field">
            <label for="email">Email Address</label>
            <input id="email" type="email" class="form-input" [(ngModel)]="email" name="email" required />
          </div>

          <div class="field">
            <label for="password">Password</label>
            <input id="password" type="password" class="form-input" [(ngModel)]="password" name="password" required />
          </div>

          <div class="forgot-row">
            <a routerLink="/auth/forgot-password">Forgot password?</a>
          </div>

          @if (errorMsg()) {
            <div class="error-box">{{ errorMsg() }}</div>
          }

          <button type="submit" class="btn-pill btn-forest full" [disabled]="loading()">
            {{ loading() ? 'SIGNING IN...' : 'SIGN IN' }}
          </button>
        </form>

        <div class="auth-foot">
          Don’t have an account? <a routerLink="/auth/register">Create account</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap {
      padding: 56px 16px 80px;
      display: flex;
      justify-content: center;
    }

    .auth-card {
      width: 100%;
      max-width: 440px;
      background: var(--surface-gray);
      border-radius: 14px;
      padding: 36px 30px;
      border-top: 5px solid var(--forest);
    }

    .auth-badge {
      display: inline-block;
      background: var(--lime-soft);
      color: var(--forest);
      font-family: var(--font-heading);
      font-weight: 700;
      font-size: 0.72rem;
      padding: 4px 12px;
      border-radius: 100px;
      margin-bottom: 12px;
    }

    h1 {
      color: var(--forest);
      font-size: 1.9rem;
      margin-bottom: 6px;
    }

    .auth-sub {
      color: var(--text-muted);
      font-size: 0.88rem;
      margin: 0 0 24px;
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

    .forgot-row {
      text-align: right;
      margin-bottom: 18px;
      font-size: 0.82rem;
    }

    .forgot-row a {
      color: var(--forest);
      text-decoration: underline;
    }

    .error-box {
      background: #fee2e2;
      color: #991b1b;
      padding: 10px 14px;
      border-radius: 8px;
      font-size: 0.84rem;
      margin-bottom: 16px;
    }

    .full {
      width: 100%;
    }

    .auth-foot {
      text-align: center;
      margin-top: 20px;
      font-size: 0.88rem;
    }

    .auth-foot a {
      color: var(--forest);
      font-weight: 700;
      text-decoration: underline;
    }
  `],
})
export class LoginComponent {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  email = '';
  password = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  submit(): void {
    this.errorMsg.set('');
    this.loading.set(true);

    this.authService.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.cartService.loadCart().subscribe({ error: () => {} });
        this.toast.show(`Welcome back, ${res.user?.name || ''}!`, 'success');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || (res.user?.role === 'admin' ? '/admin' : '/');
        this.router.navigateByUrl(returnUrl);
      },
      error: (err) => {
        this.loading.set(false);
        const msg = err?.error?.message || 'Login failed';
        if (err?.status === 403) {
          this.toast.show(msg, 'info');
          this.router.navigate(['/auth/verify-email'], { queryParams: { email: this.email.trim() } });
          return;
        }
        this.errorMsg.set(msg);
      },
    });
  }
}
