import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface DashboardStat {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
}

/**
 * Dashboard Statistics Component
 * Reusable component for displaying key metrics
 */
@Component({
  selector: 'app-dashboard-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stats-grid">
      <div
        *ngFor="let stat of stats"
        class="stat-card"
        [style.border-left-color]="stat.color">
        <div class="stat-icon" [style.background-color]="stat.color + '20'">
          <i [class]="stat.icon" [style.color]="stat.color"></i>
        </div>
        <div class="stat-content">
          <h3 class="stat-title">{{ stat.title }}</h3>
          <div class="stat-value">{{ stat.value }}</div>
          <div class="stat-trend" *ngIf="stat.trend">
            <i [class]="stat.trend.isPositive ? 'fa fa-arrow-up' : 'fa fa-arrow-down'"></i>
            <span [class.positive]="stat.trend.isPositive" [class.negative]="!stat.trend.isPositive">
              {{ stat.trend.value }}%
            </span>
            <span class="trend-label">vs last month</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: linear-gradient(135deg, rgba(255,255,255,0.05), rgba(1,45,90,0.2));
      border: 1px solid rgba(255,255,255,0.1);
      border-left: 4px solid;
      backdrop-filter: blur(10px);
      border-radius: 12px;
      padding: 1.5rem;
      display: flex;
      gap: 1rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.3);
      background: linear-gradient(135deg, rgba(255,255,255,0.08), rgba(1,45,90,0.25));
    }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .stat-icon i {
      font-size: 1.8rem;
    }

    .stat-content {
      flex: 1;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    .stat-title {
      margin: 0 0 0.5rem;
      font-size: 0.9rem;
      color: #8ab1d4;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }

    .stat-value {
      font-size: 2rem;
      font-weight: 700;
      color: #fff;
      margin-bottom: 0.5rem;
      line-height: 1;
    }

    .stat-trend {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.85rem;
    }

    .stat-trend i {
      font-size: 0.75rem;
    }

    .stat-trend .positive {
      color: #48bb78;
    }

    .stat-trend .negative {
      color: #f56565;
    }

    .trend-label {
      color: #8ab1d4;
      margin-left: 0.25rem;
    }

    @media (max-width: 768px) {
      .stats-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class DashboardStatsComponent {
  @Input() stats: DashboardStat[] = [];
}
