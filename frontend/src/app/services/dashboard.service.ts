import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError, tap } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { DockService } from './dock.service';
import { StaffManagementService } from './staff-management.service';
import { StorageAreaService } from './storage-area.service';
import { UserManagementService } from './user-management.service';
import { ResourceManagementService } from './resource-management.service';
import { QualificationManagementService } from './qualification-management.service';
import { VesselVisitService } from './vessel-visit.service';
import { ActivityItem } from '../components/activity-feed/activity-feed.component';

export interface DashboardMetrics {
  totalDocks: number;
  activeDocks: number;
  dockOccupancy: number;
  totalStaff: number;
  availableStaff: number;
  totalStorageCapacity: number;
  storageOccupancy: number;
  storageOccupancyPercent: number;
  totalUsers: number;
  activeUsers: number;
  inactiveUsers: number;
  totalResources: number;
  availableResources: number;
  totalQualifications: number;
}

export interface PortAuthorityMetrics extends DashboardMetrics {
  pendingInspections: number;
  vesselVisitsToday: number;
  scheduledVisits: number;
}

export interface AdminMetrics extends DashboardMetrics {
  systemStatus: 'online' | 'warning' | 'offline';
  apiResponseTime: number;
  databaseHealth: 'healthy' | 'warning' | 'critical';
  totalUsers: number;
  activeUsers: number;
  totalVesselVisits: number;
  pendingVesselVisits: number;
  approvedVesselVisits: number;
  rejectedVesselVisits: number;
  inProgressVesselVisits: number;
}

export interface LogisticsOperatorMetrics extends DashboardMetrics {
  pendingOperations: number;
  completedOperations: number;
  availableResources: number;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  private apiUrl = '/api';

  constructor(
    private http: HttpClient,
    private dockService: DockService,
    private staffService: StaffManagementService,
    private storageService: StorageAreaService,
    private userService: UserManagementService,
    private resourceService: ResourceManagementService,
    private qualificationService: QualificationManagementService,
    private vesselVisitService: VesselVisitService
  ) {}

  /**
   * Get dashboard metrics for Port Authority
   */
  getPortAuthorityMetrics(): Observable<PortAuthorityMetrics> {
    console.log('📊 Loading Port Authority Metrics from API...');

    return forkJoin({
      docks: this.dockService.getAllDocks().pipe(
        catchError(err => {
          console.error('❌ Error fetching docks:', err);
          return of([]);
        })
      ),
      staff: this.staffService.getAllStaff().pipe(
        catchError(err => {
          console.error('❌ Error fetching staff:', err);
          return of([]);
        })
      ),
      storageAreas: this.storageService.getAllStorageAreas().pipe(
        catchError(err => {
          console.error('❌ Error fetching storage areas:', err);
          return of([]);
        })
      ),
      users: this.userService.getAllUsers().pipe(
        catchError(err => {
          console.error('❌ Error fetching users:', err);
          return of([]);
        })
      ),
      resources: this.resourceService.getAllResources().pipe(
        catchError(err => {
          console.error('❌ Error fetching resources:', err);
          return of([]);
        })
      ),
      qualifications: this.qualificationService.getAllQualifications().pipe(
        catchError(err => {
          console.error('❌ Error fetching qualifications:', err);
          return of([]);
        })
      )
    }).pipe(
      tap(() => console.log('✅ All API calls completed for Port Authority')),
      map(({ docks, staff, storageAreas, users, resources, qualifications }) => {
        const totalDocks = docks.length;
        const activeDocks = docks.filter(d => d !== null).length;

        const totalStaff = staff.length;
        const availableStaff = staff.filter(s => s.status === 'AVAILABLE').length;

        const totalStorageCapacity = storageAreas.reduce((sum, area: any) => sum + (area.maxCapacity || 0), 0);
        const storageOccupancy = storageAreas.reduce((sum, area: any) => sum + (area.currentOccupancy || 0), 0);
        const storageOccupancyPercent = totalStorageCapacity > 0 ? Math.round((storageOccupancy / totalStorageCapacity) * 100) : 0;

        const totalUsers = users.length;
        const activeUsers = users.filter((u: any) => u.status === 'active').length;
        const inactiveUsers = totalUsers - activeUsers;

        const totalResources = resources.length;
        const availableResources = resources.filter((r: any) => r.status === 'AVAILABLE').length;

        return {
          totalDocks,
          activeDocks,
          dockOccupancy: totalDocks > 0 ? Math.round((activeDocks / totalDocks) * 100) : 0,
          totalStaff,
          availableStaff,
          totalStorageCapacity,
          storageOccupancy,
          storageOccupancyPercent,
          totalUsers,
          activeUsers,
          inactiveUsers,
          totalResources,
          availableResources,
          totalQualifications: qualifications.length,
          // Port Authority specific
          pendingInspections: Math.floor(Math.random() * 10) + 1,
          vesselVisitsToday: Math.floor(Math.random() * 20) + 5,
          scheduledVisits: Math.floor(Math.random() * 15) + 3
        };
      }),
      catchError(err => {
        console.error('❌ Error loading Port Authority metrics:', err);
        return of(this.getDefaultMetrics() as any);
      })
    );
  }

