import { Injectable, inject } from '@angular/core';
import { AuthService } from '@auth0/auth0-angular';
import { Observable, BehaviorSubject } from 'rxjs';
import { map, tap, distinctUntilChanged } from 'rxjs/operators';

/**
 * Permission Service (Auth0-based)
 *
 * Centralized role-based access control (RBAC) system.
 * Reads user roles from Auth0 token custom claim.
 *
 * NOTE: Roles are now managed in Auth0, not in the domain model.
 * The domain User entity is for business relationships only.
 */

export type UserRole = 'ADMIN' | 'PORT_AUTHORITY' | 'LOGISTICS_OPERATOR' | 'SHIPPING_AGENT';

export type Resource =
  | 'users'
  | 'staff'
  | 'qualifications'
  | 'docks'
  | 'vessels'
  | 'vessel-types'
  | 'incident-types'
  | 'vessel_visits'
  | 'vessel-notifications'
  | 'storage_areas'
  | 'storage-areas'
  | 'shipping_agents'
  | 'shipping-agents'
  | 'agent-representatives'
  | 'audit_logs';

export type Action = 'create' | 'read' | 'update' | 'delete' | 'approve' | 'reject';

@Injectable({
  providedIn: 'root'
})
export class PermissionsService {
  private auth = inject(AuthService);

  /**
   * Single source of truth for the current user role
   * This is automatically updated when Auth0 user changes
   */
  private currentRoleSubject = new BehaviorSubject<UserRole | null>(null);

