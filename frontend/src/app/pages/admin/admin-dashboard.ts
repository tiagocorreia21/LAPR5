import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { PermissionsService } from '../../services/permissions.service';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardStatsComponent, DashboardStat } from '../../components/dashboard-stats/dashboard-stats.component';
import { DashboardSection } from '../../components/dashboard-section/dashboard-section.component';
import { ActionButtonsGrid } from '../../components/action-buttons-grid/action-buttons-grid.component';
import { ActionButtonData } from '../../components/action-button/action-button.component';
import { StatusGrid } from '../../components/status-grid/status-grid.component';
import { StatusCardData } from '../../components/status-card/status-card.component';
import { ActivityFeed, ActivityItem } from '../../components/activity-feed/activity-feed.component';

/**
 * Admin Dashboard
 * Full access to all system modules and settings
 */
@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    DashboardStatsComponent,
    DashboardSection,
    ActionButtonsGrid,
    StatusGrid,
    ActivityFeed
  ],
  template: `
    <div class="admin-dashboard">
      <!-- Dashboard Overview Section -->
      <app-dashboard-section
        title="System Overview"
        headerIcon="fa fa-tachometer">
        <app-dashboard-stats [stats]="dashboardStats"></app-dashboard-stats>
      </app-dashboard-section>

      <!-- Quick Actions -->
      <app-dashboard-section
        title="Quick Actions"
        headerIcon="fa fa-bolt"
        [contained]="true">
        <app-action-buttons-grid [actions]="quickActions"></app-action-buttons-grid>
      </app-dashboard-section>

      <!-- System Status -->
      <app-dashboard-section
        title="System Status"
        headerIcon="fa fa-server"
        [contained]="true">
        <app-status-grid [statuses]="systemStatuses"></app-status-grid>
      </app-dashboard-section>

      <!-- Recent Activity -->
      <app-dashboard-section
        title="Recent System Activity"
        headerIcon="fa fa-history"
        [contained]="true">
        <app-activity-feed [activities]="recentActivities"></app-activity-feed>
      </app-dashboard-section>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
  `]
})
export class AdminDashboard implements OnInit {
  dashboardStats: DashboardStat[] = [];
  isLoading = true;

  quickActions: ActionButtonData[] = [
    {
      icon: 'fa fa-user-shield',
      label: 'System Users & Invitations',
      link: '/admin/system-users'
    },
    {
      icon: 'fa fa-ship',
      label: 'Vessel Visit Notifications',
      link: '/vessel-visit-notifications'
    },
    {
      icon: 'fa fa-anchor',
      label: 'Vessel Visit Execution',
      link: '/admin/vessel-visit-execution'
    },
    {
      icon: 'fa fa-magic',
      label: 'Generate Operation Plans',
      link: '/admin/operation-plans/generate'
    },
    {
      icon: 'fa fa-list-alt',
      label: 'View Operation Plans',
      link: '/admin/operation-plans/list'
    },
    {
      icon: 'fa fa-chart-bar',
      label: 'Resource Allocation',
      link: '/admin/resources-allocation'
    },
    {
      icon: 'fa fa-users',
      label: 'Gestão de Utilizadores',
      link: '/users'
    },
    {
      icon: 'fa fa-anchor',
      label: 'Dock Management',
      link: '/docks'
    },
    {
      icon: 'fa fa-tasks',
      label: 'Complementary Tasks',
      link: '/complementary-tasks'
    },
    {
      icon: 'fa fa-cog',
      label: 'System Settings',
      link: '/settings'
    },
    {
      icon: 'fa fa-file-text',
      label: 'View Reports'
    },
    {
      icon: 'fa fa-chart-bar',
      label: 'Analytics'
    }
  ];

