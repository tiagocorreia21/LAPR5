import {Component, OnInit} from '@angular/core';
import {CommonModule} from '@angular/common';
import {Router} from '@angular/router';
import {PermissionsService} from '../../services/permissions.service';
import {DashboardService} from '../../services/dashboard.service';
import {DocksManagementModule} from '../../modules/docks-management/docks-management.module';
import {DashboardStatsComponent, DashboardStat} from '../../components/dashboard-stats/dashboard-stats.component';
import {DashboardSection} from '../../components/dashboard-section/dashboard-section.component';
import {QuickAccessGrid} from '../../components/quick-access-grid/quick-access-grid.component';
import {ModuleCardData} from '../../components/module-card/module-card';
import {ActivityFeed, ActivityItem} from '../../components/activity-feed/activity-feed.component';

/**
 * Port Authority Dashboard
 * Displays only modules relevant to port authority operations
 */
@Component({
  selector: 'app-port-authority-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DocksManagementModule,
    DashboardStatsComponent,
    DashboardSection,
    QuickAccessGrid,
    ActivityFeed
  ],
  template: `
    <div class="port-authority-dashboard">
      <!-- Dashboard Overview -->
      <app-dashboard-section
        title="Port Operations Overview"
        headerIcon="fa fa-tachometer">
        <app-dashboard-stats [stats]="dashboardStats"></app-dashboard-stats>
      </app-dashboard-section>

      <!-- Quick Access Modules -->
      <app-dashboard-section
        title="Quick Access"
        headerIcon="fa fa-bolt">
        <app-quick-access-grid [modules]="quickAccessModules"></app-quick-access-grid>
      </app-dashboard-section>

      <!-- Recent Activity -->
      <app-dashboard-section
        title="Recent Activities"
        headerIcon="fa fa-clock-o"
        [contained]="true">
        <app-activity-feed [activities]="recentActivities"></app-activity-feed>
      </app-dashboard-section>

      <!-- Dock Management Module -->
      <section class="module-section">
        <app-docks-management></app-docks-management>
      </section>
    </div>
  `,
  styles: [`
    .port-authority-dashboard {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .module-section {
      width: 100%;
    }
  `]
})
export class PortAuthorityDashboard implements OnInit {
  dashboardStats: DashboardStat[] = [];
  isLoading = true;

  quickAccessModules: ModuleCardData[] = [
    {
      title: 'Vessel Types',
      description: 'Define vessel classifications',
      icon: 'fa fa-ship',
      link: '/vessel-types'
    },
    {
      title: 'Incident Types',
      description: 'Manage incident classifications',
      icon: 'fa fa-exclamation-triangle',
      link: '/incident-types'
    },
    {
      title: 'Vessel Records',
      description: 'Register vessel records',
      icon: 'fa fa-anchor',
      link: '/vessels'
    },
    {
      title: 'Storage Areas',
      description: 'Manage storage areas',
      icon: 'fa fa-warehouse',
      link: '/storage-areas'
    },
    {
      title: 'Shipping Agents',
      description: 'Register agent organizations',
      icon: 'fa fa-building',
      link: '/shipping-agents'
    },
    {
      title: 'Representatives',
      description: 'Manage agent representatives',
      icon: 'fa fa-user-tie',
      link: '/agent-representatives'
    },
    {
      title: '3D Port View',
      description: 'Interactive 3D visualization of port operations',
      icon: 'fa fa-cube',
      link: '/port-authority/3d-view'
    },
    {
      title: 'Visit Notifications',
      description: 'Approve/reject vessel visits',
      icon: 'fa fa-bell',
      link: '/vessel-notifications',
      badge: '8 Pending',
      priority: true
    }
  ];

  recentActivities: ActivityItem[] = [
    {
      title: 'New Vessel Arrival',
      description: 'MV Ocean Star docked at Dock A3',
      timestamp: '15 minutes ago',
      icon: 'fa fa-ship',
      iconType: 'default'
    },
    {
      title: 'Inspection Completed',
      description: 'Safety inspection for Dock B2 completed',
      timestamp: '1 hour ago',
      icon: 'fa fa-check-circle',
      iconType: 'success'
    },
    {
      title: 'Storage Updated',
      description: 'Storage Area S5 capacity updated',
      timestamp: '2 hours ago',
      icon: 'fa fa-cube',
      iconType: 'default'
    }
  ];

  constructor(
    public permissionsService: PermissionsService,
    private router: Router,
    private dashboardService: DashboardService
  ) {
  }

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    this.loadMetrics();
  }

  private loadMetrics(): void {
    this.isLoading = true;
    console.log('⚓ Port Authority Dashboard - Starting to load metrics...');

    this.dashboardService.getPortAuthorityMetrics().subscribe(
      (metrics) => {
        console.log('✅ Port Authority metrics loaded successfully:', metrics);

        this.dashboardStats = [
          {
            title: 'Active Docks',
            value: metrics.activeDocks.toString(),
            icon: 'fa fa-anchor',
            color: '#0172b1',
            trend: { value: metrics.dockOccupancy, isPositive: true }
          },
          {
            title: 'Vessel Visits Today',
            value: metrics.vesselVisitsToday.toString(),
            icon: 'fa fa-ship',
            color: '#00b0f0',
            trend: { value: 15, isPositive: true }
          },
          {
            title: 'Storage Occupied',
            value: `${metrics.storageOccupancyPercent}%`,
            icon: 'fa fa-cube',
            color: '#f6ad55',
            trend: { value: metrics.storageOccupancyPercent, isPositive: false }
          },
          {
            title: 'Pending Inspections',
            value: metrics.pendingInspections.toString(),
            icon: 'fa fa-clipboard-check',
            color: '#fc8181'
          },
          {
            title: 'Available Staff',
            value: metrics.availableStaff.toString(),
            icon: 'fa fa-users',
            color: '#48bb78',
            trend: { value: metrics.availableStaff, isPositive: true }
          },
          {
            title: 'Scheduled Visits',
            value: metrics.scheduledVisits.toString(),
            icon: 'fa fa-calendar-check',
            color: '#9f7aea'
          }
        ];

        this.isLoading = false;
        console.log('✅ Port Authority dashboard stats updated');
      },
      (error) => {
        console.error('❌ Error loading Port Authority metrics:', error);
        this.isLoading = false;
      }
    );
  }

  navigateTo(path: string): void {
    console.log('🔄 Navigating to:', path);
    this.router.navigate([path]);
  }
}
