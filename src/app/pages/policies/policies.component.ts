import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-policies',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="policy-hero">
      <div class="container">
        <h1>OUR POLICIES</h1>
        <p>Transparent delivery, Cash on Delivery (COD), and return guidelines at Repens Store.</p>
      </div>
    </section>

    <div class="container policy-grid">
      <article class="policy-card">
        <h2>Cash on Delivery (COD) Policy</h2>
        <p>
          Repens Store exclusively supports Cash on Delivery (COD) for all orders. You pay in cash directly
          to the courier upon receiving your package—no credit card or online prepayment required.
        </p>
      </article>

      <article class="policy-card">
        <h2>Delivery &amp; Shipping</h2>
        <p>
          Orders are confirmed and dispatched across Cairo and all Egyptian governorates. You can track live
          order status (Pending → Confirmed → Shipped → Delivered) anytime from your Account page.
        </p>
      </article>

      <article class="policy-card">
        <h2>Returns &amp; Exchanges</h2>
        <p>
          We offer a 14-day return and size-exchange window on unworn, unwashed items with original tags
          intact. Please reach out to repens1&#64;hotmail.com with your Order ID.
        </p>
      </article>

      <article class="policy-card">
        <h2>Privacy &amp; Security</h2>
        <p>
          Your account is protected with OTP email verification and encrypted credentials. Shipping phone and
          address details are used solely to fulfill and deliver your Repens orders.
        </p>
      </article>
    </div>
  `,
  styles: [`
    .policy-hero {
      background: var(--forest);
      color: var(--white);
      padding: 64px 0;
      text-align: center;
    }

    .policy-hero h1 {
      font-size: 2.4rem;
      margin-bottom: 10px;
      color: #fecaca;
    }

    .policy-hero p {
      margin: 0;
      color: rgba(255, 255, 255, 0.9);
    }

    .policy-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 20px;
      padding-top: 48px;
      padding-bottom: 64px;
    }

    @media (max-width: 768px) {
      .policy-grid {
        grid-template-columns: 1fr;
      }
    }

    .policy-card {
      background: var(--surface-gray);
      border-radius: 12px;
      padding: 28px;
      border-left: 5px solid var(--forest);
    }

    .policy-card h2 {
      color: var(--forest);
      font-size: 1.3rem;
      margin-bottom: 12px;
    }

    .policy-card p {
      margin: 0;
      font-size: 0.92rem;
      line-height: 1.65;
      color: var(--text-dark);
    }
  `],
})
export class PoliciesComponent {}
