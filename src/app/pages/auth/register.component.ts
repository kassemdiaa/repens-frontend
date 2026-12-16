import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-wrap container">
      <div class="auth-card">
        <div class="auth-badge">JOIN REPENS</div>
        <h1>Create Account</h1>
        <p class="auth-sub">Register to receive an email verification OTP and start shopping.</p>

        <form #regForm="ngForm" (ngSubmit)="submit(regForm.valid ?? false)">
          <div class="field">
            <label for="name">Full Name *</label>
            <input id="name" class="form-input" [(ngModel)]="name" name="name" minlength="2" required />
          </div>

          <div class="field">
            <label for="email">Email Address *</label>
            <input id="email" type="email" class="form-input" [(ngModel)]="email" name="email" required />
          </div>

          <div class="field">
            <label for="password">Password (min 6 chars) *</label>
            <input id="password" type="password" class="form-input" [(ngModel)]="password" name="password" minlength="6" required />
          </div>

          <div class="field">
            <label for="phone">Phone Number *</label>
            <input id="phone" type="tel" class="form-input" [(ngModel)]="phone" name="phone" placeholder="01012345678" required />
          </div>

          <div class="field-row">
            <div class="field">
              <label for="city">City (optional)</label>
              <input id="city" class="form-input" [(ngModel)]="city" name="city" />
            </div>
            <div class="field">
              <label for="street">Street (optional)</label>
              <input id="street" class="form-input" [(ngModel)]="street" name="street" />
            </div>
          </div>

          @if (errorMsg()) {
            <div class="error-box">{{ errorMsg() }}</div>
          }

          <button type="submit" class="btn-pill btn-forest full" [disabled]="loading()">
            {{ loading() ? 'CREATING ACCOUNT...' : 'REGISTER & SEND OTP' }}
          </button>
        </form>

        <div class="auth-foot">
          Already have an account? <a routerLink="/auth/login">Sign in</a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-wrap {
      padding: 48px 16px 80px;
      display: flex;
      justify-content: center;
    }

    .auth-card {
      width: 100%;
      max-width: 480px;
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
      margin-bottom: 14px;
    }

    .field label {
      display: block;
      font-size: 0.84rem;
      font-weight: 600;
      color: var(--forest);
      margin-bottom: 5px;
    }

    .field-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    @media (max-width: 540px) {
      .field-row {
        grid-template-columns: 1fr;
      }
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
      margin-top: 6px;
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
export class RegisterComponent {
  private readonly authService = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);

  name = '';
  email = '';
  password = '';
  phone = '';
  city = '';
  street = '';

  readonly loading = signal(false);
  readonly errorMsg = signal('');

  submit(isValid: boolean): void {
    this.errorMsg.set('');

    if (!isValid || !this.name.trim() || !this.email.trim() || !this.password || !this.phone.trim()) {
      this.errorMsg.set('Please fill in all required fields (Name, Email, Password, and Phone Number).');
      return;
    }

    this.loading.set(true);

    this.authService
      .register({
        name: this.name.trim(),
        email: this.email.trim(),
        password: this.password,
        phone: this.phone.trim(),
        address:
          this.city.trim() || this.street.trim()
            ? { city: this.city.trim() || undefined, street: this.street.trim() || undefined }
            : undefined,
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.toast.show(res.message || 'Verification OTP sent to your email', 'success');
          this.router.navigate(['/auth/verify-email'], { queryParams: { email: this.email.trim() } });
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMsg.set(err?.error?.message || 'Registration failed');
        },
      });
  }
}