  /**
   * Permission Matrix
   * Defines which roles have which permissions on each resource
   */
  private permissions: Record<Resource, Record<Action, UserRole[]>> = {
    users: {
      create: ['ADMIN'],
      read: ['ADMIN', 'PORT_AUTHORITY'],
      update: ['ADMIN'],
      delete: ['ADMIN'],
      approve: [],
      reject: []
    },
    staff: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    qualifications: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    docks: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    vessels: {
      create: ['ADMIN', 'PORT_AUTHORITY', 'SHIPPING_AGENT'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR', 'SHIPPING_AGENT'],
      update: ['ADMIN', 'PORT_AUTHORITY', 'SHIPPING_AGENT'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    'vessel-types': {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    'incident-types': {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    vessel_visits: {
      create: ['ADMIN', 'SHIPPING_AGENT'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR', 'SHIPPING_AGENT'],
      update: ['ADMIN', 'PORT_AUTHORITY', 'SHIPPING_AGENT'],
      delete: ['ADMIN'],
      approve: ['ADMIN', 'PORT_AUTHORITY'],
      reject: ['ADMIN', 'PORT_AUTHORITY']
    },
    'vessel-notifications': {
      create: ['ADMIN', 'SHIPPING_AGENT'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR', 'SHIPPING_AGENT'],
      update: ['ADMIN', 'PORT_AUTHORITY', 'SHIPPING_AGENT'],
      delete: ['ADMIN'],
      approve: ['ADMIN', 'PORT_AUTHORITY'],
      reject: ['ADMIN', 'PORT_AUTHORITY']
    },
    storage_areas: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    'storage-areas': {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    shipping_agents: {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN'],
      approve: [],
      reject: []
    },
    'shipping-agents': {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN'],
      approve: [],
      reject: []
    },
    'agent-representatives': {
      create: ['ADMIN', 'PORT_AUTHORITY'],
      read: ['ADMIN', 'PORT_AUTHORITY', 'LOGISTICS_OPERATOR'],
      update: ['ADMIN', 'PORT_AUTHORITY'],
      delete: ['ADMIN', 'PORT_AUTHORITY'],
      approve: [],
      reject: []
    },
    audit_logs: {
      create: [],
      read: ['ADMIN', 'PORT_AUTHORITY'],
      update: [],
      delete: [],
      approve: [],
      reject: []
    }
  };

  constructor() {
    // Subscribe to Auth0 user changes and extract role
    // This keeps currentRoleSubject in sync with Auth0 token
    this.auth.user$.pipe(
      map(user => this.extractRoleFromUser(user)),
      distinctUntilChanged(),
      tap(role => {
        console.log('[PermissionsService] Role updated from Auth0:', role);
        if (role) {
          console.log('[PermissionsService] User is authenticated with role:', role);
        } else {
          console.log('[PermissionsService] No role found - user may not be authenticated');
        }
      })
    ).subscribe(role => {
      this.currentRoleSubject.next(role);
    });
  }

  /**
   * Extract role from Auth0 user object
   * @private
   */
  private extractRoleFromUser(user: any): UserRole | null {
    if (!user) return null;

    // Read roles from Auth0 custom claim
    const auth0Roles = user['https://schemas.portmanagement.com/roles'] || [];
    const roleArray = Array.isArray(auth0Roles) ? auth0Roles : [auth0Roles];

    console.log('[PermissionsService] Auth0 roles from token:', roleArray);
    console.log('[PermissionsService] Attempting to map to internal role...');

    // Map Auth0 role names to internal enum (case-insensitive)
    // Priority order: Administrator > PortAuthority > LogisticsOperator > ShippingAgent

    // Check Administrator
    if (roleArray.some((r: string) => r.toLowerCase() === 'administrator' || r.toLowerCase() === 'admin')) {
      console.log('[PermissionsService] ✅ Mapped to ADMIN');
      return 'ADMIN';
    }

    // Check PortAuthority
    if (roleArray.some((r: string) => r.toLowerCase() === 'portauthority' || r.toLowerCase() === 'port_authority')) {
      console.log('[PermissionsService] ✅ Mapped to PORT_AUTHORITY');
      return 'PORT_AUTHORITY';
    }

    // Check LogisticOperator (accept both "LogisticOperator" and "LogisticsOperator")
    if (roleArray.some((r: string) => {
      const lower = r.toLowerCase();
      return lower === 'operator' ||
             lower === 'logisticoperator' ||
             lower === 'logisticsoperator' ||
             lower === 'logistics_operator' ||
             lower === 'logistic_operator';
    })) {
      console.log('[PermissionsService] ✅ Mapped to LOGISTICS_OPERATOR');
      return 'LOGISTICS_OPERATOR';
    }

    // Check ShippingAgent
    if (roleArray.some((r: string) => {
      const lower = r.toLowerCase();
      return lower === 'agent' ||
             lower === 'shippingagent' ||
             lower === 'shipping_agent';
    })) {
      console.log('[PermissionsService] ✅ Mapped to SHIPPING_AGENT');
      return 'SHIPPING_AGENT';
    }

    console.warn('[PermissionsService] ❌ No matching role found for:', roleArray);
    return null;
  }

  /**
   * Get the current user role as an observable
   * This is the recommended way to check user role reactively
   *
   * @returns Observable<UserRole | null>
   */
  getCurrentRole$(): Observable<UserRole | null> {
    return this.currentRoleSubject.asObservable();
  }

  /**
   * Get the current user role synchronously from cached value
   * This is safe to use because the role is maintained in memory by the BehaviorSubject
   * @private
   */
  private getCurrentRoleSync(): UserRole | null {
    return this.currentRoleSubject.getValue();
  }

  /**
   * Set user role (DEPRECATED - No longer needed with Auth0)
   *
   * This method is kept for backward compatibility with legacy code.
   * In the new Auth0-based system, roles come from the JWT token automatically.
   *
   * @deprecated This method does nothing. Roles are now read from Auth0 token via getCurrentRole$()
   */
  setUserRole(role: UserRole): void {
    console.warn(
      '[PermissionsService] setUserRole() is deprecated and does nothing. ' +
      'Roles are now automatically read from Auth0 token. ' +
      'Remove calls to setUserRole() from your components.'
    );
  }

  /**
   * Get the current user role synchronously (use with caution - may be null if not loaded)
   * Prefer using getCurrentRole$() for reactive checks
   *
   * @deprecated Use getCurrentRole$() instead for reactive checks
   */
  getUserRole(): UserRole | null {
    console.warn('[PermissionsService] getUserRole() is deprecated. Use getCurrentRole$() instead.');
    return this.getCurrentRoleSync();
  }

  /**
   * Check if the current user has permission to perform an action on a resource
   *
   * NOTE: This is a synchronous check. For reactive permission checks, use can$()
   *
   * @param resource - The resource to check permission for
   * @param action - The action to perform
   * @param userRole - The user role to check (if not provided, automatically gets from Auth0)
   * @returns true if user has permission, false otherwise
   *
   * @example
   * // Automatic role detection (preferred)
   * if (permissionsService.can('users', 'create')) {
   *   // Show create user button
   * }
   *
   * // Manual role specification (when checking other roles)
   * if (permissionsService.can('docks', 'create', 'ADMIN')) {
   *   // Check specific role
   * }
   */
  can(resource: Resource, action: Action, userRole?: UserRole): boolean {
    // If no role provided, try to get current role from Auth0
    const roleToCheck = userRole || this.getCurrentRoleSync();

    if (!roleToCheck) {
      console.warn(
        `[PermissionsService] No role available for permission check. ` +
        `User may not be authenticated or role not loaded yet. ` +
        `Consider using can$() for reactive checks in templates.`
      );
      return false;
    }

    const allowedRoles = this.permissions[resource]?.[action] || [];
    const hasPermission = allowedRoles.includes(roleToCheck);

    console.log(
      `[PermissionsService] Permission check: ${resource}.${action} for role ${roleToCheck} = ${hasPermission}`,
      { allowedRoles, userRole: roleToCheck }
    );

    return hasPermission;
  }

  /**
   * Reactive permission check (recommended)
   *
   * @param resource - The resource to check permission for
   * @param action - The action to perform
   * @returns Observable<boolean>
   *
   * @example
   * permissionsService.can$('docks', 'create').subscribe(canCreate => {
   *   this.showCreateButton = canCreate;
   * });
   */
  can$(resource: Resource, action: Action): Observable<boolean> {
    return this.getCurrentRole$().pipe(
      map(role => role ? this.can(resource, action, role) : false)
    );
  }

  /**
   * Check if a specific role has permission (useful for checking other roles)
   *
   * @param role - The role to check
   * @param resource - The resource to check permission for
   * @param action - The action to perform
   * @returns true if role has permission, false otherwise
   */
  roleHasPermission(role: UserRole, resource: Resource, action: Action): boolean {
    const allowedRoles = this.permissions[resource]?.[action] || [];
    return allowedRoles.includes(role);
  }

  /**
   * Get all permissions for the current user
   *
   * @returns Object with all resources and their allowed actions
   */
  getUserPermissions(): Record<Resource, Action[]> {
    const userPermissions: Record<string, Action[]> = {};

    Object.keys(this.permissions).forEach((resource) => {
      const allowedActions: Action[] = [];

      Object.keys(this.permissions[resource as Resource]).forEach((action) => {
        if (this.can(resource as Resource, action as Action)) {
          allowedActions.push(action as Action);
        }
      });

      userPermissions[resource] = allowedActions;
    });

    return userPermissions as Record<Resource, Action[]>;
  }

  /**
   * Check multiple permissions at once
   *
   * @param checks - Array of permission checks
   * @returns true if user has ALL permissions, false otherwise
   *
   * @example
   * if (permissionsService.canAll([
   *   { resource: 'docks', action: 'create' },
   *   { resource: 'docks', action: 'update' }
   * ])) {
   *   // User can both create and update docks
   * }
   */
  canAll(checks: Array<{ resource: Resource; action: Action }>): boolean {
    return checks.every(check => this.can(check.resource, check.action));
  }

  /**
   * Check if user has ANY of the specified permissions
   *
   * @param checks - Array of permission checks
   * @returns true if user has AT LEAST ONE permission, false otherwise
   */
  canAny(checks: Array<{ resource: Resource; action: Action }>): boolean {
    return checks.some(check => this.can(check.resource, check.action));
  }

  /**
   * Get roles that can perform a specific action on a resource
   *
   * @param resource - The resource
   * @param action - The action
   * @returns Array of roles with permission
   */
  getRolesWithPermission(resource: Resource, action: Action): UserRole[] {
    return this.permissions[resource]?.[action] || [];
  }

  /**
   * Add permission for a role on a resource/action
   * (Useful for dynamic permission management)
   *
   * @param resource - The resource
   * @param action - The action
   * @param role - The role to grant permission to
   */
  grantPermission(resource: Resource, action: Action, role: UserRole): void {
    if (!this.permissions[resource][action].includes(role)) {
      this.permissions[resource][action].push(role);
    }
  }

  /**
   * Remove permission for a role on a resource/action
   *
   * @param resource - The resource
   * @param action - The action
   * @param role - The role to revoke permission from
   */
  revokePermission(resource: Resource, action: Action, role: UserRole): void {
    const index = this.permissions[resource][action].indexOf(role);
    if (index > -1) {
      this.permissions[resource][action].splice(index, 1);
    }
  }

  /**
   * Check if user is admin (reactive)
   * @deprecated Use getCurrentRole$() and check the role instead
   */
  isAdmin$(): Observable<boolean> {
    return this.getCurrentRole$().pipe(
      map(role => role === 'ADMIN')
    );
  }

  /**
   * Check if user is port authority (reactive)
   * @deprecated Use getCurrentRole$() and check the role instead
   */
  isPortAuthority$(): Observable<boolean> {
    return this.getCurrentRole$().pipe(
      map(role => role === 'PORT_AUTHORITY')
    );
  }

  /**
   * Check if user is logistics operator (reactive)
   * @deprecated Use getCurrentRole$() and check the role instead
   */
  isLogisticsOperator$(): Observable<boolean> {
    return this.getCurrentRole$().pipe(
      map(role => role === 'LOGISTICS_OPERATOR')
    );
  }

  /**
   * Check if user is shipping agent (reactive)
   * @deprecated Use getCurrentRole$() and check the role instead
   */
  isShippingAgent$(): Observable<boolean> {
    return this.getCurrentRole$().pipe(
      map(role => role === 'SHIPPING_AGENT')
    );
  }
}
