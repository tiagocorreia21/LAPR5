import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActivityItem {
  title: string;
  description: string;
  timestamp: string;
  icon: string;
  iconType?: 'default' | 'success' | 'warning' | 'danger';
}

@Component({
  selector: 'app-activity-feed',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="activity-list">
      <div class="activity-item" *ngFor="let activity of activities">
        <i
          [class]="activity.icon + ' activity-icon'"
          [class.success]="activity.iconType === 'success'"
          [class.warning]="activity.iconType === 'warning'"
          [class.danger]="activity.iconType === 'danger'">
        </i>
        <div class="activity-content">
          <strong>{{ activity.title }}</strong>
          <span>{{ activity.description }}</span>
          <span class="activity-time">{{ activity.timestamp }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .activity-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .activity-item {
      display: flex;
      gap: 1rem;
      padding: 1rem;
      background: rgba(255,255,255,0.03);
      border-radius: 8px;
      border-left: 3px solid #0172b1;
      transition: all 0.2s ease;
    }

    .activity-item:hover {
      background: rgba(255,255,255,0.06);
      transform: translateX(4px);
    }

    .activity-icon {
      font-size: 1.5rem;
      color: #00b0f0;
      width: 40px;
      height: 40px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: rgba(0, 176, 240, 0.1);
      border-radius: 8px;
      flex-shrink: 0;
    }

    .activity-icon.success {
      color: #48bb78;
      background: rgba(72, 187, 120, 0.1);
    }

    .activity-icon.warning {
      color: #f6ad55;
      background: rgba(246, 173, 85, 0.1);
    }

    .activity-icon.danger {
      color: #fc8181;
      background: rgba(252, 129, 129, 0.1);
    }

    .activity-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .activity-content strong {
      color: #fff;
      font-size: 0.95rem;
    }

    .activity-content span {
      color: #8ab1d4;
      font-size: 0.85rem;
    }

    .activity-time {
      color: #6b8aa8 !important;
      font-size: 0.75rem !important;
      margin-top: 0.25rem;
    }
  `]
})
export class ActivityFeed {
  @Input() activities: ActivityItem[] = [];
}

