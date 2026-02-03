import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd } from '@angular/router';
import { PermissionsService, UserRole, Resource } from '../../services/permissions.service';
import { LanguageService, Language } from '../../services/language.service';
import { filter } from 'rxjs/operators';
import { Subscription } from 'rxjs';
import { ProfileComponent } from '../../components/profile.component';
import { LogoutButtonComponent } from '../../components/logout-button.component';

interface SidebarNavItem {
  labelKey: string;  // Translation key instead of static label
  route: string;
  icon: string;
  permission?: { resource: Resource; action: 'read' };
  roles?: UserRole[];
  highlight?: boolean;  // Para destacar visualmente o item
  badge?: string;       // Badge opcional (ex: "NEW", número)
}

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive, LogoutButtonComponent, ProfileComponent],
  templateUrl: './main-layout.html',
  styleUrls: ['./main-layout.scss']
})
export class MainLayoutComponent implements OnInit, OnDestroy {
  currentRole: UserRole | null = null;
  currentLanguage: Language = 'PT';
  private routerSubscription?: Subscription;
  private languageSubscription?: Subscription;
  private roleSubscription?: Subscription;

  private sidebarNavItems: SidebarNavItem[] = [
    // Admin items
    {
      labelKey: 'systemSettings',
      route: '/settings',
      icon: 'fa fa-cog',
      roles: ['ADMIN']
    },
    {
      labelKey: 'systemUsers',
      route: '/admin/system-users',
      icon: 'fa fa-user-shield',
      roles: ['ADMIN']
    },
    {
      labelKey: 'userManagement',
      route: '/users',
      icon: 'fa fa-users',
      roles: ['ADMIN']
    },

    // Port Authority items
    {
      labelKey: 'dockManagement',
      route: '/docks',
      icon: 'fa fa-anchor',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'representatives',
      route: '/agent-representatives',
      icon: 'fa fa-user-tie',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'shippingAgents',
      route: '/shipping-agents',
      icon: 'fa fa-building',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'storageAreas',
      route: '/storage-areas',
      icon: 'fa fa-warehouse',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'vesselRecords',
      route: '/vessels',
      icon: 'fa fa-anchor',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'vesselTypes',
      route: '/vessel-types',
      icon: 'fa fa-ship',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'incidentTypes',
      route: '/incident-types',
      icon: 'fa fa-exclamation-triangle',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },
    {
      labelKey: 'visitNotifications',
      route: '/vessel-notifications',
      icon: 'fa fa-bell',
      roles: ['ADMIN', 'PORT_AUTHORITY']
    },

    // Logistics Operator items
    {
      labelKey: 'dailyScheduling',
      route: '/logistics-operator/scheduling',
      icon: 'fa fa-calendar-check-o',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'operationPlans',
      route: '/logistics-operator/operation-plans',
      icon: 'fa fa-tasks',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'complementaryTasks',
      route: '/complementary-tasks',
      icon: 'fa fa-tasks',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'incidentManagement',
      route: '/logistics-operator/incidents',
      icon: 'fa fa-warning',
      roles: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'vveHistory',
      route: '/vve-history',
      icon: 'fa fa-history',
      roles: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'vveOperationsManagement',
      route: '/logistics-operator/vessel-visit-execution/operations',
      icon: 'fa fa-cogs',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'missingOperationPlans',
      route: '/logistics-operator/missing-operation-plans',
      icon: 'fa fa-exclamation-triangle',
      roles: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'physicalResources',
      route: '/logistics-operator/resources',
      icon: 'fa fa-cubes',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'qualifications',
      route: '/logistics-operator/qualifications',
      icon: 'fa fa-certificate',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'staff',
      route: '/logistics-operator/staff',
      icon: 'fa fa-users',
      roles: ['ADMIN', 'LOGISTICS_OPERATOR']
    },
    {
      labelKey: 'mySubmissionsSAR',
      route: '/shipping-agent/vessel-visit-notifications',
      icon: 'fa fa-list-alt',
      roles: ['ADMIN', 'SHIPPING_AGENT']
    },
    {
      labelKey: 'agentOrganizations',
      route: '/shipping-agents',
      icon: 'fa fa-building-o',
      roles: ['ADMIN', 'SHIPPING_AGENT']
    },
    {
      labelKey: 'agentRepresentatives',
      route: '/agent-representatives',
      icon: 'fa fa-id-card',
      roles: ['ADMIN', 'SHIPPING_AGENT']
    }
  ];

