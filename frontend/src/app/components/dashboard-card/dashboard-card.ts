import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard-card.html',
  styleUrls: ['./dashboard-card.scss']
})
export class DashboardCard {
  @Input() title: string = '';
  @Input() cardClass: string = '';
}

