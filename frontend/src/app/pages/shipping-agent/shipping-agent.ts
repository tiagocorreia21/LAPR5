import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-shipping-agent',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './shipping-agent.html',
  styleUrls: ['./shipping-agent.scss']
})
export class ShippingAgent {
  // Quick access modules for Shipping Agent Representative
  quickAccessModules = [
    {
      title: 'Vessel Visit Notifications',
      description: 'Create, submit, and manage vessel visit notifications for berthing and (un)loading operations',
      icon: '🚢',
      route: '/shipping-agent/visits',
      priority: true,
      badge: 'Primary'
    },
    {
      title: 'In-Progress Visits',
      description: 'Change or complete vessel visit notifications that are still in progress, correct errors or withdraw requests',
      icon: '📝',
      route: '/shipping-agent/visits?filter=in-progress',
      priority: true
    },
    {
      title: 'Organizations',
      description: 'Manage shipping agent organizations and their details',
      icon: '🏢',
      route: '/shipping-agent/organizations'
    }
  ];

  // Example statistics
  activeVisits = 12;
  pendingApprovals = 8;
  approvedToday = 15;
  inProgressVisits = 5;

  // Recent activity feed
  recentActivities = [
    { action: 'Visit Notification Created', vessel: 'MV Baltic Trader', time: '10 minutes ago', status: 'in-progress' },
    { action: 'Visit Approved', vessel: 'MSC Mediterranean', time: '1 hour ago', status: 'approved' },
    { action: 'Visit Updated', vessel: 'CMA CGM Explorer', time: '2 hours ago', status: 'in-progress' },
    { action: 'Visit Submitted', vessel: 'Maersk London', time: '3 hours ago', status: 'pending' }
  ];

  constructor(private router: Router) {}

  navigateToVisits() {
    this.router.navigate(['/shipping-agent/visits']);
  }

  navigateToCreateVisit() {
    this.router.navigate(['/shipping-agent/visits/new']);
  }

  navigateToInProgress() {
    this.router.navigate(['/shipping-agent/visits'], { queryParams: { filter: 'in-progress' } });
  }

  navigateToOrganizations() {
    this.router.navigate(['/shipping-agent/organizations']);
  }
}

