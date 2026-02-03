import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface StatusCardData {
  title: string;
  status: 'online' | 'warning' | 'danger' | 'offline';
  statusLabel: string;
  detail: string;
  icon: string;
}

@Component({
  selector: 'app-status-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="status-card">
      <div class="status-icon" [ngClass]="data.status">
        <i [class]="data.icon"></i>
      </div>
      <div class="status-info">
        <h4>{{ data.title }}</h4>
        <span class="status-label" [ngClass]="data.status">{{ data.statusLabel }}</span>
        <span class="status-detail">{{ data.detail }}</span>
      </div>
    </div>
  `,
  styles: [`
    .status-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.03), rgba(1,45,90,0.15));
      border: 1px solid rgba(255,255,255,0.08);
      backdrop-filter: blur(6px);
      border-radius: 10px;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: center;
      transition: all 0.3s ease;
    }

    .status-card:hover {
      background: linear-gradient(135deg, rgba(255,255,255,0.06), rgba(1,45,90,0.2));
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .status-icon {
      width: 48px;
      height: 48px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      font-size: 1.5rem;
    }

    .status-icon.online {
      background: rgba(72, 187, 120, 0.15);
      color: #48bb78;
    }

    .status-icon.warning {
      background: rgba(246, 173, 85, 0.15);
      color: #f6ad55;
    }

    .status-icon.danger,
    .status-icon.offline {
      background: rgba(252, 129, 129, 0.15);
      color: #fc8181;
    }

    .status-info {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .status-info h4 {
      color: #fff;
      font-size: 1rem;
      margin: 0;
      font-weight: 600;
    }

    .status-label {
      font-size: 0.85rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .status-label.online {
      color: #48bb78;
    }

    .status-label.warning {
      color: #f6ad55;
    }

    .status-label.danger,
    .status-label.offline {
      color: #fc8181;
    }

    .status-detail {
      color: #8ab1d4;
      font-size: 0.8rem;
    }
  `]
})
export class StatusCard {
  @Input() data!: StatusCardData;
}

