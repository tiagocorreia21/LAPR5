import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { PermissionsService } from '../../services/permissions.service';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardStatsComponent, DashboardStat } from '../../components/dashboard-stats/dashboard-stats.component';
import { DashboardSection } from '../../components/dashboard-section/dashboard-section.component';
import { QuickAccessGrid } from '../../components/quick-access-grid/quick-access-grid.component';
import { ModuleCardData } from '../../components/module-card/module-card';
import { ActivityFeed, ActivityItem } from '../../components/activity-feed/activity-feed.component';

/**
 * Logistics Operator Dashboard
 * Displays modules relevant to logistics operations
 */
@Component({
  selector: 'app-logistics-operator',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    DashboardStatsComponent,
    DashboardSection,
    QuickAccessGrid,
    ActivityFeed
  ],
  template: `
    <div class="logistics-operator-dashboard">
      <!-- Dashboard Overview -->
      <app-dashboard-section
        title="Logistics Operations Overview"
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
    </div>
  `,
  styles: [`
    .logistics-operator-dashboard {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
  `]
})
export class LogisticsOperator implements OnInit {
  dashboardStats: DashboardStat[] = [];
  isLoading = true;

  quickAccessModules: ModuleCardData[] = [
    {
      title: 'Staff Management',
      description: 'Register and manage operating staff members - track availability and qualifications for resource assignment',
      icon: 'fa fa-users',
      link: '/logistics-operator/staff',
      priority: true
    },
    {
      title: 'Physical Resources',
      description: 'Create, update, and deactivate physical resources (cranes, forklifts, trucks, containers) for accurate planning',
      icon: 'fa fa-cubes',
      link: '/logistics-operator/resources',
      priority: true
    },
    {
      title: 'Qualifications',
      description: 'Register and manage staff qualifications, skills, and certifications required for port operations',
      icon: 'fa fa-certificate',
      link: '/logistics-operator/qualifications'
    },
    {
      title: 'Generate Operation Plans',
      description: 'Generate and preview optimized operation plans for vessel visits using different scheduling algorithms',
      icon: 'fa fa-magic',
      link: '/logistics-operator/operation-plans/generate',
      priority: true,
      badge: 'New'
    },
    {
      title: 'View Operation Plans',
      description: 'Search, filter, and analyze persisted operation plans with detailed operation sequences and timings',
      icon: 'fa fa-list-alt',
      link: '/logistics-operator/operation-plans/list',
      priority: true,
      badge: 'New'
    },
    {
      title: 'Resource Allocation',
      description: 'Query and analyze resource allocation across operation plans - track usage of cranes, trucks, staff, and storage areas',
      icon: 'fa fa-chart-bar',
      link: '/logistics-operator/resources-allocation',
      priority: true,
      badge: 'New'
    },
    {
      title: 'Daily Scheduling',
      description: 'Generate optimized daily schedules for vessel loading/unloading operations with multi-crane support',
      icon: 'fa fa-calendar-check-o',
      link: '/logistics-operator/scheduling',
      priority: true
    },
    {
      title: 'Vessel Visit Execution',
      description: 'Monitor and manage vessel visit executions - track actual arrival, berth times, and operational metrics',
      icon: 'fa fa-ship',
      link: '/logistics-operator/vessel-visit-execution',
      priority: true
    },
    {
      title: 'VVE Operations Management',
      description: 'Update in-progress VVE operations - track execution progress, modify times, and manage resource usage (US 4.1.9)',
      icon: 'fa fa-cogs',
      link: '/logistics-operator/vessel-visit-execution/operations',
      priority: true,
      badge: 'New'
    },
    {
      title: 'Complementary Tasks',
      description: 'Record and manage complementary tasks during vessel visits - track inspections, maintenance, and non-cargo activities',
      icon: 'fa fa-tasks',
      link: '/complementary-tasks',
      priority: true,
      badge: 'New'
    },
    {
      title: 'Incident Management',
      description: 'Report and manage operational incidents - track active disruptions, associate affected VVEs, and analyze impact',
      icon: 'fa fa-warning',
      link: '/logistics-operator/incidents',
      priority: true,
    },
    {
      title: '3D Port Visualization',
      description: 'View vessels and major resources (ship-to-shore cranes, yard gantry cranes) in 3D environment',
      icon: 'fa fa-cube',
      link: '/logistics-operator/3d-view'
    }
  ];

  recentActivities: ActivityItem[] = [
    {
      title: 'Staff Registration',
      description: 'New staff member registered: John Smith',
      timestamp: '15 minutes ago',
      icon: 'fa fa-user-plus',
      iconType: 'success'
    },
    {
      title: 'Maintenance Scheduled',
      description: 'Crane #5 scheduled for maintenance',
      timestamp: '45 minutes ago',
      icon: 'fa fa-wrench',
      iconType: 'warning'
    },
    {
      title: 'Schedule Generated',
      description: 'Daily schedule generated for 12 operations',
      timestamp: '1 hour ago',
      icon: 'fa fa-calendar-check-o',
      iconType: 'default'
    },
    {
      title: 'Certification Updated',
      description: 'Forklift operator certification updated',
      timestamp: '2 hours ago',
      icon: 'fa fa-certificate',
      iconType: 'success'
    }
  ];

  constructor(
    private router: Router,
    private permissionsService: PermissionsService,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    this.loadMetrics();
  }

  private loadMetrics(): void {
    this.isLoading = true;
    this.dashboardService.getLogisticsOperatorMetrics().subscribe(
      (metrics) => {
        this.dashboardStats = [
          {
            title: 'Active Staff',
            value: metrics.availableStaff.toString(),
            icon: 'fa fa-users',
            color: '#0172b1',
            trend: { value: 5, isPositive: true }
          },
          {
            title: 'Available Resources',
            value: metrics.totalDocks.toString(),
            icon: 'fa fa-cubes',
            color: '#00b0f0',
            trend: { value: 8, isPositive: true }
          },
          {
            title: 'Active Qualifications',
            value: '18',
            icon: 'fa fa-certificate',
            color: '#f6ad55'
          },
          {
            title: 'Scheduled Operations',
            value: metrics.pendingOperations.toString(),
            icon: 'fa fa-calendar-check-o',
            color: '#fc8181',
            trend: { value: 3, isPositive: true }
          }
        ];
        this.isLoading = false;
      },
      (error) => {
        console.error('Error loading dashboard metrics:', error);
        this.isLoading = false;
      }
    );
  }
}
