import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, of } from 'rxjs';
import { tap, delay, catchError } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  status: string; // PENDING, READY_TO_INVITE, INVITED, ACTIVE, BLOCKED
  externalId?: string;
  createdAt?: Date;
  lastLogin?: Date;
}

export interface Auth0User {
  userId: string;
  email: string;
  name: string;
  emailVerified: boolean;
  roles: string[];
  lastLogin?: Date;
  createdAt: Date;
}

/**
 * User Management Service
 *
 * Modular service for user CRUD operations with local storage fallback.
 * All methods are reusable and can be called from any component.
 */
@Injectable({
  providedIn: 'root'
})
export class UserManagementService {
  private apiUrl = 'http://localhost:8080/api/system-users'; // Backend API URL
  private readonly STORAGE_KEY = 'absantee_users';
  private usersSubject = new BehaviorSubject<User[]>([]);
  public users$ = this.usersSubject.asObservable();
  private useLocalStorage = false; // Use backend API

  constructor(private http: HttpClient) {
    this.initializeUsers();
  }

  /**
   * Initialize users from storage or default data
   */
  private initializeUsers(): void {
    if (this.useLocalStorage && typeof localStorage !== 'undefined') {
      const storedUsers = localStorage.getItem(this.STORAGE_KEY);

      if (storedUsers) {
        try {
          const users = JSON.parse(storedUsers).map((user: any) => ({
            ...user,
            createdAt: new Date(user.createdAt),
            lastLogin: user.lastLogin ? new Date(user.lastLogin) : undefined
          }));
          this.usersSubject.next(users);
        } catch (error) {
          console.error('Error loading users from storage:', error);
          this.loadDefaultUsers();
        }
      } else {
        this.loadDefaultUsers();
      }
    }
  }

  /**
   * Load default users
   */
  private loadDefaultUsers(): void {
    const defaultUsers: User[] = [
      {
        id: 1,
        name: 'João Silva',
        email: 'joao.silva@absanteeport.com',
        role: 'ADMIN',
        status: 'active',
        createdAt: new Date('2024-01-15'),
        lastLogin: new Date('2025-01-20')
      },
      {
        id: 2,
        name: 'Maria Santos',
        email: 'maria.santos@absanteeport.com',
        role: 'PORT_AUTHORITY',
        status: 'active',
        createdAt: new Date('2024-02-20'),
        lastLogin: new Date('2025-01-19')
      },
      {
        id: 3,
        name: 'Carlos Ferreira',
        email: 'carlos.ferreira@absanteeport.com',
        role: 'LOGISTICS_OPERATOR',
        status: 'active',
        createdAt: new Date('2024-03-10'),
        lastLogin: new Date('2025-01-18')
      },
      {
        id: 4,
        name: 'Ana Costa',
        email: 'ana.costa@shippingco.com',
        role: 'SHIPPING_AGENT',
        status: 'active',
        createdAt: new Date('2024-04-05'),
        lastLogin: new Date('2025-01-17')
      },
      {
        id: 5,
        name: 'Pedro Oliveira',
        email: 'pedro.oliveira@absanteeport.com',
        role: 'LOGISTICS_OPERATOR',
        status: 'inactive',
        createdAt: new Date('2024-05-12')
      }
    ];

    this.usersSubject.next(defaultUsers);
    this.saveToStorage(defaultUsers);
  }

