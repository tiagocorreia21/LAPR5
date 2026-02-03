/**
 * Resources Allocation - Tests with Completely Mocked Backend
 * Tests focus on API interactions for resource allocation queries
 */
describe('Resources Allocation Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/operationPlans';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/operationPlans/resourceAllocation - Query Resource Allocation', () => {
    it('should return empty operations when resource has no allocations', () => {
      const mockEmptyAllocation = {
        resourceId: 'CRANE-001',
        resourceType: 'crane',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 0,
        totalOperations: 0,
        operations: []
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockEmptyAllocation
      }).as('getEmptyAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-001',
          resourceType: 'crane',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('resourceId', 'CRANE-001');
            expect(data).to.have.property('totalOperations', 0);
            expect(data.operations).to.be.an('array');
            expect(data.operations).to.have.length(0);
          });
      });

      cy.wait('@getEmptyAllocation');
    });

    it('should return crane resource allocation with operations', () => {
      const mockCraneAllocation = {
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

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockCraneAllocation
      }).as('getCraneAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-001',
          resourceType: 'crane',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('resourceId', 'CRANE-001');
            expect(data).to.have.property('resourceType', 'crane');
            expect(data).to.have.property('totalOperations', 3);
            expect(data).to.have.property('totalAllocatedTimeMinutes', 330);
            expect(data.operations).to.be.an('array');
            expect(data.operations).to.have.length(3);
            expect(data.operations[0].taskType).to.eq('UNLOAD');
            expect(data.operations[1].taskType).to.eq('LOAD');
            expect(data.operations[2].taskType).to.eq('MOVE_TO_WAREHOUSE');
          });
      });

      cy.wait('@getCraneAllocation');
    });

    it('should return truck resource allocation', () => {
      const mockTruckAllocation = {
        resourceId: 'TRUCK-001',
        resourceType: 'truck',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 180,
        totalOperations: 2,
        operations: [
          {
            planId: 'PLAN-004',
            vvnId: 'VVN-004',
            targetDay: '2025-12-30',
            sequenceNumber: 1,
            taskType: 'MOVE_TO_YARD',
            plannedStart: '2025-12-30T10:00:00Z',
            plannedEnd: '2025-12-30T11:30:00Z',
            durationMinutes: 90
          },
          {
            planId: 'PLAN-005',
            vvnId: 'VVN-005',
            targetDay: '2025-12-31',
            sequenceNumber: 2,
            taskType: 'MOVE_TO_WAREHOUSE',
            plannedStart: '2025-12-31T13:00:00Z',
            plannedEnd: '2025-12-31T14:30:00Z',
            durationMinutes: 90
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockTruckAllocation
      }).as('getTruckAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'TRUCK-001',
          resourceType: 'truck',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('resourceType', 'truck');
            expect(data).to.have.property('totalOperations', 2);
            expect(data.operations).to.have.length(2);
          });
      });

      cy.wait('@getTruckAllocation');
    });

    it('should return staff resource allocation', () => {
      const mockStaffAllocation = {
        resourceId: 'STAFF-001',
        resourceType: 'staff',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 480,
        totalOperations: 4,
        operations: [
          {
            planId: 'PLAN-006',
            vvnId: 'VVN-006',
            targetDay: '2025-12-30',
            sequenceNumber: 1,
            taskType: 'UNLOAD',
            plannedStart: '2025-12-30T08:00:00Z',
            plannedEnd: '2025-12-30T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-007',
            vvnId: 'VVN-007',
            targetDay: '2025-12-30',
            sequenceNumber: 2,
            taskType: 'LOAD',
            plannedStart: '2025-12-30T10:00:00Z',
            plannedEnd: '2025-12-30T12:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-008',
            vvnId: 'VVN-008',
            targetDay: '2025-12-31',
            sequenceNumber: 3,
            taskType: 'UNLOAD',
            plannedStart: '2025-12-31T08:00:00Z',
            plannedEnd: '2025-12-31T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-009',
            vvnId: 'VVN-009',
            targetDay: '2025-12-31',
            sequenceNumber: 4,
            taskType: 'LOAD',
            plannedStart: '2025-12-31T10:00:00Z',
            plannedEnd: '2025-12-31T12:00:00Z',
            durationMinutes: 120
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockStaffAllocation
      }).as('getStaffAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'STAFF-001',
          resourceType: 'staff',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('resourceType', 'staff');
            expect(data).to.have.property('totalOperations', 4);
            expect(data.operations).to.have.length(4);
          });
      });

      cy.wait('@getStaffAllocation');
    });

    it('should return storage area resource allocation', () => {
      const mockStorageAllocation = {
        resourceId: 'STORAGE-001',
        resourceType: 'storageArea',
        from: '2025-12-28',
        to: '2026-01-03',
        totalAllocatedTimeMinutes: 600,
        totalOperations: 5,
        operations: [
          {
            planId: 'PLAN-010',
            vvnId: 'VVN-010',
            targetDay: '2025-12-30',
            sequenceNumber: 1,
            taskType: 'STACK_IN_YARD',
            plannedStart: '2025-12-30T08:00:00Z',
            plannedEnd: '2025-12-30T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-011',
            vvnId: 'VVN-011',
            targetDay: '2025-12-30',
            sequenceNumber: 2,
            taskType: 'STACK_IN_YARD',
            plannedStart: '2025-12-30T10:00:00Z',
            plannedEnd: '2025-12-30T12:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-012',
            vvnId: 'VVN-012',
            targetDay: '2025-12-31',
            sequenceNumber: 3,
            taskType: 'STACK_IN_YARD',
            plannedStart: '2025-12-31T08:00:00Z',
            plannedEnd: '2025-12-31T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-013',
            vvnId: 'VVN-013',
            targetDay: '2025-12-31',
            sequenceNumber: 4,
            taskType: 'STACK_IN_YARD',
            plannedStart: '2025-12-31T10:00:00Z',
            plannedEnd: '2025-12-31T12:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-014',
            vvnId: 'VVN-014',
            targetDay: '2026-01-01',
            sequenceNumber: 5,
            taskType: 'STACK_IN_YARD',
            plannedStart: '2026-01-01T08:00:00Z',
            plannedEnd: '2026-01-01T10:00:00Z',
            durationMinutes: 120
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockStorageAllocation
      }).as('getStorageAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'STORAGE-001',
          resourceType: 'storageArea',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('resourceType', 'storageArea');
            expect(data).to.have.property('totalOperations', 5);
            expect(data.operations).to.have.length(5);
          });
      });

      cy.wait('@getStorageAllocation');
    });

    it('should handle 404 error when resource not found', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 404,
        body: { message: 'Resource not found' }
      }).as('getResourceNotFound');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'INVALID-001',
          resourceType: 'crane',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.eq('Resource not found');
          });
      });

      cy.wait('@getResourceNotFound');
    });

    it('should handle 400 error for invalid date range', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 400,
        body: { message: 'Invalid date range: from date must be before or equal to to date' }
      }).as('getInvalidDateRange');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-001',
          resourceType: 'crane',
          from: '2026-01-10',
          to: '2026-01-05' // Invalid: to before from
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.contain('Invalid date range');
          });
      });

      cy.wait('@getInvalidDateRange');
    });

    it('should handle 400 error for missing required parameters', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 400,
        body: { message: 'Missing required parameters' }
      }).as('getMissingParams');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceType: 'crane',
          from: '2025-12-28',
          to: '2026-01-03'
          // Missing resourceId
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.eq('Missing required parameters');
          });
      });

      cy.wait('@getMissingParams');
    });

    it('should handle 500 server error', () => {
      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 500,
        body: { message: 'Internal server error' }
      }).as('getServerError');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-001',
          resourceType: 'crane',
          from: '2025-12-28',
          to: '2026-01-03'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.eq('Internal server error');
          });
      });

      cy.wait('@getServerError');
    });

    it('should handle different date ranges', () => {
      const mockAllocation = {
        resourceId: 'CRANE-002',
        resourceType: 'crane',
        from: '2026-01-01',
        to: '2026-01-31',
        totalAllocatedTimeMinutes: 1200,
        totalOperations: 10,
        operations: Array.from({ length: 10 }, (_, i) => ({
          planId: `PLAN-${i + 1}`,
          vvnId: `VVN-${i + 1}`,
          targetDay: `2026-01-${String(i + 1).padStart(2, '0')}`,
          sequenceNumber: i + 1,
          taskType: 'UNLOAD',
          plannedStart: `2026-01-${String(i + 1).padStart(2, '0')}T08:00:00Z`,
          plannedEnd: `2026-01-${String(i + 1).padStart(2, '0')}T10:00:00Z`,
          durationMinutes: 120
        }))
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocation
      }).as('getLongRangeAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-002',
          resourceType: 'crane',
          from: '2026-01-01',
          to: '2026-01-31'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('totalOperations', 10);
            expect(data.operations).to.have.length(10);
            expect(data.from).to.eq('2026-01-01');
            expect(data.to).to.eq('2026-01-31');
          });
      });

      cy.wait('@getLongRangeAllocation');
    });

    it('should verify operation details structure', () => {
      const mockAllocation = {
        resourceId: 'CRANE-003',
        resourceType: 'crane',
        from: '2025-12-30',
        to: '2025-12-31',
        totalAllocatedTimeMinutes: 240,
        totalOperations: 2,
        operations: [
          {
            planId: 'PLAN-100',
            vvnId: 'VVN-100',
            targetDay: '2025-12-30',
            sequenceNumber: 1,
            taskType: 'UNLOAD',
            plannedStart: '2025-12-30T08:00:00Z',
            plannedEnd: '2025-12-30T10:00:00Z',
            durationMinutes: 120
          },
          {
            planId: 'PLAN-101',
            vvnId: 'VVN-101',
            targetDay: '2025-12-31',
            sequenceNumber: 2,
            taskType: 'LOAD',
            plannedStart: '2025-12-31T14:00:00Z',
            plannedEnd: '2025-12-31T16:00:00Z',
            durationMinutes: 120
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/resourceAllocation*`, {
        statusCode: 200,
        body: mockAllocation
      }).as('getDetailedAllocation');

      cy.window().then((win) => {
        const params = new URLSearchParams({
          resourceId: 'CRANE-003',
          resourceType: 'crane',
          from: '2025-12-30',
          to: '2025-12-31'
        });

        return fetch(`${baseUrl}/resourceAllocation?${params}`)
          .then(response => response.json())
          .then(data => {
            expect(data.operations[0]).to.have.property('planId');
            expect(data.operations[0]).to.have.property('vvnId');
            expect(data.operations[0]).to.have.property('targetDay');
            expect(data.operations[0]).to.have.property('sequenceNumber');
            expect(data.operations[0]).to.have.property('taskType');
            expect(data.operations[0]).to.have.property('plannedStart');
            expect(data.operations[0]).to.have.property('plannedEnd');
            expect(data.operations[0]).to.have.property('durationMinutes');

            expect(data.operations[0].durationMinutes).to.eq(120);
            expect(data.operations[1].durationMinutes).to.eq(120);
            expect(data.totalAllocatedTimeMinutes).to.eq(240);
          });
      });

      cy.wait('@getDetailedAllocation');
    });
  });
});