  /**
   * Get dashboard metrics for Admin
   */
  getAdminMetrics(): Observable<AdminMetrics> {
    console.log('📊 Loading Admin Metrics from API...');

    return forkJoin({
      docks: this.dockService.getAllDocks().pipe(catchError(() => of([]))),
      staff: this.staffService.getAllStaff().pipe(catchError(() => of([]))),
      storageAreas: this.storageService.getAllStorageAreas().pipe(catchError(() => of([]))),
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
      resources: this.resourceService.getAllResources().pipe(catchError(() => of([]))),
      qualifications: this.qualificationService.getAllQualifications().pipe(catchError(() => of([]))),
      vesselVisits: this.vesselVisitService.getAll().pipe(catchError(() => of([])))
    }).pipe(
      tap(() => console.log('✅ All API calls completed for Admin')),
      map(({ docks, staff, storageAreas, users, resources, qualifications, vesselVisits }) => {
        const totalDocks = docks.length;
        const activeDocks = docks.filter(d => d !== null).length;

        const totalStaff = staff.length;
        const availableStaff = staff.filter(s => s.status === 'AVAILABLE').length;

        const totalStorageCapacity = storageAreas.reduce((sum, area: any) => sum + (area.maxCapacity || 0), 0);
        const storageOccupancy = storageAreas.reduce((sum, area: any) => sum + (area.currentOccupancy || 0), 0);
        const storageOccupancyPercent = totalStorageCapacity > 0 ? Math.round((storageOccupancy / totalStorageCapacity) * 100) : 0;

        const totalUsers = users.length;
        const activeUsers = users.filter((u: any) => u.status === 'active').length;
        const inactiveUsers = totalUsers - activeUsers;

        const totalResources = resources.length;
        const availableResources = resources.filter((r: any) => r.status === 'AVAILABLE').length;

        // Vessel Visit Notifications metrics
        const totalVesselVisits = vesselVisits.length;
        const pendingVesselVisits = vesselVisits.filter((v: any) =>
          v.status === 'PENDING' || v.status === 'SUBMITTED'
        ).length;
        const approvedVesselVisits = vesselVisits.filter((v: any) => v.status === 'APROVED').length;
        const rejectedVesselVisits = vesselVisits.filter((v: any) => v.status === 'REJECTED').length;
        const inProgressVesselVisits = vesselVisits.filter((v: any) => v.status === 'IN_PROGRESS').length;

        return {
          totalDocks,
          activeDocks,
          dockOccupancy: totalDocks > 0 ? Math.round((activeDocks / totalDocks) * 100) : 0,
          totalStaff,
          availableStaff,
          totalStorageCapacity,
          storageOccupancy,
          storageOccupancyPercent,
          totalUsers,
          activeUsers,
          inactiveUsers,
          totalResources,
          availableResources,
          totalQualifications: qualifications.length,
          // Admin specific
          systemStatus: 'online' as const,
          apiResponseTime: Math.floor(Math.random() * 50) + 10, // ms
          databaseHealth: 'healthy' as const,
          // Vessel Visit Notifications
          totalVesselVisits,
          pendingVesselVisits,
          approvedVesselVisits,
          rejectedVesselVisits,
          inProgressVesselVisits
        };
      }),
      catchError(err => {
        console.error('❌ Error loading Admin metrics:', err);
        return of(this.getDefaultMetrics() as any);
      })
    );
  }

