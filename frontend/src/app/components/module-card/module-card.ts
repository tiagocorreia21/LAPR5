import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

export interface ModuleCardData {
  title: string;
  description: string;
  icon: string;
  link?: string;
  badge?: string;
  priority?: boolean;
  comingSoon?: boolean;
}

@Component({
  selector: 'app-module-card',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <a
      *ngIf="data.link && !data.comingSoon"
      [routerLink]="data.link"
      class="module-card"
      [class.priority]="data.priority">
      <div class="card-icon">
        <i [class]="data.icon"></i>
      </div>
      <div class="card-content">
        <h3>{{ data.title }}</h3>
        <p>{{ data.description }}</p>
      </div>
      <span *ngIf="data.badge" class="badge">{{ data.badge }}</span>
      <div class="card-arrow">
        <i class="fa fa-arrow-right"></i>
      </div>
    </a>

    <div
      *ngIf="!data.link || data.comingSoon"
      class="module-card"
      [class.priority]="data.priority"
      [class.coming-soon]="data.comingSoon"
      (click)="!data.comingSoon && handleClick()">
      <div class="card-icon">
        <i [class]="data.icon"></i>
      </div>
      <div class="card-content">
        <h3>{{ data.title }}</h3>
        <p>{{ data.description }}</p>
      </div>
      <span *ngIf="data.badge || data.comingSoon" class="badge">
        {{ data.comingSoon ? 'Coming Soon' : data.badge }}
      </span>
      <div class="card-arrow" *ngIf="!data.comingSoon">
        <i class="fa fa-arrow-right"></i>
      </div>
    </div>
  `,
  styles: [`
    .module-card {
      background: linear-gradient(135deg, rgba(1, 114, 177, 0.1) 0%, rgba(0, 176, 240, 0.1) 100%);
      backdrop-filter: blur(6px);
      border-radius: 12px;
      border: 1px solid rgba(0, 176, 240, 0.2);
      padding: 1.5rem;
      transition: all 0.3s ease;
      cursor: pointer;
      position: relative;
      display: flex;
      align-items: center;
      gap: 1.5rem;
      text-decoration: none;
      color: inherit;
    }

    .module-card:not(.coming-soon):hover {
      border-color: #00b0f0;
      box-shadow: 0 8px 24px rgba(0, 176, 240, 0.3);
      transform: translateY(-4px);
      background: linear-gradient(135deg, rgba(0, 176, 240, 0.1), rgba(1,45,90,0.3));
    }

    .module-card.priority {
      border-color: rgba(252, 129, 129, 0.5);
      background: linear-gradient(135deg, rgba(252, 129, 129, 0.1), rgba(1,45,90,0.2));
    }

    .module-card.priority:hover {
      border-color: #fc8181;
      box-shadow: 0 8px 24px rgba(252, 129, 129, 0.3);
    }

    .module-card.coming-soon {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .card-icon {
      width: 60px;
      height: 60px;
      background: linear-gradient(135deg, #0172b1, #00b0f0);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .module-card.priority .card-icon {
      background: linear-gradient(135deg, #e53e3e, #fc8181);
    }

    .card-icon i {
      font-size: 1.8rem;
      color: white;
    }

    .card-content {
      flex: 1;
    }

    .card-content h3 {
      color: #fff;
      font-size: 1.1rem;
      margin: 0 0 0.5rem;
      font-weight: 600;
    }

    .card-content p {
      color: #8ab1d4;
      font-size: 0.9rem;
      margin: 0;
      line-height: 1.4;
    }

    .badge {
      position: absolute;
      top: 1rem;
      right: 1rem;
      background: rgba(252, 129, 129, 0.2);
      color: #fc8181;
      padding: 0.3rem 0.8rem;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
    }

    .module-card.coming-soon .badge {
      background: rgba(246, 173, 85, 0.2);
      color: #f6ad55;
    }

    .card-arrow {
      color: #00b0f0;
      font-size: 1.2rem;
      opacity: 0.7;
      transition: all 0.3s ease;
      flex-shrink: 0;
    }

    .module-card:hover .card-arrow {
      opacity: 1;
      transform: translateX(4px);
    }
  `]
})
export class ModuleCard {
  @Input() data!: ModuleCardData;
  @Output() cardClick = new EventEmitter<void>();

  handleClick(): void {
    this.cardClick.emit();
  }
}

