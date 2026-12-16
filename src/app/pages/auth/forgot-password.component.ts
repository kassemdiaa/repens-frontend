import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrap container">
      <div class="auth-card">
        <div class="auth-badge">PASSWORD RECOVERY</div>
        <h1>{{ step() === 'request' ? 'Forgot Password' : 'Reset Password' }}</h1>
        <p class="auth-sub">
          @if (step() === 'request') {
            Enter your account email to receive a 6-digit password reset OTP.
          } @else {
            Enter the OTP sent to {{ email }} and choose a new password.
          }
        </p>

        @if (step() === 'request') {
          <form (ngSubmit)="requestOtp()">
            <div class="field">
              <label for="email">Email Address</label>
              <input id="email" type="email" class="form-input" [(ngModel)]="email" name="email" required />
            </div>

            @if (errorMsg()) {
              <div class="error-box">{{ errorMsg() }}</div>
            }

            <button type="submit" class="btn-pill btn-forest full" [disabled]="loading()">
              {{ loading() ? 'SENDING OTP...' : 'SEND RESET OTP' }}
            </button>
          </form>
        } @else {
          <form (ngSubmit)="resetPassword()">
            <div class="field">
              <label for="otp">6-Digit OTP</label>
              <input id="otp" class="form-input otp-input" [(ngModel)]="otp" name="otp" maxlength="6" required />
            </div>

            <div class="field">
              <label for="newPass">New Password (min 6 chars)</label>
              <input id="newPass" type="password" class="form-input" [(ngModel)]="newPassword" name="newPassword" minlength="6" required />
            </div>

            @if (errorMsg()) {
              <div class="error-box">{{ errorMsg() }}</div>
            }

            <button type="submit" class="btn-pill btn-forest full" [disabled]="loading()">
              {{ loading() ? 'UPDATING...' : 'RESET PASSWORD' }}
            </button>
          </form>
        }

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
export class ForgotPasswordComponent {
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  readonly step = signal<'request' | 'reset'>('request');
  email = '';
  otp = '';
  newPassword = '';
  readonly loading = signal(false);
  readonly errorMsg = signal('');

  requestOtp(): void {
    this.errorMsg.set('');
    this.loading.set(true);
    this.authService.forgetPassword(this.email.trim()).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.show(res.message || 'OTP sent to your email', 'success');
        this.step.set('reset');
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Failed to send reset OTP');
      },
    });
  }

  resetPassword(): void {
    this.errorMsg.set('');
    this.loading.set(true);
    this.authService.resetPassword(this.email.trim(), this.otp.trim(), this.newPassword).subscribe({
      next: (res) => {
        this.loading.set(false);
        this.toast.show(res.message || 'Password reset successfully', 'success');
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(err?.error?.message || 'Password reset failed');
      },
    });
  }
}