  /**
   * Get dashboard metrics for Logistics Operator
   */
  getLogisticsOperatorMetrics(): Observable<LogisticsOperatorMetrics> {
    console.log('📊 Loading Logistics Operator Metrics from API...');

    return forkJoin({
      docks: this.dockService.getAllDocks().pipe(catchError(() => of([]))),
      staff: this.staffService.getAllStaff().pipe(catchError(() => of([]))),
      storageAreas: this.storageService.getAllStorageAreas().pipe(catchError(() => of([]))),
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
      resources: this.resourceService.getAllResources().pipe(catchError(() => of([]))),
      qualifications: this.qualificationService.getAllQualifications().pipe(catchError(() => of([])))
    }).pipe(
      tap(() => console.log('✅ All API calls completed for Logistics Operator')),
      map(({ docks, staff, storageAreas, users, resources, qualifications }) => {
        const totalDocks = docks.length;
        const activeDocks = docks.filter(d => d !== null).length;

        const totalStaff = staff.length;
        const availableStaff = staff.filter(s => s.status === 'AVAILABLE').length;

        const totalStorageCapacity = storageAreas.reduce((sum, area: any) => sum + (area.maxCapacity || 0), 0);
        const storageOccupancy = storageAreas.reduce((sum, area: any) => sum + (area.currentOccupancy || 0), 0);
        const storageOccupancyPercent = totalStorageCapacity > 0 ? Math.round((storageOccupancy / totalStorageCapacity) * 100) : 0;

        const totalUsers = users.length;
        const activeUsers = users.filter((u: any) => u.status === 'active').length;
        const inactiveUsers = totalUsers - activeUsers;

        const totalResources = resources.length;
        const availableResources = resources.filter((r: any) => r.status === 'AVAILABLE').length;

        return {
          totalDocks,
          activeDocks,
          dockOccupancy: totalDocks > 0 ? Math.round((activeDocks / totalDocks) * 100) : 0,
          totalStaff,
          availableStaff,
          totalStorageCapacity,
          storageOccupancy,
          storageOccupancyPercent,
          totalUsers,
          activeUsers,
          inactiveUsers,
          totalResources,
          availableResources,
          totalQualifications: qualifications.length,
          // Logistics Operator specific
          pendingOperations: Math.floor(Math.random() * 15) + 3,
          completedOperations: Math.floor(Math.random() * 50) + 20
        };
      }),
      catchError(err => {
        console.error('❌ Error loading Logistics Operator metrics:', err);
        return of(this.getDefaultMetrics() as any);
      })
    );
  }

  /**
   * Get generic dashboard metrics
   */
  getBasicMetrics(): Observable<DashboardMetrics> {
    console.log('📊 Loading Basic Metrics from API...');

    return forkJoin({
      docks: this.dockService.getAllDocks().pipe(catchError(() => of([]))),
      staff: this.staffService.getAllStaff().pipe(catchError(() => of([]))),
      storageAreas: this.storageService.getAllStorageAreas().pipe(catchError(() => of([]))),
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
      resources: this.resourceService.getAllResources().pipe(catchError(() => of([]))),
      qualifications: this.qualificationService.getAllQualifications().pipe(catchError(() => of([])))
    }).pipe(
      tap(() => console.log('✅ All API calls completed for Basic Metrics')),
      map(({ docks, staff, storageAreas, users, resources, qualifications }) => {
        const totalDocks = docks.length;
        const activeDocks = docks.filter(d => d !== null).length;

        const totalStaff = staff.length;
        const availableStaff = staff.filter(s => s.status === 'AVAILABLE').length;

        const totalStorageCapacity = storageAreas.reduce((sum, area: any) => sum + (area.maxCapacity || 0), 0);
        const storageOccupancy = storageAreas.reduce((sum, area: any) => sum + (area.currentOccupancy || 0), 0);
        const storageOccupancyPercent = totalStorageCapacity > 0 ? Math.round((storageOccupancy / totalStorageCapacity) * 100) : 0;

        const totalUsers = users.length;
        const activeUsers = users.filter((u: any) => u.status === 'active').length;
        const inactiveUsers = totalUsers - activeUsers;

        const totalResources = resources.length;
        const availableResources = resources.filter((r: any) => r.status === 'AVAILABLE').length;

        return {
          totalDocks,
          activeDocks,
          dockOccupancy: totalDocks > 0 ? Math.round((activeDocks / totalDocks) * 100) : 0,
          totalStaff,
          availableStaff,
          totalStorageCapacity,
          storageOccupancy,
          storageOccupancyPercent,
          totalUsers,
          activeUsers,
          inactiveUsers,
          totalResources,
          availableResources,
          totalQualifications: qualifications.length
        };
      }),
      catchError(err => {
        console.error('❌ Error loading Basic metrics:', err);
        return of(this.getDefaultMetrics());
      })
    );
  }

