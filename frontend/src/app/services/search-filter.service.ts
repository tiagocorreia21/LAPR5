import { Injectable } from '@angular/core';

/**
 * Generic Search and Filter Service
 *
 * Provides reusable search and filter functionality for any data collection.
 * Can be used across different components without duplicating code.
 */

export interface SearchConfig {
  query: string;
  searchFields: string[]; // Fields to search in (e.g., ['name', 'email'])
  caseSensitive?: boolean;
}

export interface FilterConfig {
  field: string;
  value: any;
  operator?: 'equals' | 'contains' | 'startsWith' | 'endsWith' | 'greaterThan' | 'lessThan';
}

@Injectable({
  providedIn: 'root'
})
export class SearchFilterService {

  /**
   * Search items based on query string
   *
   * @param items - Array of items to search
   * @param config - Search configuration
   * @returns Filtered array of items
   *
   * @example
   * const results = searchFilterService.search(users, {
   *   query: 'john',
   *   searchFields: ['username', 'email'],
   *   caseSensitive: false
   * });
   */
  search<T>(items: T[], config: SearchConfig): T[] {
    if (!config.query || config.query.trim() === '') {
      return items;
    }

    const query = config.caseSensitive ? config.query : config.query.toLowerCase();

    return items.filter(item => {
      return config.searchFields.some(field => {
        const value = this.getNestedValue(item, field);
        if (value === null || value === undefined) {
          return false;
        }

        const stringValue = String(value);
        const searchValue = config.caseSensitive ? stringValue : stringValue.toLowerCase();

        return searchValue.includes(query);
      });
    });
  }

  /**
   * Apply single filter to items
   *
   * @param items - Array of items to filter
   * @param config - Filter configuration
   * @returns Filtered array of items
   *
   * @example
   * const activeUsers = searchFilterService.filter(users, {
   *   field: 'active',
   *   value: true,
   *   operator: 'equals'
   * });
   */
  filter<T>(items: T[], config: FilterConfig): T[] {
    if (config.value === null || config.value === undefined || config.value === '') {
      return items;
    }

    return items.filter(item => {
      const fieldValue = this.getNestedValue(item, config.field);
      return this.applyOperator(fieldValue, config.value, config.operator || 'equals');
    });
  }

  /**
   * Apply multiple filters to items
   *
   * @param items - Array of items to filter
   * @param filters - Array of filter configurations
   * @returns Filtered array of items
   *
   * @example
   * const results = searchFilterService.multiFilter(users, [
   *   { field: 'role', value: 'ADMIN', operator: 'equals' },
   *   { field: 'active', value: true, operator: 'equals' }
   * ]);
   */
  multiFilter<T>(items: T[], filters: FilterConfig[]): T[] {
    let result = items;

    filters.forEach(filterConfig => {
      result = this.filter(result, filterConfig);
    });

    return result;
  }

  /**
   * Search and filter items (combines both operations)
   *
   * @param items - Array of items
   * @param searchConfig - Search configuration
   * @param filters - Array of filter configurations
   * @returns Filtered and searched array of items
   *
   * @example
   * const results = searchFilterService.searchAndFilter(
   *   users,
   *   { query: 'john', searchFields: ['username', 'email'] },
   *   [{ field: 'active', value: true }]
   * );
   */
  searchAndFilter<T>(
    items: T[],
    searchConfig: SearchConfig,
    filters: FilterConfig[]
  ): T[] {
    let result = this.search(items, searchConfig);
    result = this.multiFilter(result, filters);
    return result;
  }

  /**
   * Sort items by field
   *
   * @param items - Array of items to sort
   * @param field - Field to sort by
   * @param direction - Sort direction ('asc' or 'desc')
   * @returns Sorted array of items
   *
   * @example
   * const sorted = searchFilterService.sort(users, 'username', 'asc');
   */
  sort<T>(items: T[], field: string, direction: 'asc' | 'desc' = 'asc'): T[] {
    return [...items].sort((a, b) => {
      const aValue = this.getNestedValue(a, field);
      const bValue = this.getNestedValue(b, field);

      if (aValue === bValue) return 0;

      const comparison = aValue > bValue ? 1 : -1;
      return direction === 'asc' ? comparison : -comparison;
    });
  }

  /**
   * Paginate items
   *
   * @param items - Array of items to paginate
   * @param page - Current page (1-indexed)
   * @param pageSize - Items per page
   * @returns Paginated array of items
   *
   * @example
   * const page1 = searchFilterService.paginate(users, 1, 10);
   */
  paginate<T>(items: T[], page: number, pageSize: number): T[] {
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    return items.slice(startIndex, endIndex);
  }

  /**
   * Get statistics about filtered data
   *
   * @param originalCount - Original item count
   * @param filteredCount - Filtered item count
   * @returns Statistics object
   */
  getStats(originalCount: number, filteredCount: number) {
    return {
      total: originalCount,
      filtered: filteredCount,
      hidden: originalCount - filteredCount,
      percentage: originalCount > 0 ? (filteredCount / originalCount) * 100 : 0
    };
  }

  // Private helper methods

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, prop) => current?.[prop], obj);
  }

  private applyOperator(fieldValue: any, filterValue: any, operator: string): boolean {
    switch (operator) {
      case 'equals':
        return fieldValue === filterValue;

      case 'contains':
        return String(fieldValue).toLowerCase().includes(String(filterValue).toLowerCase());

      case 'startsWith':
        return String(fieldValue).toLowerCase().startsWith(String(filterValue).toLowerCase());

      case 'endsWith':
        return String(fieldValue).toLowerCase().endsWith(String(filterValue).toLowerCase());

      case 'greaterThan':
        return fieldValue > filterValue;

      case 'lessThan':
        return fieldValue < filterValue;

      default:
        return fieldValue === filterValue;
    }
  }
}