  constructor(
    private permissionsService: PermissionsService,
    private router: Router,
    private languageService: LanguageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    // Subscribe to Auth0 role changes reactively (recommended approach)
    this.roleSubscription = this.permissionsService.getCurrentRole$().subscribe(role => {
      console.log('[MainLayoutComponent] Role updated from Auth0:', role);
      this.currentRole = role;
      // Trigger change detection to update sidebar immediately
      this.cdr.detectChanges();
      console.log('[MainLayoutComponent] Change detection triggered');
    });

    this.currentLanguage = this.languageService.getCurrentLanguage();

    this.routerSubscription = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Role is already updated reactively via roleSubscription
      console.log('[MainLayoutComponent] Route changed. Current role:', this.currentRole);
    });

    this.languageSubscription = this.languageService.currentLanguage$.subscribe(
      language => this.currentLanguage = language
    );
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    if (this.languageSubscription) {
      this.languageSubscription.unsubscribe();
    }
    if (this.roleSubscription) {
      this.roleSubscription.unsubscribe();
    }
  }

  getRoleDisplayName(role: UserRole | null): string {
    if (!role) {
      return this.t('loading') || 'Loading...';
    }
    const roleMap: Record<UserRole, string> = {
      'ADMIN': this.t('administrator'),
      'PORT_AUTHORITY': this.t('portAuthorityOfficer'),
      'LOGISTICS_OPERATOR': this.t('logisticsOperator'),
      'SHIPPING_AGENT': this.t('shippingAgent')
    };
    return roleMap[role];
  }

  getHomePath(): string {
    if (!this.currentRole) {
      return '/'; // Default fallback
    }
    const homePaths: Record<UserRole, string> = {
      'ADMIN': '/admin',
      'PORT_AUTHORITY': '/port-authority',
      'LOGISTICS_OPERATOR': '/logistics-operator',
      'SHIPPING_AGENT': '/shipping-agent'
    };
    return homePaths[this.currentRole];
  }

  setLanguage(language: Language): void {
    this.languageService.setLanguage(language);
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }

  /**
   * Update missing operation plans count badge
   */
  updateMissingPlansCount(): void {
    console.log('[MainLayoutComponent] Fetching missing plans count...');
  }

  getVisibleSidebarItems(): SidebarNavItem[] {
    console.log('[MainLayoutComponent] Filtering sidebar items for role:', this.currentRole);
    console.log('[MainLayoutComponent] Total items before filter:', this.sidebarNavItems.length);

    const visibleItems = this.sidebarNavItems.filter(item => {
      if (item.roles) {
        const hasRole = item.roles.includes(this.currentRole!);
        if (!hasRole) {
          // console.log(`[MainLayoutComponent] ❌ Item "${item.labelKey}" requires roles ${item.roles.join(', ')}, user has ${this.currentRole}`);
          return false;
        } else {
          // console.log(`[MainLayoutComponent] ✅ Item "${item.labelKey}" allowed for role ${this.currentRole}`);
        }
      }

      if (item.permission) {
        const canAccess = this.permissionsService.can(
          item.permission.resource,
          item.permission.action
        );
        // console.log(`[MainLayoutComponent] Permission check for "${item.labelKey}": ${canAccess}`);
        return canAccess;
      }

      return true;
    });

    console.log('[MainLayoutComponent] Visible items after filter:', visibleItems.length, visibleItems.map(i => i.labelKey));
    return visibleItems;
  }
}