  /**
   * Save users to localStorage
   */
  private saveToStorage(users: User[]): void {
    if (this.useLocalStorage && typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(users));
      } catch (error) {
        console.error('Error saving users to storage:', error);
      }
    }
  }

  /**
   * Get all users
   *
   * @returns Observable of users array
   *
   * @example
   * userService.getAllUsers().subscribe(users => {
   *   console.log('Users:', users);
   * });
   */
  getAllUsers(): Observable<User[]> {
    if (this.useLocalStorage) {
      return of(this.usersSubject.value).pipe(delay(300));
    }
    return this.http.get<User[]>(this.apiUrl).pipe(
      tap(users => this.usersSubject.next(users)),
      catchError(() => of(this.usersSubject.value))
    );
  }

  /**
   * Get user by ID
   *
   * @param id - User ID
   * @returns Observable of user
   *
   * @example
   * userService.getUserById(123).subscribe(user => {
   *   console.log('User:', user);
   * });
   */
  getUserById(id: number): Observable<User | undefined> {
    if (this.useLocalStorage) {
      const user = this.usersSubject.value.find(u => u.id === id);
      return of(user).pipe(delay(200));
    }
    return this.http.get<User>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => of(undefined))
    );
  }

  /**
   * Create new user and send invitation
   * Calls backend to create user in Auth0, assign role, and send invitation email
   *
   * @param userData - User data (name, email, role)
   * @returns Observable of created user
   *
   * @example
   * const newUser = { name: 'John Doe', email: 'john@example.com', role: 'LOGISTICS_OPERATOR' };
   * userService.createUser(newUser).subscribe(response => {
   *   console.log('Created user:', response.user);
   *   console.log('Message:', response.message);
   * });
   */
  createUser(userData: { name: string; email: string; role: string }): Observable<any> {
    const requestBody = {
      name: userData.name,
      email: userData.email,
      role: userData.role
    };

    return this.http.post<any>(this.apiUrl, requestBody).pipe(
      tap(() => {
        console.log('User created successfully via backend');
        // Refresh the user list after creation
        this.getAllUsers().subscribe();
      }),
      catchError(error => {
        console.error(' Error creating user:', error);
        throw error;
      })
    );
  }

  /**
   * Update existing user
   *
   * @param id - User ID
   * @param userData - Updated user data
   * @returns Observable of updated user
   *
   * @example
   * userService.updateUser(123, { name: 'John Updated', status: 'inactive' })
   *   .subscribe(user => {
   *     console.log('Updated user:', user);
   *   });
   */
  updateUser(id: number, userData: Partial<User>): Observable<User> {
    if (this.useLocalStorage) {
      const users = this.usersSubject.value;
      const index = users.findIndex(u => u.id === id);

      if (index === -1) {
        throw new Error(`User with id ${id} not found`);
      }

      const updatedUser: User = {
        ...users[index],
        ...userData,
        id: users[index].id,
        createdAt: users[index].createdAt
      };

      const updatedUsers = [...users];
      updatedUsers[index] = updatedUser;

      this.usersSubject.next(updatedUsers);
      this.saveToStorage(updatedUsers);

      return of(updatedUser).pipe(delay(300));
    }

    return this.http.put<User>(`${this.apiUrl}/${id}`, userData).pipe(
      tap(() => this.refreshUsers())
    );
  }

  /**
   * Delete user
   *
   * @param id - User ID
   * @returns Observable of boolean (success)
   *
   * @example
   * userService.deleteUser(123).subscribe(success => {
   *   console.log('User deleted:', success);
   * });
   */
  deleteUser(id: number): Observable<boolean> {
    if (this.useLocalStorage) {
      const users = this.usersSubject.value;
      const filteredUsers = users.filter(u => u.id !== id);

      if (filteredUsers.length === users.length) {
        return of(false).pipe(delay(200));
      }

      this.usersSubject.next(filteredUsers);
      this.saveToStorage(filteredUsers);

      return of(true).pipe(delay(300));
    }

    return this.http.delete<void>(`${this.apiUrl}/${id}`).pipe(
      tap(() => this.refreshUsers()),
      catchError(() => of(void 0))
    ).pipe(
      tap(() => true),
      catchError(() => of(false))
    ) as Observable<boolean>;
  }

  /**
   * Toggle user status (active/inactive)
   *
   * @param id - User ID
   * @returns Observable of updated user
   *
   * @example
   * userService.toggleUserStatus(123).subscribe(user => {
   *   console.log('User status toggled:', user);
   * });
   */
  toggleUserStatus(id: number): Observable<User> {
    const users = this.usersSubject.value;
    const user = users.find(u => u.id === id);

    if (!user) {
      throw new Error(`User with id ${id} not found`);
    }

    const newStatus = user.status === 'active' ? 'inactive' : 'active';
    return this.updateUser(id, { status: newStatus });
  }

  /**
   * Change user role
   *
   * @param id - User ID
   * @param role - New role
   * @returns Observable of updated user
   *
   * @example
   * userService.changeUserRole(123, 'ADMIN').subscribe(user => {
   *   console.log('User role changed:', user);
   * });
   */
  changeUserRole(id: number, role: string): Observable<User> {
    return this.updateUser(id, { role });
  }

  /**
   * Update last login timestamp
   */
  updateLastLogin(id: number): Observable<User> {
    return this.updateUser(id, { lastLogin: new Date() });
  }

  /**
   * Check if email already exists
   */
  emailExists(email: string, excludeId?: number): boolean {
    return this.usersSubject.value.some(
      u => u.email.toLowerCase() === email.toLowerCase() && u.id !== excludeId
    );
  }

  /**
   * Get users by role
   */
  getUsersByRole(role: string): Observable<User[]> {
    const users = this.usersSubject.value.filter(u => u.role === role);
    return of(users).pipe(delay(200));
  }

  /**
   * Get users by status
   */
  getUsersByStatus(status: 'active' | 'inactive'): Observable<User[]> {
    const users = this.usersSubject.value.filter(u => u.status === status);
    return of(users).pipe(delay(200));
  }

  /**
   * Search users by name or email
   */
  searchUsers(searchTerm: string): Observable<User[]> {
    const term = searchTerm.toLowerCase();
    const users = this.usersSubject.value.filter(u =>
      u.name.toLowerCase().includes(term) ||
      u.email.toLowerCase().includes(term)
    );
    return of(users).pipe(delay(200));
  }

  /**
   * Bulk delete users
   *
   * @param ids - Array of user IDs
   * @returns Observable of boolean
   *
   * @example
   * userService.bulkDeleteUsers([123, 456]).subscribe(success => {
   *   console.log('Users deleted:', success);
   * });
   */
  bulkDeleteUsers(ids: number[]): Observable<boolean> {
    if (this.useLocalStorage) {
      const users = this.usersSubject.value;
      const filteredUsers = users.filter(u => !ids.includes(u.id));

      this.usersSubject.next(filteredUsers);
      this.saveToStorage(filteredUsers);

      return of(true).pipe(delay(300));
    }

    return this.http.post<void>(`${this.apiUrl}/bulk-delete`, { ids }).pipe(
      tap(() => this.refreshUsers()),
      tap(() => true),
      catchError(() => of(false))
    ) as Observable<boolean>;
  }

  /**
   * Get user statistics
   */
  getUserStats(): Observable<{
    total: number;
    active: number;
    inactive: number;
    byRole: { [key: string]: number };
  }> {
    const users = this.usersSubject.value;
    const stats = {
      total: users.length,
      active: users.filter(u => u.status === 'active').length,
      inactive: users.filter(u => u.status === 'inactive').length,
      byRole: users.reduce((acc, user) => {
        acc[user.role] = (acc[user.role] || 0) + 1;
        return acc;
      }, {} as { [key: string]: number })
    };

    return of(stats).pipe(delay(200));
  }

  /**
   * Reset to default users (for testing)
   */
  resetToDefaults(): void {
    this.loadDefaultUsers();
  }

  /**
   * Clear all users (use with caution)
   */
  clearAllUsers(): void {
    this.usersSubject.next([]);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(this.STORAGE_KEY);
    }
  }

  /**
   * Refresh users list
   *
   * @private
   */
  private refreshUsers(): void {
    this.getAllUsers().subscribe();
  }

  /**
   * Get current users from subject
   *
   * @returns Current users array
   */
  getCurrentUsers(): User[] {
    return this.usersSubject.value;
  }

  /**
   * Get all Auth0 users with their roles
   *
   * @returns Observable of Auth0 users array
   */
  getAllAuth0Users(): Observable<Auth0User[]> {
    return this.http.get<Auth0User[]>(`${this.apiUrl}/auth0`).pipe(
      catchError(error => {
        console.error('Error fetching Auth0 users:', error);
        return of([]);
      })
    );
  }

  /**
   * Update Auth0 user roles
   *
   * @param userId - Auth0 user ID
   * @param roles - Array of role names to assign
   * @returns Observable of update response
   */
  updateAuth0UserRoles(userId: string, roles: string[]): Observable<any> {
    return this.http.put(`${this.apiUrl}/auth0/${encodeURIComponent(userId)}/roles`, { roles }).pipe(
      catchError(error => {
        console.error('Error updating Auth0 user roles:', error);
        throw error;
      })
    );
  }
}
