import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ModuleCard, ModuleCardData } from '../module-card/module-card';

@Component({
  selector: 'app-quick-access-grid',
  standalone: true,
  imports: [CommonModule, ModuleCard],
  template: `
    <div class="module-grid">
      <app-module-card
        *ngFor="let module of modules"
        [data]="module"
        (cardClick)="onCardClick(module)">
      </app-module-card>
    </div>
  `,
  styles: [`
    .module-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
    }

    @media (min-width: 1200px) {
      .module-grid {
        grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      }
    }
  `]
})
export class QuickAccessGrid {
  @Input() modules: ModuleCardData[] = [];

  onCardClick(module: ModuleCardData): void {
    // Handle click if needed (e.g., analytics)
    console.log('Module clicked:', module.title);
  }
}

