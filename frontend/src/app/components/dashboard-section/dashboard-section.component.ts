import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SectionHeader } from '../section-header/section-header.component';

@Component({
  selector: 'app-dashboard-section',
  standalone: true,
  imports: [CommonModule, SectionHeader],
  template: `
    <section class="dashboard-section" [class.contained]="contained">
      <app-section-header [icon]="headerIcon" [size]="headerSize">
        {{ title }}
      </app-section-header>
      <ng-content></ng-content>
    </section>
  `,
  styles: [`
    .dashboard-section {
      margin-bottom: 2rem;
    }

    .dashboard-section.contained {
      background: linear-gradient(135deg, rgba(255,255,255,0.03), rgba(1,45,90,0.18));
      border: 1px solid rgba(255,255,255,0.06);
      backdrop-filter: blur(6px);
      border-radius: 12px;
      padding: 1.5rem;
    }
  `]
})
export class DashboardSection {
  @Input() title: string = '';
  @Input() headerIcon?: string;
  @Input() headerSize: 'normal' | 'large' = 'normal';
  @Input() contained: boolean = false;
}