  systemStatuses: StatusCardData[] = [
    {
      title: 'Database',
      status: 'online',
      statusLabel: 'Online',
      detail: 'Response: 12ms',
      icon: 'fa fa-check-circle'
    },
    {
      title: 'API Server',
      status: 'online',
      statusLabel: 'Online',
      detail: 'Uptime: 99.9%',
      icon: 'fa fa-check-circle'
    },
    {
      title: 'Storage',
      status: 'warning',
      statusLabel: 'Warning',
      detail: '76% Used',
      icon: 'fa fa-exclamation-triangle'
    },
    {
      title: 'Backup',
      status: 'online',
      statusLabel: 'Success',
      detail: 'Last: 2 hours ago',
      icon: 'fa fa-check-circle'
    }
  ];

  recentActivities: ActivityItem[] = [];

  constructor(
    public permissionsService: PermissionsService,
    private router: Router,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    console.log('🔧 AdminDashboard ngOnInit - Setting role to ADMIN');
    this.permissionsService.setUserRole('ADMIN');
    console.log('✅ AdminDashboard - Role set to:', this.permissionsService.getUserRole());
    this.loadMetrics();
    this.loadRecentActivities();
  }

  private loadRecentActivities(): void {
    // Mock recent activities for now
    this.recentActivities = [
      {
        title: 'New User Registration',
        description: 'User John Doe registered to the system',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        icon: 'fa fa-user-plus',
        iconType: 'default' as const
      },
      {
        title: 'Dock Assignment Updated',
        description: 'Dock B3 assigned to Vessel MV Atlantic',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        icon: 'fa fa-anchor',
        iconType: 'success' as const
      },
      {
        title: 'System Maintenance Completed',
        description: 'Scheduled maintenance completed successfully',
        timestamp: new Date(Date.now() - 10800000).toISOString(),
        icon: 'fa fa-check-circle',
        iconType: 'success' as const
      }
    ];
  }

  private loadMetrics(): void {
    this.isLoading = true;
    console.log('🔧 Admin Dashboard - Starting to load metrics...');

    this.dashboardService.getAdminMetrics().subscribe(
      (metrics) => {
        console.log('✅ Admin metrics loaded successfully:', metrics);

        this.dashboardStats = [
          {
            title: 'Total Users',
            value: metrics.totalUsers.toString(),
            icon: 'fa fa-users',
            color: '#0172b1',
            trend: { value: metrics.activeUsers, isPositive: true }
          },
          {
            title: 'Active Docks',
            value: metrics.activeDocks.toString(),
            icon: 'fa fa-anchor',
            color: '#00b0f0',
            trend: { value: metrics.dockOccupancy, isPositive: true }
          },
          {
            title: 'Available Staff',
            value: metrics.availableStaff.toString(),
            icon: 'fa fa-ship',
            color: '#48bb78',
            trend: { value: 8, isPositive: true }
          },
          {
            title: 'System Status',
            value: metrics.systemStatus === 'online' ? 'Online' : metrics.systemStatus,
            icon: 'fa fa-check-circle',
            color: '#68d391'
          },
          {
            title: 'Available Resources',
            value: metrics.availableResources.toString(),
            icon: 'fa fa-cube',
            color: '#f6ad55'
          },
          {
            title: 'Total Qualifications',
            value: metrics.totalQualifications.toString(),
            icon: 'fa fa-certificate',
            color: '#9f7aea'
          },
          {
            title: 'Vessel Visits',
            value: metrics.totalVesselVisits.toString(),
            icon: 'fa fa-ship',
            color: '#0172b1',
            trend: { value: metrics.inProgressVesselVisits, isPositive: true }
          },
          {
            title: 'Pending Approvals',
            value: metrics.pendingVesselVisits.toString(),
            icon: 'fa fa-clock',
            color: '#f6ad55'
          },
          {
            title: 'Approved Visits',
            value: metrics.approvedVesselVisits.toString(),
            icon: 'fa fa-check-circle',
            color: '#48bb78'
          },
          {
            title: 'Rejected Visits',
            value: metrics.rejectedVesselVisits.toString(),
            icon: 'fa fa-times-circle',
            color: '#f56565'
          }
        ];

        this.isLoading = false;
        console.log('✅ Admin dashboard stats updated');
      },
      (error) => {
        console.error('❌ Error loading admin dashboard metrics:', error);
        this.isLoading = false;
      }
    );
  }

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }
}

