import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-stack" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast-item" [class]="'toast-' + toast.type" (click)="toastService.dismiss(toast.id)">
          <span>{{ toast.text }}</span>
        </div>
      }
    </div>
  `,
  styles: [`
    .toast-stack {
      position: fixed;
      bottom: 24px;
      left: 24px;
      z-index: 1500;
      display: flex;
      flex-direction: column;
      gap: 10px;
      max-width: 360px;
    }

    .toast-item {
      padding: 12px 18px;
      border-radius: 10px;
      font-size: 0.88rem;
      font-weight: 600;
      color: var(--white);
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.18);
      cursor: pointer;
      animation: slideIn 0.2s ease-out;
    }

    .toast-success { background-color: var(--forest); border-left: 4px solid var(--lime); }
    .toast-error { background-color: var(--badge-sale); }
    .toast-info { background-color: var(--black); border-left: 4px solid var(--lime); }

    @keyframes slideIn {
      from { transform: translateY(12px); opacity: 0; }
      to { transform: translateY(0); opacity: 1; }
    }
  `],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
