import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { PermissionsService } from '../../services/permissions.service';
import { DashboardService } from '../../services/dashboard.service';
import { DashboardStatsComponent, DashboardStat } from '../../components/dashboard-stats/dashboard-stats.component';
import { DashboardSection } from '../../components/dashboard-section/dashboard-section.component';
import { QuickAccessGrid } from '../../components/quick-access-grid/quick-access-grid.component';
import { ModuleCardData } from '../../components/module-card/module-card';

/**
 * Shipping Agent Dashboard
 * Displays only modules relevant to shipping agent operations
 */
@Component({
  selector: 'app-shipping-agent-dashboard',
  standalone: true,
  imports: [CommonModule, DashboardStatsComponent, RouterModule, DashboardSection, QuickAccessGrid],
  template: `
    <div class="shipping-agent-dashboard">
      <!-- Dashboard Overview -->
      <app-dashboard-section
        title="Shipping Operations"
        headerIcon="fa fa-tachometer">
        <app-dashboard-stats [stats]="dashboardStats"></app-dashboard-stats>
      </app-dashboard-section>

      <!-- Quick Access Modules -->
      <app-dashboard-section
        title="Quick Access"
        headerIcon="fa fa-rocket">
        <app-quick-access-grid [modules]="quickAccessModules"></app-quick-access-grid>
      </app-dashboard-section>
    </div>
  `,
  styles: [`
    .shipping-agent-dashboard {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }
  `]
})
export class ShippingAgentDashboard implements OnInit {
  dashboardStats: DashboardStat[] = [];
  isLoading = true;

  quickAccessModules: ModuleCardData[] = [
    {
      title: 'Minhas Submissões (SAR)',
      description: 'Veja e edite as notificações de visita submetidas por si enquanto Shipping Agent.',
      icon: 'fa fa-list-alt',
      link: '/shipping-agent/vessel-visit-notifications',
      priority: true
    },
    {
      title: 'Organizações de Agentes',
      description: 'Gerir e visualizar organizações de agentes de navegação.',
      icon: 'fa fa-building',
      link: '/shipping-agent/organizations'
    }
  ];

  constructor(
    public permissionsService: PermissionsService,
    private dashboardService: DashboardService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('SHIPPING_AGENT');
    this.loadMetrics();
  }

  private loadMetrics(): void {
    this.isLoading = true;
    console.log('🚢 Shipping Agent Dashboard - Starting to load metrics...');

    this.dashboardService.getBasicMetrics().subscribe(
      (metrics) => {
        console.log('✅ Shipping Agent metrics loaded successfully:', metrics);

        this.dashboardStats = [
          {
            title: 'Total Docks',
            value: metrics.totalDocks.toString(),
            icon: 'fa fa-anchor',
            color: '#0172b1',
            trend: { value: 7, isPositive: true }
          },
          {
            title: 'Available Staff',
            value: metrics.availableStaff.toString(),
            icon: 'fa fa-users',
            color: '#00b0f0'
          },
          {
            title: 'Storage Capacity Used',
            value: `${metrics.storageOccupancyPercent}%`,
            icon: 'fa fa-warehouse',
            color: '#f6ad55',
            trend: { value: metrics.storageOccupancyPercent, isPositive: false }
          },
          {
            title: 'Total Resources',
            value: metrics.totalResources.toString(),
            icon: 'fa fa-cube',
            color: '#48bb78',
            trend: { value: metrics.availableResources, isPositive: true }
          },
          {
            title: 'Available Qualifications',
            value: metrics.totalQualifications.toString(),
            icon: 'fa fa-certificate',
            color: '#fc8181'
          },
          {
            title: 'System Users',
            value: metrics.totalUsers.toString(),
            icon: 'fa fa-user-circle',
            color: '#9f7aea'
          }
        ];

        this.isLoading = false;
        console.log('✅ Shipping Agent dashboard stats updated');
      },
      (error) => {
        console.error('❌ Error loading Shipping Agent metrics:', error);
        this.isLoading = false;
      }
    );
  }
}

