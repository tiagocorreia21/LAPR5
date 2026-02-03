import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface ActionButtonData {
  icon: string;
  label: string;
  link?: string;
  disabled?: boolean;
}

@Component({
  selector: 'app-action-button',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <a
      *ngIf="data.link && !data.disabled"
      [routerLink]="data.link"
      class="action-btn">
      <i [class]="data.icon"></i>
      <span>{{ data.label }}</span>
    </a>

    <button
      *ngIf="!data.link || data.disabled"
      class="action-btn"
      [disabled]="data.disabled"
      (click)="onClick()">
      <i [class]="data.icon"></i>
      <span>{{ data.label }}</span>
    </button>
  `,
  styles: [`
    .action-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0.5rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, rgba(1, 114, 177, 0.2), rgba(0, 176, 240, 0.1));
      border: 1px solid rgba(0, 176, 240, 0.3);
      border-radius: 12px;
      color: #fff;
      cursor: pointer;
      transition: all 0.3s ease;
      text-decoration: none;
      font-size: 0.95rem;
      font-weight: 500;
    }

    .action-btn:hover:not(:disabled) {
      background: linear-gradient(135deg, rgba(0, 176, 240, 0.3), rgba(1, 114, 177, 0.2));
      border-color: #00b0f0;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 176, 240, 0.3);
    }

    .action-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .action-btn i {
      font-size: 1.5rem;
      color: #00b0f0;
    }

    .action-btn span {
      text-align: center;
    }
  `]
})
export class ActionButton {
  @Input() data!: ActionButtonData;
  @Output() buttonClick = new EventEmitter<void>();

  onClick(): void {
    if (!this.data.disabled) {
      this.buttonClick.emit();
    }
  }
}

