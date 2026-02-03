import {Routes} from '@angular/router';
import { authGuardFn } from './guards/auth.guard';
import { roleGuardFn } from './guards/role.guard';

export const routes: Routes = [
  // Initial/Welcome page (public)
  {
    path: '',
    loadComponent: () =>
      import('./pages/initicialPage/initialPage').then(m => m.InitialPage),
    title: 'Welcome',
    pathMatch: 'full'
  },

  // Auth callback handler - redirects based on role after login
  {
    path: 'callback',
    loadComponent: () =>
      import('./components/auth-callback.component').then(m => m.AuthCallbackComponent),
    title: 'Completing Sign In'
  },

  // Unauthorized access page
  {
    path: 'unauthorized',
    loadComponent: () =>
      import('./components/unauthorized.component').then(m => m.UnauthorizedComponent),
    title: 'Access Denied'
  },

  // Login page (separate from main layout) - kept for compatibility
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login').then(m => m.Login),
    title: 'Login'
  },

  // Auth0 Demo page
  {
    path: 'auth0-demo',
    loadComponent: () =>
      import('./pages/auth0-demo.component').then(m => m.Auth0DemoComponent),
    title: 'Auth0 Demo'
  },

  // Activation page for new users
  {
    path: 'activate',
    loadComponent: () =>
      import('./pages/activation/activation.component').then(m => m.ActivationComponent),
    canActivate: [authGuardFn],
    title: 'Activate Account'
  },

  // Admin Dashboard (Auth0 role: 'admin')
  {
    path: 'admin',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
    canActivate: [authGuardFn, roleGuardFn(['Administrator'])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/admin/admin-dashboard').then(m => m.AdminDashboard),
        title: 'Administrator'
      },
      {
        path: 'vessel-visit-execution',
        loadComponent: () =>
          import('./components/vve/vve').then(m => m.Vve),
        title: 'Vessel Visit Execution'
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./modules/user-profile/user-profile.component').then(m => m.UserProfileComponent),
        title: 'User Profile'
      },
      {
        path: 'operation-plans/generate',
        loadComponent: () =>
          import('./modules/operation-plan-generation/operation-plan-generation.component').then(m => m.OperationPlanGenerationComponent),
        title: 'Generate Operation Plans'
      },
      {
        path: 'operation-plans/list',
        loadComponent: () =>
          import('./modules/operation-plan-list/operation-plan-list.component').then(m => m.OperationPlanListComponent),
        title: 'Operation Plan Listing'
      }
    ]
  },

  // Port Authority Dashboard (Auth0 role: 'port_authority' or 'admin')
  {
    path: 'port-authority',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'PortAuthority'])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/port-authority/port-authority-dashboard').then(m => m.PortAuthorityDashboard),
        title: 'Port Authority'
      },
      {
        path: '3d-view',
        loadComponent: () =>
          import('./modules/3d-view/3d-view.module').then(m => m.ThreeDViewModule),
        title: '3D Port Visualization'
      },
      {
        path: 'sao',
        loadComponent: () =>
          import('./components/sao/sao').then(m => m.Sao),
        title: 'Shipping Agent Organizations'
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./modules/user-profile/user-profile.component').then(m => m.UserProfileComponent),
        title: 'User Profile'
      }
    ]
  },

  // Logistics Operator Dashboard and Routes (Auth0 role: 'LogisticOperator', 'PortAuthority', or 'Administrator')
  {
    path: 'logistics-operator',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'PortAuthority', 'LogisticOperator'])],
    children: [
      {
        path: '',
        loadComponent: () =>
          import('./pages/logistics-operator/logistics-operator').then(m => m.LogisticsOperator),
        title: 'Logistics Operator'
      },
      {
        path: 'staff',
        loadComponent: () =>
          import('./modules/staff-management/staff-management.module').then(m => m.StaffManagementModule),
        title: 'Staff Management'
      },
      {
        path: 'resources',
        loadComponent: () =>
          import('./modules/resources-management/resources-management.module').then(m => m.ResourcesManagementModule),
        title: 'Physical Resources'
      },
      {
        path: 'qualifications',
        loadComponent: () =>
          import('./modules/qualifications-management/qualifications-management.module').then(m => m.QualificationsManagementModule),
        title: 'Qualifications'
      },
      {
        path: '3d-view',
        loadComponent: () =>
          import('./modules/3d-view/3d-view.module').then(m => m.ThreeDViewModule),
        title: '3D Port Visualization'
      },
      {
        path: 'scheduling',
        loadComponent: () =>
          import('./modules/scheduling/scheduling.module').then(m => m.SchedulingModule),
        title: 'Daily Scheduling'
      },
      {
        path: 'missing-operation-plans',
        loadComponent: () =>
          import('./modules/missing-operation-plans/missing-operation-plans.module').then(m => m.MissingOperationPlansModule),
        title: 'Missing Operation Plans'
      },
      {
        path: 'vessel-visit-execution',
        loadComponent: () =>
          import('./components/vve/vve').then(m => m.Vve),
        title: 'Vessel Visit Execution'
      },
      {
        path: 'vessel-visit-execution/operations',
        loadComponent: () =>
          import('./components/vve-operations/vve-operations.component').then(m => m.VveOperationsComponent),
        title: 'Manage VVE Operations'
      },
      {
        path: 'operation-plans',
        loadComponent: () =>
          import('./modules/operation-plans-board/operation-plans-board.component').then(m => m.OperationPlansBoardComponent),
        title: 'Operation Plans Board'
      },
      {
        path: 'resources-allocation',
        loadComponent: () =>
          import('./components/resources-allocation/resources-allocation').then(m => m.ResourcesAllocation),
        title: 'Resource Allocation Query'
      },
      {
        path: 'incidents',
        loadComponent: () =>
          import('./modules/incident-management/incident-management.module').then(m => m.IncidentManagementModule),
        title: 'Incident Management'
      },
      {
        path: 'profile',
        loadComponent: () =>
          import('./modules/user-profile/user-profile.component').then(m => m.UserProfileComponent),
        title: 'User Profile'
      }
    ]
  },

  // Shipping Agent Dashboard (Auth0 role: 'ShippingAgent' or 'Administrator')
  {
    path: 'shipping-agent',
    canActivate: [authGuardFn, roleGuardFn(['Administrator', 'ShippingAgent'])],
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
    children: [
      {
        path: '',
        canActivate: [authGuardFn],
        loadComponent: () =>
          import('./pages/shipping-agent/shipping-agent-dashboard').then(m => m.ShippingAgentDashboard),
        title: 'Shipping Agent'
      },
      {
        path: 'vessel-visit-notifications',
        loadComponent: () =>
          import('./modules/vessel-visit-notifications/vessel-visit-notifications.module').then(m => m.VesselVisitNotificationsModule),
        title: 'Minhas Submissões (SAR)'
      },
      {
        path: 'organizations',
        loadComponent: () =>
          import('./pages/shipping-agent/organizations/organizations-list').then(m => m.OrganizationsListComponent),
        title: 'Shipping Agent Organizations'
      }
    ]
  },

  // Main application with layout (other routes)
  {
    path: '',
    loadComponent: () =>
      import('./layouts/main-layout/main-layout').then(m => m.MainLayoutComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./pages/dashboard/dashboard').then(m => m.Dashboard),
        title: 'Dashboard'
      },
      {
        path: 'profile',
        canActivate: [authGuardFn],
        loadComponent: () =>
          import('./modules/user-profile/user-profile.component').then(m => m.UserProfileComponent),
        title: 'User Profile'
      },

      // User Management (Admin only - Auth0 role-based)
      {
        path: 'users',
        loadComponent: () =>
          import('./modules/user-management/user-management.module').then(m => m.UserManagementModule),
        canActivate: [authGuardFn, roleGuardFn(['Administrator'])], // Requires Auth0 Administrator role
        title: 'User Management'
      },
      {
        path: 'docks',
        loadComponent: () =>
          import('./modules/docks-management/docks-management.module').then(m => m.DocksManagementModule),
        title: 'Docks Management'
      },
      {
        path: 'settings',
        loadComponent: () =>
          import('./modules/system-settings/system-settings.module').then(m => m.SystemSettingsModule),
        // canActivate: [roleGuard], // Desativado para desenvolvimento
        // data: { allowedRoles: ['ADMIN'] },
        title: 'System Settings'
      },

      // Port Authority Modules
      {
        path: 'vessel-types',
        loadComponent: () =>
          import('./modules/vessel-type-management/vessel-type-management.module').then(m => m.VesselTypeManagementModule),
        title: 'Vessel Type Management'
      },
      {
        path: 'incident-types',
        loadComponent: () =>
          import('./modules/incident-type-management/incident-type-management.module').then(m => m.IncidentTypeManagementModule),
        title: 'Incident Type Management'
      },
      {
        path: 'incidents',
        loadComponent: () =>
          import('./modules/incident-management/incident-management.module').then(m => m.IncidentManagementModule),
        title: 'Incident Management'
      },
      {
        path: 'vessels',
        loadComponent: () =>
          import('./modules/vessel-records-management/vessel-records-management.module').then(m => m.VesselRecordsManagementModule),
        title: 'Vessel Records'
      },
      {
        path: 'storage-areas',
        loadComponent: () =>
          import('./modules/storage-areas-management/storage-areas-management.module').then(m => m.StorageAreasManagementModule),
        title: 'Storage Areas'
      },
      {
        path: 'shipping-agents',
        loadComponent: () =>
          import('./modules/shipping-agent-organizations/shipping-agent-organizations.module').then(m => m.ShippingAgentOrganizationsModule),
        title: 'Shipping Agents'
      },
      {
        path: 'agent-representatives',
        loadComponent: () =>
          import('./modules/shipping-agent-representatives/shipping-agent-representatives.module').then(m => m.ShippingAgentRepresentativesModule),
        title: 'Agent Representatives'
      },
      {
        path: 'vessel-notifications',
        loadComponent: () =>
          import('./modules/vessel-visit-notifications/vessel-visit-notifications.module').then(m => m.VesselVisitNotificationsModule),
        title: 'Vessel Visit Notifications'
      },

      // Logistics Operator Modules
      {
        path: 'staff',
        loadComponent: () =>
          import('./modules/staff-management/staff-management.module').then(m => m.StaffManagementModule),
        title: 'Staff Management'
      },
      {
        path: 'complementary-tasks',
        loadComponent: () =>
          import('./modules/complementary-tasks-management/complementary-tasks-management.module').then(m => m.ComplementaryTasksManagementModule),
        title: 'Complementary Tasks & Categories'
      },
      {
        path: 'vve-history',
        loadComponent: () =>
          import('./modules/vve-history/vve-history.module').then(m => m.VveHistoryModule),
        canActivate: [authGuardFn, roleGuardFn(['Administrator', 'PortAuthority', 'LogisticOperator'])],
        title: 'VVE History'
      }
    ]
  },

  // Standalone routes (outside main layout)
  {
    path: 'cube',
    loadComponent: () =>
      import('./components/cube/cube').then(m => m.Cube),
    title: '3D Cube'
  }
];

export default routes;
