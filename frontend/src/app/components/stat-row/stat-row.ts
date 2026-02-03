import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-row',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stat-row.html',
  styleUrls: ['./stat-row.scss']
})
export class StatRow {
  @Input() statValue: string | number = '';
  @Input() statLabel: string = '';
  @Input() icon?: string;
}

