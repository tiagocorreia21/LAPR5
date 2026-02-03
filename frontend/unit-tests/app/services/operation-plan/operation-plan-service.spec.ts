/// <reference types="jasmine" />
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import {
  OperationPlanService,
  OperationPlan,
  OperationPlanPreviewResponse,
  OperationPlanConfirmResponse,
  OperationPlanQueryParams,
  ResourceAllocationQueryParams,
  ResourceAllocationResponse,
  ResourceOperationDetail,
  OperationTask
} from '../../../../src/app/services/operation-plan.service';
import { HttpErrorResponse } from '@angular/common/http';
import { environment } from '../../../../src/environments/environment';

describe('OperationPlanService', () => {
  let service: OperationPlanService;
  let httpMock: HttpTestingController;
  const baseUrl = `${environment.apiUrl}/operationPlans`;

  const mockOperationTasks: OperationTask[] = [
    {
      taskType: 'UNLOAD',
      plannedStart: '2025-12-30T08:00:00Z',
      plannedEnd: '2025-12-30T10:00:00Z',
      assignedResources: ['CRANE-001'],
      containerId: 'CONT-001',
      quantity: 20
    },
    {
      taskType: 'LOAD',
      plannedStart: '2025-12-30T10:00:00Z',
      plannedEnd: '2025-12-30T12:00:00Z',
      assignedResources: ['CRANE-002'],
      containerId: 'CONT-002',
      quantity: 15
    }
  ];

  const mockOperationPlan: OperationPlan = {
    vvnId: 'VVN-001',
    plannedStart: '2025-12-30T08:00:00Z',
    plannedEnd: '2025-12-30T18:00:00Z',
    operations: mockOperationTasks,
    algorithmUsed: 'OPTIMAL',
    totalOperations: 2,
    vesselName: 'MSC SOFIA',
    dockName: 'Dock 1',
    expectedDelay: 0
  };

  const mockPreviewResponse: OperationPlanPreviewResponse = {
    success: true,
    message: 'Plans generated successfully',
    plans: [mockOperationPlan],
    metadata: {
      targetDay: '2025-12-30',
      algorithmUsed: 'OPTIMAL',
      vvnsCount: 1,
      totalOperations: 2,
      createdAt: '2025-12-29T10:00:00Z',
      createdBy: 'user@example.com'
    }
  };

  const mockConfirmResponse: OperationPlanConfirmResponse = {
    success: true,
    message: 'Plans confirmed and persisted',
    targetDay: '2025-12-30',
    algorithmUsed: 'OPTIMAL',
    plansCreated: 1,
    plansOverwritten: 0,
    plans: [
      {
        planId: 'PLAN-001',
        vvnId: 'VVN-001',
        dockId: 'DOCK-1',
        plannedStart: '2025-12-30T08:00:00Z',
        plannedEnd: '2025-12-30T18:00:00Z',
        totalOperations: 2,
        status: 'SCHEDULED'
      }
    ]
  };

  const mockPersistedPlans: OperationPlan[] = [
    {
      planId: 'PLAN-001',
      vvnId: 'VVN-001',
      targetDay: '2025-12-30',
      dockId: 'DOCK-1',
      plannedStart: '2025-12-30T08:00:00Z',
      plannedEnd: '2025-12-30T18:00:00Z',
      operations: mockOperationTasks,
      algorithmUsed: 'OPTIMAL',
      totalOperations: 2,
      status: 'SCHEDULED'
    }
  ];

  const mockResourceOperations: ResourceOperationDetail[] = [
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
    }
  ];

  const mockResourceAllocation: ResourceAllocationResponse = {
    resourceId: 'CRANE-001',
    resourceType: 'crane',
    from: '2025-12-28',
    to: '2026-01-03',
    totalAllocatedTimeMinutes: 240,
    totalOperations: 2,
    operations: mockResourceOperations
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OperationPlanService]
    });
    service = TestBed.inject(OperationPlanService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('previewOperationPlans', () => {
    it('should perform POST to /preview and return preview response', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.previewOperationPlans(requestData).subscribe((response) => {
        expect(response).toEqual(mockPreviewResponse);
        expect(response.success).toBe(true);
        expect(response.plans.length).toBe(1);
        expect(response.metadata.targetDay).toBe('2025-12-30');
      });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(requestData);
      req.flush(mockPreviewResponse);
    });

    it('should handle preview error response', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.previewOperationPlans(requestData).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(400);
          expect(err.error.message).toBe('No vessels scheduled for this day');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      req.flush(
        { message: 'No vessels scheduled for this day' },
        { status: 400, statusText: 'Bad Request' }
      );
    });

    it('should preview with HEURISTIC algorithm', () => {
      const requestData = {
        targetDay: '2025-12-31',
        algorithm: 'HEURISTIC'
      };

      const heuristicResponse = {
        ...mockPreviewResponse,
        metadata: { ...mockPreviewResponse.metadata, algorithmUsed: 'HEURISTIC' }
      };

      service.previewOperationPlans(requestData).subscribe((response) => {
        expect(response.metadata.algorithmUsed).toBe('HEURISTIC');
      });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      expect(req.request.body.algorithm).toBe('HEURISTIC');
      req.flush(heuristicResponse);
    });
  });

  describe('confirmOperationPlans', () => {
    it('should perform POST to /confirm and return confirmation response', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.confirmOperationPlans(requestData).subscribe((response) => {
        expect(response).toEqual(mockConfirmResponse);
        expect(response.success).toBe(true);
        expect(response.plansCreated).toBe(1);
        expect(response.plansOverwritten).toBe(0);
      });

      const req = httpMock.expectOne(`${baseUrl}/confirm`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(requestData);
      req.flush(mockConfirmResponse);
    });

    it('should handle confirm error response', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.confirmOperationPlans(requestData).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(500);
          expect(err.error.message).toBe('Failed to persist plans');
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/confirm`);
      req.flush(
        { message: 'Failed to persist plans' },
        { status: 500, statusText: 'Internal Server Error' }
      );
    });

    it('should confirm with plans overwriting existing ones', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'GENETIC'
      };

      const overwriteResponse = {
        ...mockConfirmResponse,
        plansOverwritten: 2,
        message: '2 plans overwritten'
      };

      service.confirmOperationPlans(requestData).subscribe((response) => {
        expect(response.plansOverwritten).toBe(2);
        expect(response.message).toContain('overwritten');
      });

      const req = httpMock.expectOne(`${baseUrl}/confirm`);
      req.flush(overwriteResponse);
    });
  });

  describe('getOperationPlans', () => {
    it('should perform GET with query parameters and return plans array', () => {
      const params: OperationPlanQueryParams = {
        from: '2025-12-28',
        to: '2026-01-03',
        algorithm: 'OPTIMAL'
      };

      const backendResponse = {
        targetDay: '2025-12-30',
        plansCount: 1,
        plans: mockPersistedPlans
      };

      service.getOperationPlans(params).subscribe((plans) => {
        expect(plans).toEqual(mockPersistedPlans);
        expect(plans.length).toBe(1);
        expect(plans[0].planId).toBe('PLAN-001');
      });

      const req = httpMock.expectOne((request) => {
        return request.url === baseUrl && request.method === 'GET';
      });

      expect(req.request.params.get('from')).toBe('2025-12-28');
      expect(req.request.params.get('to')).toBe('2026-01-03');
      // Algorithm is NOT sent in GET requests - backend rejects it
      // Algorithm filtering can be done client-side if needed
      expect(req.request.params.get('algorithm')).toBeNull();
      req.flush(backendResponse);
    });

    it('should handle response with direct plans array (no wrapper)', () => {
      const params: OperationPlanQueryParams = {
        from: '2025-12-28',
        to: '2026-01-03'
      };

      service.getOperationPlans(params).subscribe((plans) => {
        expect(plans).toEqual(mockPersistedPlans);
        expect(plans.length).toBe(1);
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      // Backend might return plans directly without wrapper
      req.flush(mockPersistedPlans);
    });

    it('should filter by vesselId', () => {
      const params: OperationPlanQueryParams = {
        vesselId: 'VVN-001'
      };

      const backendResponse = {
        plans: [mockPersistedPlans[0]]
      };

      service.getOperationPlans(params).subscribe((plans) => {
        expect(plans.length).toBe(1);
        expect(plans[0].vvnId).toBe('VVN-001');
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      // Service converts vesselId to vvnId for backend compatibility
      expect(req.request.params.get('vvnId')).toBe('VVN-001');
      req.flush(backendResponse);
    });

    it('should handle empty plans array', () => {
      const params: OperationPlanQueryParams = {
        from: '2026-01-10',
        to: '2026-01-15'
      };

      const backendResponse = {
        targetDay: '2026-01-10',
        plansCount: 0,
        plans: []
      };

      service.getOperationPlans(params).subscribe((plans) => {
        expect(plans).toEqual([]);
        expect(plans.length).toBe(0);
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      req.flush(backendResponse);
    });

    it('should handle GET error response', () => {
      const params: OperationPlanQueryParams = {
        from: '2025-12-28',
        to: '2026-01-03'
      };

      service.getOperationPlans(params).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(404);
        }
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      req.flush(
        { message: 'No plans found' },
        { status: 404, statusText: 'Not Found' }
      );
    });
  });

  describe('getPlansByTargetDay', () => {
    it('should perform GET with targetDay parameter and return plans', () => {
      const targetDay = '2025-12-30';

      const backendResponse = {
        targetDay: '2025-12-30',
        plansCount: 1,
        plans: mockPersistedPlans
      };

      service.getPlansByTargetDay(targetDay).subscribe((plans) => {
        expect(plans).toEqual(mockPersistedPlans);
        expect(plans.length).toBe(1);
      });

      const req = httpMock.expectOne((request) => {
        return request.url === baseUrl && request.params.get('targetDay') === targetDay;
      });

      expect(req.request.method).toBe('GET');
      req.flush(backendResponse);
    });

    it('should extract plans from wrapped response', () => {
      const targetDay = '2025-12-31';

      const backendResponse = {
        targetDay: '2025-12-31',
        plansCount: 2,
        plans: [mockPersistedPlans[0], { ...mockPersistedPlans[0], planId: 'PLAN-002' }]
      };

      service.getPlansByTargetDay(targetDay).subscribe((plans) => {
        expect(plans.length).toBe(2);
        expect(plans[0].planId).toBe('PLAN-001');
        expect(plans[1].planId).toBe('PLAN-002');
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      req.flush(backendResponse);
    });

    it('should handle empty plans for target day', () => {
      const targetDay = '2026-01-15';

      const backendResponse = {
        targetDay: '2026-01-15',
        plansCount: 0,
        plans: []
      };

      service.getPlansByTargetDay(targetDay).subscribe((plans) => {
        expect(plans).toEqual([]);
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      req.flush(backendResponse);
    });

    it('should handle error when fetching plans by targetDay', () => {
      const targetDay = '2025-12-30';

      service.getPlansByTargetDay(targetDay).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(500);
        }
      });

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      req.flush(
        { message: 'Server error' },
        { status: 500, statusText: 'Internal Server Error' }
      );
    });
  });

  describe('getResourceAllocation', () => {
    it('should perform GET to /resourceAllocation with query parameters', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      };

      service.getResourceAllocation(params).subscribe((response) => {
        expect(response).toEqual(mockResourceAllocation);
        expect(response.resourceId).toBe('CRANE-001');
        expect(response.totalOperations).toBe(2);
        expect(response.operations.length).toBe(2);
      });

      const req = httpMock.expectOne((request) => {
        return request.url === `${baseUrl}/resourceAllocation` && request.method === 'GET';
      });

      expect(req.request.params.get('resourceId')).toBe('CRANE-001');
      expect(req.request.params.get('resourceType')).toBe('crane');
      expect(req.request.params.get('from')).toBe('2025-12-28');
      expect(req.request.params.get('to')).toBe('2026-01-03');
      req.flush(mockResourceAllocation);
    });

    it('should get allocation for truck resource', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'TRUCK-001',
        resourceType: 'truck',
        from: '2025-12-28',
        to: '2026-01-03'
      };

      const truckAllocation: ResourceAllocationResponse = {
        ...mockResourceAllocation,
        resourceId: 'TRUCK-001',
        resourceType: 'truck'
      };

      service.getResourceAllocation(params).subscribe((response) => {
        expect(response.resourceType).toBe('truck');
        expect(response.resourceId).toBe('TRUCK-001');
      });

      const req = httpMock.expectOne((request) => {
        return request.url === `${baseUrl}/resourceAllocation`;
      });
      req.flush(truckAllocation);
    });

    it('should get allocation for staff resource', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'STAFF-001',
        resourceType: 'staff',
        from: '2025-12-28',
        to: '2026-01-03'
      };

      const staffAllocation: ResourceAllocationResponse = {
        ...mockResourceAllocation,
        resourceId: 'STAFF-001',
        resourceType: 'staff'
      };

      service.getResourceAllocation(params).subscribe((response) => {
        expect(response.resourceType).toBe('staff');
      });

      const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resourceAllocation`);
      req.flush(staffAllocation);
    });

    it('should get allocation for storage area resource', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'STORAGE-001',
        resourceType: 'storageArea',
        from: '2025-12-28',
        to: '2026-01-03'
      };

      const storageAllocation: ResourceAllocationResponse = {
        ...mockResourceAllocation,
        resourceId: 'STORAGE-001',
        resourceType: 'storageArea'
      };

      service.getResourceAllocation(params).subscribe((response) => {
        expect(response.resourceType).toBe('storageArea');
      });

      const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resourceAllocation`);
      req.flush(storageAllocation);
    });

    it('should handle empty operations for resource allocation', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'CRANE-002',
        resourceType: 'crane',
        from: '2026-01-10',
        to: '2026-01-15'
      };

      const emptyAllocation: ResourceAllocationResponse = {
        resourceId: 'CRANE-002',
        resourceType: 'crane',
        from: '2026-01-10',
        to: '2026-01-15',
        totalAllocatedTimeMinutes: 0,
        totalOperations: 0,
        operations: []
      };

      service.getResourceAllocation(params).subscribe((response) => {
        expect(response.operations).toEqual([]);
        expect(response.totalOperations).toBe(0);
        expect(response.totalAllocatedTimeMinutes).toBe(0);
      });

      const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resourceAllocation`);
      req.flush(emptyAllocation);
    });

    it('should handle resource not found error', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'INVALID-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      };

      service.getResourceAllocation(params).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(404);
          expect(err.error.message).toBe('Resource not found');
        }
      });

      const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resourceAllocation`);
      req.flush(
        { message: 'Resource not found' },
        { status: 404, statusText: 'Not Found' }
      );
    });

    it('should handle invalid date range error', () => {
      const params: ResourceAllocationQueryParams = {
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2026-01-10',
        to: '2026-01-05' // Invalid: to before from
      };

      service.getResourceAllocation(params).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(400);
        }
      });

      const req = httpMock.expectOne((request) => request.url === `${baseUrl}/resourceAllocation`);
      req.flush(
        { message: 'Invalid date range' },
        { status: 400, statusText: 'Bad Request' }
      );
    });
  });

  describe('Error Handling', () => {
    it('should propagate network errors', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.previewOperationPlans(requestData).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.error).toBeInstanceOf(ProgressEvent);
          expect(err.status).toBe(0);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      req.error(new ProgressEvent('Network error'));
    });

    it('should handle timeout errors', () => {
      const requestData = {
        targetDay: '2025-12-30',
        algorithm: 'OPTIMAL'
      };

      service.confirmOperationPlans(requestData).subscribe({
        next: () => fail('expected an error'),
        error: (err: HttpErrorResponse) => {
          expect(err.status).toBe(504);
        }
      });

      const req = httpMock.expectOne(`${baseUrl}/confirm`);
      req.flush(
        { message: 'Request timeout' },
        { status: 504, statusText: 'Gateway Timeout' }
      );
    });
  });

  describe('Edge Cases', () => {
    it('should handle plans with no operations', () => {
      const emptyPlan: OperationPlan = {
        ...mockOperationPlan,
        operations: [],
        totalOperations: 0
      };

      const previewResponse: OperationPlanPreviewResponse = {
        ...mockPreviewResponse,
        plans: [emptyPlan]
      };

      service.previewOperationPlans({ targetDay: '2025-12-30', algorithm: 'OPTIMAL' })
        .subscribe((response) => {
          expect(response.plans[0].operations.length).toBe(0);
        });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      req.flush(previewResponse);
    });

    it('should handle multiple plans in response', () => {
      const multiplePlans: OperationPlan[] = [
        mockOperationPlan,
        { ...mockOperationPlan, vvnId: 'VVN-002' },
        { ...mockOperationPlan, vvnId: 'VVN-003' }
      ];

      const previewResponse: OperationPlanPreviewResponse = {
        ...mockPreviewResponse,
        plans: multiplePlans,
        metadata: { ...mockPreviewResponse.metadata, vvnsCount: 3 }
      };

      service.previewOperationPlans({ targetDay: '2025-12-30', algorithm: 'OPTIMAL' })
        .subscribe((response) => {
          expect(response.plans.length).toBe(3);
          expect(response.metadata.vvnsCount).toBe(3);
        });

      const req = httpMock.expectOne(`${baseUrl}/preview`);
      req.flush(previewResponse);
    });

    it('should handle null/undefined optional fields', () => {
      const params: OperationPlanQueryParams = {};

      service.getOperationPlans(params).subscribe();

      const req = httpMock.expectOne((request) => request.url === baseUrl);
      expect(req.request.params.keys().length).toBe(0);
      req.flush({ plans: [] });
    });
  });
});

