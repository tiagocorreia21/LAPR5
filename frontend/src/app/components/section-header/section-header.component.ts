import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-section-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2 class="section-heading" [class.large]="size === 'large'">
      <i *ngIf="icon" [class]="icon"></i>
      <ng-content></ng-content>
    </h2>
  `,
  styles: [`
    .section-heading {
      color: #fff;
      font-size: 1.3rem;
      margin: 0 0 1.5rem;
      font-weight: 600;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .section-heading.large {
      font-size: 1.5rem;
      margin-bottom: 2rem;
    }

    .section-heading i {
      color: #00b0f0;
      font-size: 1em;
    }
  `]
})
export class SectionHeader {
  @Input() icon?: string;
  @Input() size: 'normal' | 'large' = 'normal';
}