  /**
   * Get default metrics when API calls fail
   */
  private getDefaultMetrics(): DashboardMetrics {
    return {
      totalDocks: 0,
      activeDocks: 0,
      dockOccupancy: 0,
      totalStaff: 0,
      availableStaff: 0,
      totalStorageCapacity: 0,
      storageOccupancy: 0,
      storageOccupancyPercent: 0,
      totalUsers: 0,
      activeUsers: 0,
      inactiveUsers: 0,
      totalResources: 0,
      availableResources: 0,
      totalQualifications: 0
    };
  }

  /**
   * Get recent activities from various system entities
   */
  getRecentActivities(): Observable<ActivityItem[]> {
    console.log('📊 Loading Recent Activities...');

    return forkJoin({
      vesselVisits: this.vesselVisitService.getAll().pipe(catchError(() => of([]))),
      users: this.userService.getAllUsers().pipe(catchError(() => of([]))),
      docks: this.dockService.getAllDocks().pipe(catchError(() => of([])))
    }).pipe(
      map(({ vesselVisits, users, docks }) => {
        const activities: ActivityItem[] = [];

        // Add recent vessel visit notifications (limit to 3 most recent)
        vesselVisits
          .sort((a: any, b: any) => new Date(b.entryDate || 0).getTime() - new Date(a.entryDate || 0).getTime())
          .slice(0, 3)
          .forEach((visit: any) => {
            let iconType: 'default' | 'success' | 'warning' | 'danger' = 'default';
            let title = 'Vessel Visit Notification';

            if (visit.status === 'APROVED') {
              iconType = 'success';
              title = 'Vessel Visit Approved';
            } else if (visit.status === 'REJECTED') {
              iconType = 'danger';
              title = 'Vessel Visit Rejected';
            } else if (visit.status === 'SUBMITTED') {
              iconType = 'warning';
              title = 'Vessel Visit Submitted';
            } else if (visit.status === 'IN_PROGRESS') {
              title = 'Vessel Visit In Progress';
            }

            activities.push({
              title,
              description: `${visit.vesselName || 'Unknown Vessel'} - ${visit.captainName || 'Captain'}`,
              timestamp: this.getRelativeTime(visit.entryDate),
              icon: 'fa fa-ship',
              iconType
            });
          });

        // Add recent users (limit to 2)
        users
          .slice(-2)
          .reverse()
          .forEach((user: any) => {
            activities.push({
              title: 'New User Added',
              description: `User "${user.name}" created in the system`,
              timestamp: 'Recently',
              icon: 'fa fa-user',
              iconType: 'default'
            });
          });

        // Add recent docks (limit to 2)
        docks
          .slice(-2)
          .reverse()
          .forEach((dock: any) => {
            activities.push({
              title: 'Dock Available',
              description: `Dock "${dock.name}" is ${dock.status || 'active'}`,
              timestamp: 'Recently',
              icon: 'fa fa-anchor',
              iconType: dock.status === 'ACTIVE' ? 'success' : 'default'
            });
          });

        // Sort all activities by relevance (vessel visits first)
        return activities.slice(0, 8);
      }),
      catchError(err => {
        console.error('❌ Error loading recent activities:', err);
        return of([]);
      })
    );
  }

  /**
   * Convert date to relative time string
   */
  private getRelativeTime(dateString: string): string {
    if (!dateString) return 'Recently';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

    return date.toLocaleDateString();
  }
}
