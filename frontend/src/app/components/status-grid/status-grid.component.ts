import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StatusCard, StatusCardData } from '../status-card/status-card.component';

@Component({
  selector: 'app-status-grid',
  standalone: true,
  imports: [CommonModule, StatusCard],
  template: `
    <div class="status-grid">
      <app-status-card
        *ngFor="let status of statuses"
        [data]="status">
      </app-status-card>
    </div>
  `,
  styles: [`
    .status-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
    }
  `]
})
export class StatusGrid {
  @Input() statuses: StatusCardData[] = [];
}

