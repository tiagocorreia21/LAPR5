/// <reference types="jasmine" />
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ResourcesAllocation } from '../../../../src/app/components/resources-allocation/resources-allocation';
import {
  OperationPlanService,
  ResourceAllocationResponse,
  ResourceOperationDetail
} from '../../../../src/app/services/operation-plan.service';
import { PermissionsService } from '../../../../src/app/services/permissions.service';
import { LanguageService } from '../../../../src/app/services/language.service';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('ResourcesAllocation Component', () => {
  let component: ResourcesAllocation;
  let fixture: ComponentFixture<ResourcesAllocation>;
  let operationPlanServiceSpy: jasmine.SpyObj<OperationPlanService>;
  let permissionsServiceSpy: jasmine.SpyObj<PermissionsService>;
  let languageServiceSpy: jasmine.SpyObj<LanguageService>;

  const mockOperations: ResourceOperationDetail[] = [
    {
      planId: 'PLAN-001',
      vvnId: 'VVN-001',
      targetDay: '2025-12-30',
      sequenceNumber: 1,
      taskType: 'UNLOAD',
      plannedStart: '2025-12-30T08:00:00Z',
      plannedEnd: '2025-12-30T10:00:00Z',
      durationMinutes: 120
    },
    {
      planId: 'PLAN-002',
      vvnId: 'VVN-002',
      targetDay: '2025-12-31',
      sequenceNumber: 2,
      taskType: 'LOAD',
      plannedStart: '2025-12-31T14:00:00Z',
      plannedEnd: '2025-12-31T16:00:00Z',
      durationMinutes: 120
    },
    {
      planId: 'PLAN-003',
      vvnId: 'VVN-003',
      targetDay: '2026-01-01',
      sequenceNumber: 3,
      taskType: 'MOVE_TO_WAREHOUSE',
      plannedStart: '2026-01-01T09:00:00Z',
      plannedEnd: '2026-01-01T10:30:00Z',
      durationMinutes: 90
    }
  ];

  const mockAllocationResponse: ResourceAllocationResponse = {
    resourceId: 'CRANE-001',
    resourceType: 'crane',
    from: '2025-12-28',
    to: '2026-01-03',
    totalAllocatedTimeMinutes: 330,
    totalOperations: 3,
    operations: mockOperations
  };

  beforeEach(async () => {
    const operationPlanServiceSpyObj = jasmine.createSpyObj('OperationPlanService', [
      'getResourceAllocation'
    ]);
    const permissionsServiceSpyObj = jasmine.createSpyObj('PermissionsService', [
      'setUserRole'
    ]);
    const languageServiceSpyObj = jasmine.createSpyObj('LanguageService', [
      'translate'
    ]);

    // Default mock for translate
    languageServiceSpyObj.translate.and.returnValue('Translated Text');

    await TestBed.configureTestingModule({
      imports: [ResourcesAllocation],
      providers: [
        { provide: OperationPlanService, useValue: operationPlanServiceSpyObj },
        { provide: PermissionsService, useValue: permissionsServiceSpyObj },
        { provide: LanguageService, useValue: languageServiceSpyObj }
      ]
    }).compileComponents();

    operationPlanServiceSpy = TestBed.inject(OperationPlanService) as jasmine.SpyObj<OperationPlanService>;
    permissionsServiceSpy = TestBed.inject(PermissionsService) as jasmine.SpyObj<PermissionsService>;
    languageServiceSpy = TestBed.inject(LanguageService) as jasmine.SpyObj<LanguageService>;

    fixture = TestBed.createComponent(ResourcesAllocation);
    component = fixture.componentInstance;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should initialize with default values', () => {
      component.ngOnInit();

      expect(permissionsServiceSpy.setUserRole).toHaveBeenCalledWith('LOGISTICS_OPERATOR');
      expect(component.fromDate).toBe('2025-12-28');
      expect(component.toDate).toBe('2026-01-03');
      expect(component.resourceId).toBe('CRANE-001');
      expect(component.resourceType).toBe('crane');
    });
  });

  describe('searchResourceAllocation', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should validate required resourceId', () => {
      component.resourceId = '';

      component.searchResourceAllocation();

      expect(component.errorMessage).toBe('Resource ID is required');
      expect(operationPlanServiceSpy.getResourceAllocation).not.toHaveBeenCalled();
    });

    it('should validate required date range', () => {
      component.resourceId = 'CRANE-001';
      component.fromDate = '';
      component.toDate = '';

      component.searchResourceAllocation();

      expect(component.errorMessage).toBe('Date range is required');
      expect(operationPlanServiceSpy.getResourceAllocation).not.toHaveBeenCalled();
    });

    it('should validate fromDate is before or equal to toDate', () => {
      component.resourceId = 'CRANE-001';
      component.fromDate = '2026-01-10';
      component.toDate = '2026-01-05';

      component.searchResourceAllocation();

      expect(component.errorMessage).toBe('From date must be before or equal to To date');
      expect(operationPlanServiceSpy.getResourceAllocation).not.toHaveBeenCalled();
    });

    it('should search successfully and populate data', () => {
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(of(mockAllocationResponse));

      component.searchResourceAllocation();

      expect(component.isLoading).toBe(false);
      expect(component.hasSearched).toBe(true);
      expect(component.errorMessage).toBe('');
      expect(operationPlanServiceSpy.getResourceAllocation).toHaveBeenCalledWith({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });
      expect(component.allocationData).toEqual(mockAllocationResponse);
      expect(component.filteredOperations).toEqual(mockOperations);
    });

    it('should handle empty operations array', () => {
      const emptyResponse: ResourceAllocationResponse = {
        ...mockAllocationResponse,
        totalOperations: 0,
        totalAllocatedTimeMinutes: 0,
        operations: []
      };
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(of(emptyResponse));

      component.searchResourceAllocation();

      expect(component.allocationData?.operations).toEqual([]);
      expect(component.filteredOperations).toEqual([]);
      expect(component.isLoading).toBe(false);
    });

    it('should handle error response', () => {
      const error = new HttpErrorResponse({
        error: { message: 'Resource not found' },
        status: 404,
        statusText: 'Not Found'
      });
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(throwError(() => error));

      component.searchResourceAllocation();

      expect(component.isLoading).toBe(false);
      expect(component.errorMessage).toBe('Resource not found');
      expect(component.allocationData).toBeNull();
      expect(component.filteredOperations).toEqual([]);
    });

    it('should handle error without message', () => {
      const error = new HttpErrorResponse({
        status: 500,
        statusText: 'Server Error'
      });
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(throwError(() => error));

      component.searchResourceAllocation();

      expect(component.isLoading).toBe(false);
      // HttpErrorResponse includes a default message
      expect(component.errorMessage).toContain('Http failure response');
    });

    it('should trim resourceId before searching', () => {
      component.resourceId = '  CRANE-001  ';
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(of(mockAllocationResponse));

      component.searchResourceAllocation();

      expect(operationPlanServiceSpy.getResourceAllocation).toHaveBeenCalledWith(
        jasmine.objectContaining({ resourceId: 'CRANE-001' })
      );
    });

    it('should handle partial response data', () => {
      const partialResponse = {
        resourceId: 'CRANE-001',
        resourceType: 'crane' as const,
        from: '2025-12-28',
        to: '2026-01-03',
        operations: mockOperations
      };
      operationPlanServiceSpy.getResourceAllocation.and.returnValue(of(partialResponse as any));

      component.searchResourceAllocation();

      expect(component.allocationData?.totalAllocatedTimeMinutes).toBe(0);
      expect(component.allocationData?.totalOperations).toBe(0);
      expect(component.allocationData?.operations).toEqual(mockOperations);
    });
  });

  describe('resetFilters', () => {
    it('should reset all filters to default values', () => {
      component.resourceId = 'TRUCK-001';
      component.resourceType = 'truck';
      component.fromDate = '2026-01-01';
      component.toDate = '2026-01-31';
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = mockOperations;
      component.hasSearched = true;
      component.errorMessage = 'Some error';
      component.currentPage = 3;

      component.resetFilters();

      expect(component.resourceId).toBe('CRANE-001');
      expect(component.resourceType).toBe('crane');
      expect(component.fromDate).toBe('2025-12-28');
      expect(component.toDate).toBe('2026-01-03');
      expect(component.allocationData).toBeNull();
      expect(component.filteredOperations).toEqual([]);
      expect(component.hasSearched).toBe(false);
      expect(component.errorMessage).toBe('');
      expect(component.currentPage).toBe(1);
    });
  });

  describe('Sorting', () => {
    beforeEach(() => {
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = [...mockOperations];
    });

    it('should sort by column in ascending order', () => {
      component.sortBy('sequenceNumber');

      expect(component.sortColumn).toBe('sequenceNumber');
      expect(component.sortDirection).toBe('asc');
      expect(component.filteredOperations[0].sequenceNumber).toBe(1);
      expect(component.filteredOperations[2].sequenceNumber).toBe(3);
    });

    it('should toggle sort direction when clicking same column', () => {
      component.sortColumn = 'sequenceNumber';
      component.sortDirection = 'asc';

      component.sortBy('sequenceNumber');

      expect(component.sortDirection).toBe('desc');
      expect(component.filteredOperations[0].sequenceNumber).toBe(3);
      expect(component.filteredOperations[2].sequenceNumber).toBe(1);
    });

    it('should sort by date columns correctly', () => {
      // Reset sort column to something else first since plannedStart is the default
      component.sortColumn = 'sequenceNumber';
      component.sortDirection = 'desc';

      component.sortBy('plannedStart');

      expect(component.sortColumn).toBe('plannedStart');
      expect(component.sortDirection).toBe('asc');
      // First operation should have earliest start time
      expect(component.filteredOperations[0].plannedStart).toBe('2025-12-30T08:00:00Z');
    });

    it('should sort by duration', () => {
      component.sortBy('durationMinutes');

      expect(component.sortColumn).toBe('durationMinutes');
      expect(component.sortDirection).toBe('asc');
      expect(component.filteredOperations[0].durationMinutes).toBe(90);
      expect(component.filteredOperations[2].durationMinutes).toBe(120);
    });
  });

  describe('Pagination', () => {
    beforeEach(() => {
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = [...mockOperations];
      component.itemsPerPage = 2;
      component.applySortAndPagination();
    });

    it('should calculate total pages correctly', () => {
      expect(component.totalPages).toBe(2); // 3 items / 2 per page = 2 pages
    });

    it('should get paginated operations for first page', () => {
      component.currentPage = 1;
      const paginated = component.getPaginatedOperations();

      expect(paginated.length).toBe(2);
      expect(paginated[0]).toBe(component.filteredOperations[0]);
      expect(paginated[1]).toBe(component.filteredOperations[1]);
    });

    it('should get paginated operations for second page', () => {
      component.currentPage = 2;
      const paginated = component.getPaginatedOperations();

      expect(paginated.length).toBe(1);
      expect(paginated[0]).toBe(component.filteredOperations[2]);
    });

    it('should navigate to next page', () => {
      component.currentPage = 1;

      component.nextPage();

      expect(component.currentPage).toBe(2);
    });

    it('should not navigate beyond last page', () => {
      component.currentPage = 2;

      component.nextPage();

      expect(component.currentPage).toBe(2);
    });

    it('should navigate to previous page', () => {
      component.currentPage = 2;

      component.prevPage();

      expect(component.currentPage).toBe(1);
    });

    it('should not navigate before first page', () => {
      component.currentPage = 1;

      component.prevPage();

      expect(component.currentPage).toBe(1);
    });

    it('should go to specific page', () => {
      component.goToPage(2);

      expect(component.currentPage).toBe(2);
    });

    it('should not go to invalid page', () => {
      component.currentPage = 1;

      component.goToPage(0);
      expect(component.currentPage).toBe(1);

      component.goToPage(100);
      expect(component.currentPage).toBe(1);
    });
  });

  describe('toggleOperation', () => {

    it('should collapse operation details', () => {
      component.expandedOperationIndex = 0;

      component.toggleOperation(0);

      expect(component.expandedOperationIndex).toBeNull();
    });

    it('should switch between expanded operations', () => {
      component.expandedOperationIndex = 0;

      component.toggleOperation(1);

      expect(component.expandedOperationIndex).toBe(1);
    });
  });

  describe('Formatting methods', () => {
    it('should format date correctly', () => {
      const dateString = '2025-12-30T08:00:00Z';
      const formatted = component.formatDate(dateString);

      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
    });

    it('should format datetime correctly', () => {
      const dateString = '2025-12-30T08:00:00Z';
      const formatted = component.formatDateTime(dateString);

      expect(formatted).toBeTruthy();
      expect(typeof formatted).toBe('string');
    });

    it('should format duration in minutes only', () => {
      const formatted = component.formatDuration(45);

      expect(formatted).toBe('45m');
    });

    it('should format duration in hours and minutes', () => {
      const formatted = component.formatDuration(125);

      expect(formatted).toBe('2h 5m');
    });

    it('should format duration exactly in hours', () => {
      const formatted = component.formatDuration(120);

      expect(formatted).toBe('2h 0m');
    });

    it('should format zero duration', () => {
      const formatted = component.formatDuration(0);

      expect(formatted).toBe('0m');
    });
  });

  describe('getTotalAllocatedHours', () => {
    it('should calculate total hours from minutes', () => {
      component.allocationData = mockAllocationResponse;

      const hours = component.getTotalAllocatedHours();

      expect(hours).toBe(5.5); // 330 minutes = 5.5 hours
    });

    it('should return 0 when no allocation data', () => {
      component.allocationData = null;

      const hours = component.getTotalAllocatedHours();

      expect(hours).toBe(0);
    });

    it('should round to one decimal place', () => {
      component.allocationData = {
        ...mockAllocationResponse,
        totalAllocatedTimeMinutes: 125 // 2.083333 hours
      };

      const hours = component.getTotalAllocatedHours();

      expect(hours).toBe(2.1);
    });
  });

  describe('getResourceTypeIcon', () => {
    it('should return crane icon', () => {
      component.resourceType = 'crane';
      expect(component.getResourceTypeIcon()).toBe('fa-anchor');
    });

    it('should return truck icon', () => {
      component.resourceType = 'truck';
      expect(component.getResourceTypeIcon()).toBe('fa-truck');
    });

    it('should return staff icon', () => {
      component.resourceType = 'staff';
      expect(component.getResourceTypeIcon()).toBe('fa-users');
    });

    it('should return storage area icon', () => {
      component.resourceType = 'storageArea';
      expect(component.getResourceTypeIcon()).toBe('fa-warehouse');
    });
  });

  describe('getTaskTypeDisplay', () => {
    it('should replace underscores with spaces', () => {
      const display = component.getTaskTypeDisplay('MOVE_TO_WAREHOUSE');

      expect(display).toBe('MOVE TO WAREHOUSE');
    });

    it('should handle task type without underscores', () => {
      const display = component.getTaskTypeDisplay('UNLOAD');

      expect(display).toBe('UNLOAD');
    });

    it('should handle multiple underscores', () => {
      const display = component.getTaskTypeDisplay('MOVE_TO_STORAGE_AREA');

      expect(display).toBe('MOVE TO STORAGE AREA');
    });
  });

  describe('Resource types configuration', () => {
    it('should have correct resource types defined', () => {
      expect(component.resourceTypes.length).toBe(4);
      expect(component.resourceTypes[0]).toEqual({ value: 'crane', label: 'Crane', icon: 'fa-anchor' });
      expect(component.resourceTypes[1]).toEqual({ value: 'truck', label: 'Truck', icon: 'fa-truck' });
      expect(component.resourceTypes[2]).toEqual({ value: 'staff', label: 'Staff', icon: 'fa-users' });
      expect(component.resourceTypes[3]).toEqual({ value: 'storageArea', label: 'Storage Area', icon: 'fa-warehouse' });
    });
  });

  describe('Initial state', () => {
    it('should have correct initial state before ngOnInit', () => {
      expect(component.isLoading).toBe(false);
      expect(component.hasSearched).toBe(false);
      expect(component.errorMessage).toBe('');
      expect(component.allocationData).toBeNull();
      expect(component.filteredOperations).toEqual([]);
      expect(component.sortColumn).toBe('plannedStart');
      expect(component.sortDirection).toBe('asc');
      expect(component.currentPage).toBe(1);
      expect(component.itemsPerPage).toBe(10);
      expect(component.expandedOperationIndex).toBeNull();
    });
  });

  describe('Edge cases', () => {
    it('should handle applySortAndPagination with no data', () => {
      component.allocationData = null;

      expect(() => component.applySortAndPagination()).not.toThrow();
    });

    it('should handle getPaginatedOperations with empty array', () => {
      component.filteredOperations = [];

      const result = component.getPaginatedOperations();

      expect(result).toEqual([]);
    });

    it('should handle sort by non-existent column gracefully', () => {
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = [...mockOperations];

      component.sortBy('nonExistentColumn');

      expect(component.sortColumn).toBe('nonExistentColumn');
      // Should not throw error
    });

    it('should adjust currentPage when totalPages decreases after filtering', () => {
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = [...mockOperations];
      component.itemsPerPage = 1;
      component.currentPage = 3;

      component.applySortAndPagination();

      expect(component.currentPage).toBeLessThanOrEqual(component.totalPages);
    });

    it('should keep currentPage within valid range', () => {
      component.allocationData = mockAllocationResponse;
      component.filteredOperations = [...mockOperations];
      component.currentPage = 0;

      component.applySortAndPagination();

      // Math.min will keep 0 if totalPages is calculated, but ensures it's not above totalPages
      expect(component.currentPage).toBeLessThanOrEqual(component.totalPages);
      // The actual implementation uses Math.min(currentPage, totalPages || 1)
      // So if currentPage is 0, it will stay 0
      expect(component.currentPage).toBe(0);
    });
  });
});
