import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { CartService } from '../../core/services/cart.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-verify-email',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrap container">
      <div class="auth-card">
        <div class="auth-badge">OTP VERIFICATION</div>
        <h1>Verify Your Email</h1>
        <p class="auth-sub">Enter the 6-digit OTP code sent to your email address (valid for 10 minutes).</p>

        <form (ngSubmit)="submit()">
          <div class="field">
            <label for="email">Email Address</label>
            <input id="email" type="email" class="form-input" [(ngModel)]="email" name="email" required />
          </div>

          <div class="field">
            <label for="otp">6-Digit OTP Code</label>
            <input id="otp" class="form-input otp-input" [(ngModel)]="otp" name="otp" maxlength="6" placeholder="000000" required />
          </div>

          @if (errorMsg()) {
            <div class="error-box">{{ errorMsg() }}</div>
          }

          <button type="submit" class="btn-pill btn-forest full" [disabled]="loading()">
            {{ loading() ? 'VERIFYING...' : 'VERIFY EMAIL' }}
          </button>
        </form>

        <div class="auth-foot">
          <a routerLink="/auth/login">Back to Sign In</a>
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
      margin: 0 0 22px;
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

    .otp-input {
      letter-spacing: 0.35em;
      font-size: 1.2rem;
      font-weight: 700;
      text-align: center;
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
export class VerifyEmailComponent implements OnInit {
  private readonly authService = inject(AuthService);
  private readonly cartService = inject(CartService);
  private readonly toast = inject(ToastService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  email = '';
  otp = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  ngOnInit(): void {
    this.email = this.route.snapshot.queryParamMap.get('email') || '';
  }

  submit(): void {
    this.errorMsg.set('');
    this.loading.set(true);

    this.authService.verifyEmail(this.email.trim(), this.otp.trim()).subscribe({
      next: () => {
        this.loading.set(false);
        this.cartService.loadCart().subscribe({ error: () => {} });
        this.toast.show('Email verified! You are now signed in.', 'success');
        this.router.navigate(['/']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Verification failed');
      },
    });
  }
}
