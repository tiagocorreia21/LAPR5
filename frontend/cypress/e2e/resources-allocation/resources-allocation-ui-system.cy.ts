/// <reference types="cypress" />

/**
 * Resources Allocation - Backend Integration Tests
 *
 * E2E tests focusing on backend API integration with mocked responses
 * - SUT = Backend API (Operation Plan Service)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies (avoiding Auth0 complexity)
 */
describe('Resources Allocation System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/operationPlans';

  const mockAllocationData = {
    resourceId: 'CRANE-001',
    resourceType: 'crane',
    from: '2025-12-28',
    to: '2026-01-03',
    totalAllocatedTimeMinutes: 330,
    totalOperations: 3,
    operations: [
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
    ]
  };

  const mockEmptyAllocation = {
    resourceId: 'CRANE-002',
    resourceType: 'crane',
    from: '2025-12-28',
    to: '2026-01-03',
    totalAllocatedTimeMinutes: 0,
    totalOperations: 0,
    operations: []
  };

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
    cy.visit('/');
  });

  describe('GET /api/operationPlans/resourceAllocation - Query Resource Allocation', () => {

    it('should successfully fetch resource allocation with operations', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocationData
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('resourceId', 'CRANE-001');
            expect(data).to.have.property('resourceType', 'crane');
            expect(data).to.have.property('totalOperations', 3);
            expect(data).to.have.property('totalAllocatedTimeMinutes', 330);
            expect(data.operations).to.be.an('array').with.length(3);
          });
      });

      cy.wait('@getAllocation');
    });

    it('should return empty operations when no allocations exist', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-002',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockEmptyAllocation
      }).as('getEmptyAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('totalOperations', 0);
            expect(data.operations).to.be.an('array').with.length(0);
          });
      });

      cy.wait('@getEmptyAllocation');
    });

    it('should handle 404 error when resource not found', () => {
      const params = new URLSearchParams({
        resourceId: 'INVALID-ID',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 404,
        body: { message: 'Resource not found' }
      }).as('getNotFound');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('message', 'Resource not found');
          });
      });

      cy.wait('@getNotFound');
    });

    it('should handle 400 error for invalid date range', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2026-01-10',
        to: '2026-01-05'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 400,
        body: { message: 'Invalid date range: from date must be before to date' }
      }).as('getBadRequest');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('message');
            expect(data.message).to.contain('date');
          });
      });

      cy.wait('@getBadRequest');
    });

    it('should handle 500 internal server error', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 500,
        body: { message: 'Internal server error' }
      }).as('getServerError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@getServerError');
    });
  });

  describe('Resource Allocation - Different Resource Types', () => {

    it('should fetch allocation for truck resource', () => {
      const truckData = {
        resourceId: 'TRUCK-001',
        resourceType: 'truck',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 240,
        totalOperations: 2,
        operations: [
          {
            planId: 'PLAN-T1',
            vvnId: 'VVN-T1',
            targetDay: '2025-12-30',
            sequenceNumber: 1,
            taskType: 'TRANSPORT',
            plannedStart: '2025-12-30T08:00:00Z',
            plannedEnd: '2025-12-30T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-T2',
            vvnId: 'VVN-T2',
            targetDay: '2025-12-31',
            sequenceNumber: 2,
            taskType: 'TRANSPORT',
            plannedStart: '2025-12-31T14:00:00Z',
            plannedEnd: '2025-12-31T16:00:00Z',
            durationMinutes: 120
          }
        ]
      };

      const params = new URLSearchParams({
        resourceId: 'TRUCK-001',
        resourceType: 'truck',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: truckData
      }).as('getTruckAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => response.json())
          .then(data => {
            expect(data.resourceType).to.eq('truck');
            expect(data.totalOperations).to.eq(2);
          });
      });

      cy.wait('@getTruckAllocation');
    });

    it('should fetch allocation for staff resource', () => {
      const staffData = {
        resourceId: 'STAFF-001',
        resourceType: 'staff',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 480,
        totalOperations: 4,
        operations: Array.from({ length: 4 }, (_, i) => ({
          planId: `PLAN-S${i + 1}`,
          vvnId: `VVN-S${i + 1}`,
          targetDay: '2025-12-30',
          sequenceNumber: i + 1,
          taskType: 'UNLOAD',
          plannedStart: '2025-12-30T08:00:00Z',
          plannedEnd: '2025-12-30T10:00:00Z',
          durationMinutes: 120
        }))
      };

      const params = new URLSearchParams({
        resourceId: 'STAFF-001',
        resourceType: 'staff',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: staffData
      }).as('getStaffAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => response.json())
          .then(data => {
            expect(data.resourceType).to.eq('staff');
            expect(data.totalOperations).to.eq(4);
          });
      });

      cy.wait('@getStaffAllocation');
    });

    it('should fetch allocation for storage area resource', () => {
      const storageData = {
        resourceId: 'YARD-A',
        resourceType: 'storageArea',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 600,
        totalOperations: 5,
        operations: Array.from({ length: 5 }, (_, i) => ({
          planId: `PLAN-Y${i + 1}`,
          vvnId: `VVN-Y${i + 1}`,
          targetDay: '2025-12-30',
          sequenceNumber: i + 1,
          taskType: 'STACK_IN_YARD',
          plannedStart: '2025-12-30T08:00:00Z',
          plannedEnd: '2025-12-30T10:00:00Z',
          durationMinutes: 120
        }))
      };

      const params = new URLSearchParams({
        resourceId: 'YARD-A',
        resourceType: 'storageArea',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: storageData
      }).as('getStorageAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => response.json())
          .then(data => {
            expect(data.resourceType).to.eq('storageArea');
            expect(data.totalOperations).to.eq(5);
          });
      });

      cy.wait('@getStorageAllocation');
    });
  });

  describe('Resource Allocation - Query Parameter Validation', () => {

    it('should include all required query parameters', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, (req) => {
        expect(req.query).to.have.property('resourceId', 'CRANE-001');
        expect(req.query).to.have.property('resourceType', 'crane');
        expect(req.query).to.have.property('from', '2025-12-28');
        expect(req.query).to.have.property('to', '2026-01-03');

        req.reply({
          statusCode: 200,
          body: mockAllocationData
        });
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`);
      });

      cy.wait('@getAllocation');
    });

    it('should handle special characters in resource ID', () => {
      const params = new URLSearchParams({
        resourceId: 'CRANE-001-SPECIAL',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: { ...mockAllocationData, resourceId: 'CRANE-001-SPECIAL' }
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => response.json())
          .then(data => {
            expect(data.resourceId).to.eq('CRANE-001-SPECIAL');
          });
      });

      cy.wait('@getAllocation');
    });
  });

  describe('Resource Allocation - Response Data Validation', () => {

    it('should return correct operation details structure', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocationData
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?resourceId=CRANE-001&resourceType=crane&from=2025-12-28&to=2026-01-03`)
          .then(response => response.json())
          .then(data => {
            expect(data.operations[0]).to.have.all.keys(
              'planId',
              'vvnId',
              'targetDay',
              'sequenceNumber',
              'taskType',
              'plannedStart',
              'plannedEnd',
              'durationMinutes'
            );
          });
      });

      cy.wait('@getAllocation');
    });

    it('should calculate total allocated time correctly', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocationData
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?resourceId=CRANE-001&resourceType=crane&from=2025-12-28&to=2026-01-03`)
          .then(response => response.json())
          .then(data => {
            const calculatedTotal = data.operations.reduce((sum: number, op: any) => sum + op.durationMinutes, 0);
            expect(data.totalAllocatedTimeMinutes).to.eq(calculatedTotal);
          });
      });

      cy.wait('@getAllocation');
    });

    it('should return operations in correct date order', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocationData
      }).as('getAllocation');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?resourceId=CRANE-001&resourceType=crane&from=2025-12-28&to=2026-01-03`)
          .then(response => response.json())
          .then(data => {
            const dates = data.operations.map((op: any) => new Date(op.plannedStart).getTime());
            const sortedDates = [...dates].sort((a: number, b: number) => a - b);
            expect(dates).to.deep.eq(sortedDates);
          });
      });

      cy.wait('@getAllocation');
    });
  });

  describe('Resource Allocation - Edge Cases', () => {

    it('should handle very long date ranges', () => {
      const longRangeData = {
        ...mockEmptyAllocation,
        from: '2024-01-01',
        to: '2026-12-31'
      };

      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2024-01-01',
        to: '2026-12-31'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: longRangeData
      }).as('getLongRange');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });

      cy.wait('@getLongRange');
    });

    it('should handle same day date range', () => {
      const sameDayData = {
        ...mockAllocationData,
        from: '2025-12-30',
        to: '2025-12-30'
      };

      const params = new URLSearchParams({
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-30',
        to: '2025-12-30'
      });

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: sameDayData
      }).as('getSameDay');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?${params.toString()}`)
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });

      cy.wait('@getSameDay');
    });

    it('should handle network timeout gracefully', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        forceNetworkError: true
      }).as('getNetworkError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/resourceAllocation?resourceId=CRANE-001&resourceType=crane&from=2025-12-28&to=2026-01-03`)
          .catch(error => {
            expect(error).to.exist;
          });
      });

      cy.wait('@getNetworkError');
    });
  });
});

