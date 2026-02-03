import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ItemCard } from '../../components/item-card/item-card';
import { Cube } from '../../components/cube/cube';
import { DashboardService } from '../../services/dashboard.service';

interface DashboardItem {
  title: string;
  value: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, ItemCard, Cube],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class Dashboard implements OnInit {
  items: DashboardItem[] = [
    {
      title: 'Pending Notifications',
      value: '-',
      description: 'Vessel visit requests awaiting approval',
      icon: 'fa fa-inbox'
    },
    {
      title: 'Scheduled Visits',
      value: '-',
      description: 'Approved visits scheduled for docking',
      icon: 'fa fa-calendar-check'
    },
    {
      title: 'Available Docks',
      value: '-',
      description: 'Docks available for assignment',
      icon: 'fa fa-anchor'
    },
    {
      title: 'Port Staff',
      value: '-',
      description: 'Registered port authority personnel',
      icon: 'fa fa-users'
    }
  ];

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    console.log('📊 Main Dashboard - Starting to load metrics...');

    this.dashboardService.getBasicMetrics().subscribe(
      (metrics) => {
        console.log('✅ Main Dashboard metrics loaded successfully:', metrics);

        this.items[0].value = metrics.totalDocks.toString();
        this.items[1].value = metrics.activeDocks.toString();
        this.items[2].value = metrics.availableStaff.toString();
        this.items[3].value = metrics.totalStaff.toString();

        console.log('✅ Main Dashboard items updated');
      },
      (error) => {
        console.error('❌ Error loading main dashboard data:', error);
        // Set default values on error
        this.items[0].value = '0';
        this.items[1].value = '0';
        this.items[2].value = '0';
        this.items[3].value = '0';
      }
    );
  }
}
