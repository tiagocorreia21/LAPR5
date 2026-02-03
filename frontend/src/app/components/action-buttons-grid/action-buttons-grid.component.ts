import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActionButton, ActionButtonData } from '../action-button/action-button.component';

@Component({
  selector: 'app-action-buttons-grid',
  standalone: true,
  imports: [CommonModule, ActionButton],
  template: `
    <div class="action-buttons">
      <app-action-button
        *ngFor="let action of actions"
        [data]="action"
        (buttonClick)="onButtonClick(action)">
      </app-action-button>
    </div>
  `,
  styles: [`
    .action-buttons {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }
  `]
})
export class ActionButtonsGrid {
  @Input() actions: ActionButtonData[] = [];

  onButtonClick(action: ActionButtonData): void {
    console.log('Action clicked:', action.label);
  }
}

