import { Component, HostListener, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="site-footer">
      <div class="container footer-top">
        <div class="footer-col">
          <h4>Help</h4>
          <ul>
            <li><a routerLink="/policies">Delivery &amp; Return</a></li>
            <li><a routerLink="/policies">Privacy Policy</a></li>
            <li><a routerLink="/policies">Refund Policy</a></li>
            <li><a routerLink="/policies">Terms of Service</a></li>
          </ul>
        </div>

        <div class="footer-col">
          <h4>Contact us</h4>
          <ul class="contact-list">
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <a href="tel:01271911112">01271911112</a>
            </li>
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <a href="mailto:repens1&#64;hotmail.com">repens1&#64;hotmail.com</a>
            </li>
            <li>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>Cairo, Egypt</span>
            </li>
          </ul>
        </div>
      </div>

      <div class="footer-divider"></div>

      <div class="container footer-bottom">
        <div class="social-row">
          <a
            href="https://www.facebook.com/share/1MKmzDuZ8i/?mibextid=wwXIfr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
            class="social-circle"
          >
            f
          </a>
          <a
            href="https://www.instagram.com/repens.eg?lqvp=MWNpYzVzbHUwZXpxbQ%3D%3D&utm_source=qr"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
            class="social-circle"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="2" y="2" width="20" height="20" rx="5" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </a>
          <a
            href="https://www.tiktok.com/@repens.eg?_r=1&_t=ZS-9BwwzLVz9wk"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
            class="social-circle"
          >
            ♪
          </a>
        </div>

        <div class="legal-links">
          <a routerLink="/policies">Privacy policy</a>
          <a routerLink="/policies">Refund policy</a>
          <a routerLink="/policies">Terms of service</a>
        </div>
      </div>

      @if (showScrollTop()) {
        <button
          type="button"
          class="scroll-top-btn"
          aria-label="Scroll to top"
          (click)="scrollTop()"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
        </button>
      }
    </footer>
  `,
  styles: [`
    .site-footer {
      background-color: var(--forest);
      color: var(--white);
      padding: 64px 0 34px;
      margin-top: 40px;
    }

    .footer-top {
      display: grid;
      grid-template-columns: 220px 300px;
      gap: 48px;
      padding-bottom: 52px;
    }

    @media (max-width: 640px) {
      .footer-top {
        grid-template-columns: 1fr;
        gap: 32px;
      }
    }

    .footer-col h4 {
      font-size: 1.05rem;
      margin-bottom: 20px;
      color: var(--white);
    }

    .footer-col ul {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 12px;
      font-size: 0.88rem;
      color: rgba(255, 255, 255, 0.9);
    }

    .footer-col a:hover {
      color: var(--lime-soft);
    }

    .contact-list li {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .footer-divider {
      border-top: 1px solid rgba(255, 255, 255, 0.25);
      margin-bottom: 24px;
    }

    .footer-bottom {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 18px;
    }

    .social-row {
      display: flex;
      gap: 10px;
    }

    .social-circle {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      border: 1px solid rgba(255, 255, 255, 0.75);
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 0.8rem;
      color: var(--white);
      transition: background-color 0.2s ease, color 0.2s ease;
    }

    .social-circle:hover {
      background-color: var(--lime-soft);
      border-color: var(--lime-soft);
      color: var(--forest);
    }

    .legal-links {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 16px;
      font-size: 0.78rem;
      color: rgba(255, 255, 255, 0.85);
    }

    .legal-links a:hover {
      color: var(--lime-soft);
    }

    .scroll-top-btn {
      position: fixed;
      right: 24px;
      bottom: 24px;
      z-index: 950;
      width: 48px;
      height: 48px;
      border-radius: 50%;
      border: none;
      background-color: var(--emerald);
      color: var(--white);
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.25);
      transition: transform 0.2s ease, background-color 0.2s ease;
    }

    .scroll-top-btn:hover {
      background-color: var(--forest-dark);
      color: var(--white);
      transform: translateY(-2px);
    }
  `],
})
export class FooterComponent {
  readonly showScrollTop = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    this.showScrollTop.set(window.scrollY > 320);
  }

  scrollTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}
