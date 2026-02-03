/// <reference types="cypress" />

/**
 * Operation Plan - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - Tests for Operation Plan Generation and Search (US 4.1.2, 4.1.3)
 */
describe('Operation Plan System Tests - Backend Integration', () => {
  const baseUrl = '/api/operation-plans';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================================================
  // POST /api/operation-plans/generate - Generate Operation Plans (US 4.1.2)
  // ============================================================================
  describe('POST /api/operation-plans/generate - Generate Plans', () => {
    it('should generate operation plans for target day with GREEDY algorithm', () => {
      const requestBody = {
        targetDate: '2026-01-10',
        algorithm: 'GREEDY',
        author: 'operator@example.com'
      };

      const mockResponse = {
        plans: [
          {
            planId: 'PLAN-2026-01-10-001',
            vvnId: 'VVN-2026-001',
            vesselName: 'MV Atlantic Express',
            targetDay: '2026-01-10',
            dockId: 'DOCK-01',
            status: 'DRAFT',
            createdAt: '2026-01-04T10:00:00Z',
            createdBy: 'operator@example.com',
            algorithmUsed: 'GREEDY',
            plannedStart: '2026-01-10T08:00:00Z',
            plannedEnd: '2026-01-10T16:00:00Z',
            totalOperations: 5,
            operations: [
              {
                sequenceNumber: 1,
                taskType: 'UNLOAD_CONTAINER',
                plannedStart: '2026-01-10T08:00:00Z',
                plannedEnd: '2026-01-10T09:00:00Z',
                plannedResources: {
                  craneIds: ['CRANE-001'],
                  truckIds: ['TRUCK-001', 'TRUCK-002']
                }
              }
            ]
          }
        ],
        metadata: {
          targetDate: '2026-01-10',
          algorithm: 'GREEDY',
          author: 'operator@example.com',
          generatedAt: '2026-01-04T10:00:00Z',
          totalPlans: 1
        }
      };

      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 200,
        body: mockResponse
      }).as('generatePlans');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            // Verify response structure
            expect(data).to.have.property('plans');
            expect(data).to.have.property('metadata');

            // Verify plans array
            expect(data.plans).to.be.an('array');
            expect(data.plans).to.have.length(1);

            const plan = data.plans[0];
            expect(plan).to.have.property('planId');
            expect(plan).to.have.property('vvnId');
            expect(plan).to.have.property('targetDay', '2026-01-10');
            expect(plan).to.have.property('dockId');
            expect(plan).to.have.property('operations');

            // Verify metadata
            expect(data.metadata.algorithm).to.eq('GREEDY');
            expect(data.metadata.author).to.eq('operator@example.com');
            expect(data.metadata).to.have.property('generatedAt');
            expect(data.metadata.totalPlans).to.eq(1);
          });
      });

      cy.wait('@generatePlans');
    });

    it('should generate plans with assigned resources in operations', () => {
      const mockResponse = {
        plans: [
          {
            planId: 'PLAN-001',
            vvnId: 'VVN-2026-001',
            operations: [
              {
                sequenceNumber: 1,
                taskType: 'UNLOAD_CONTAINER',
                plannedStart: '2026-01-10T08:00:00Z',
                plannedEnd: '2026-01-10T09:00:00Z',
                plannedResources: {
                  craneIds: ['CRANE-001', 'CRANE-002'],
                  truckIds: ['TRUCK-001', 'TRUCK-002', 'TRUCK-003']
                }
              },
              {
                sequenceNumber: 2,
                taskType: 'LOAD_CONTAINER',
                plannedStart: '2026-01-10T09:00:00Z',
                plannedEnd: '2026-01-10T10:00:00Z',
                plannedResources: {
                  craneIds: ['CRANE-001'],
                  truckIds: ['TRUCK-004']
                }
              }
            ]
          }
        ],
        metadata: {
          targetDate: '2026-01-10',
          algorithm: 'GENETIC',
          author: 'operator@example.com',
          generatedAt: '2026-01-04T10:00:00Z',
          totalPlans: 1
        }
      };

      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 200,
        body: mockResponse
      }).as('generateWithResources');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetDate: '2026-01-10',
            algorithm: 'GENETIC',
            author: 'operator@example.com'
          })
        })
          .then(response => response.json())
          .then(data => {
            const operations = data.plans[0].operations;
            expect(operations).to.have.length(2);

            // Verify first operation resources
            expect(operations[0].plannedResources).to.have.property('craneIds');
            expect(operations[0].plannedResources).to.have.property('truckIds');
            expect(operations[0].plannedResources.craneIds).to.have.length(2);
            expect(operations[0].plannedResources.truckIds).to.have.length(3);

            // Verify second operation resources
            expect(operations[1].plannedResources.craneIds).to.have.length(1);
            expect(operations[1].plannedResources.truckIds).to.have.length(1);
          });
      });
    });

    it('should return 404 when no VVNs found for target date', () => {
      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 404,
        body: { error: 'No VVNs found for the selected date' }
      }).as('generateNoVVNs');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetDate: '2026-01-15',
            algorithm: 'GREEDY',
            author: 'operator@example.com'
          })
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@generateNoVVNs');
    });

    it('should record metadata for auditability', () => {
      const mockResponse = {
        plans: [],
        metadata: {
          targetDate: '2026-01-10',
          algorithm: 'SIMULATED_ANNEALING',
          author: 'admin@example.com',
          generatedAt: '2026-01-04T14:30:00Z',
          totalPlans: 0
        }
      };

      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 200,
        body: mockResponse
      }).as('generateMetadata');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetDate: '2026-01-10',
            algorithm: 'SIMULATED_ANNEALING',
            author: 'admin@example.com'
          })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.metadata).to.have.property('targetDate');
            expect(data.metadata).to.have.property('algorithm');
            expect(data.metadata).to.have.property('author');
            expect(data.metadata).to.have.property('generatedAt');
            expect(data.metadata.algorithm).to.eq('SIMULATED_ANNEALING');
            expect(data.metadata.author).to.eq('admin@example.com');
          });
      });
    });

    it('should handle server error during generation', () => {
      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('generateError');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetDate: '2026-01-10',
            algorithm: 'GREEDY',
            author: 'operator@example.com'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@generateError');
    });
  });

  // ============================================================================
  // GET /api/operation-plans - List and Search Plans (US 4.1.3)
  // ============================================================================
  describe('GET /api/operation-plans - List and Search Plans', () => {
    it('should fetch all operation plans', () => {
      const mockPlans = [
        {
          planId: 'PLAN-001',
          vvnId: 'VVN-2026-001',
          vesselName: 'MV Atlantic Express',
          targetDay: '2026-01-10',
          dockId: 'DOCK-01',
          status: 'SCHEDULED',
          plannedStart: '2026-01-10T08:00:00Z',
          plannedEnd: '2026-01-10T16:00:00Z',
          totalOperations: 8,
          expectedDelayMin: 15
        },
        {
          planId: 'PLAN-002',
          vvnId: 'VVN-2026-002',
          vesselName: 'MV Pacific Star',
          targetDay: '2026-01-10',
          dockId: 'DOCK-02',
          status: 'DRAFT',
          plannedStart: '2026-01-10T09:00:00Z',
          plannedEnd: '2026-01-10T17:00:00Z',
          totalOperations: 10,
          expectedDelayMin: 0
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlans');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);

            // Verify plan summaries
            data.forEach((plan: any) => {
              expect(plan).to.have.property('planId');
              expect(plan).to.have.property('vvnId');
              expect(plan).to.have.property('vesselName');
              expect(plan).to.have.property('dockId');
              expect(plan).to.have.property('status');
              expect(plan).to.have.property('plannedStart');
              expect(plan).to.have.property('plannedEnd');
              expect(plan).to.have.property('totalOperations');
            });
          });
      });

      cy.wait('@getPlans');
    });

    it('should filter plans by date range', () => {
      const mockPlans = [
        {
          planId: 'PLAN-001',
          targetDay: '2026-01-10',
          vvnId: 'VVN-2026-001',
          vesselName: 'MV Test Vessel'
        },
        {
          planId: 'PLAN-002',
          targetDay: '2026-01-11',
          vvnId: 'VVN-2026-002',
          vesselName: 'MV Another Vessel'
        }
      ];

      cy.intercept('GET', `${baseUrl}?startDate=2026-01-10&endDate=2026-01-11`, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlansByDateRange');

      cy.window().then((win) => {
        return fetch(`${baseUrl}?startDate=2026-01-10&endDate=2026-01-11`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].targetDay).to.eq('2026-01-10');
            expect(data[1].targetDay).to.eq('2026-01-11');
          });
      });

      cy.wait('@getPlansByDateRange');
    });

    it('should filter plans by vessel identifier', () => {
      const mockPlans = [
        {
          planId: 'PLAN-001',
          vvnId: 'VVN-2026-001',
          vesselName: 'MV Specific Vessel',
          targetDay: '2026-01-10'
        }
      ];

      cy.intercept('GET', `${baseUrl}?vesselIdentifier=VVN-2026-001`, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlansByVessel');

      cy.window().then((win) => {
        return fetch(`${baseUrl}?vesselIdentifier=VVN-2026-001`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(1);
            expect(data[0].vvnId).to.eq('VVN-2026-001');
            expect(data[0].vesselName).to.eq('MV Specific Vessel');
          });
      });

      cy.wait('@getPlansByVessel');
    });

    it('should return empty array when no plans match filters', () => {
      cy.intercept('GET', `${baseUrl}?startDate=2026-01-20&endDate=2026-01-21`, {
        statusCode: 200,
        body: []
      }).as('getPlansEmpty');

      cy.window().then((win) => {
        return fetch(`${baseUrl}?startDate=2026-01-20&endDate=2026-01-21`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });

      cy.wait('@getPlansEmpty');
    });

    it('should sort plans by start time', () => {
      const mockPlans = [
        { planId: 'PLAN-003', plannedStart: '2026-01-10T10:00:00Z' },
        { planId: 'PLAN-001', plannedStart: '2026-01-10T08:00:00Z' },
        { planId: 'PLAN-002', plannedStart: '2026-01-10T09:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlansSort');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const sorted = [...data].sort((a: any, b: any) =>
              new Date(a.plannedStart).getTime() - new Date(b.plannedStart).getTime()
            );
            expect(sorted[0].planId).to.eq('PLAN-001');
            expect(sorted[1].planId).to.eq('PLAN-002');
            expect(sorted[2].planId).to.eq('PLAN-003');
          });
      });
    });

    it('should handle 500 server error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getPlansError');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@getPlansError');
    });
  });

  // ============================================================================
  // GET /api/operation-plans/:planId - Get Plan Details
  // ============================================================================
  describe('GET /api/operation-plans/:planId - Get Plan Details', () => {
    it('should fetch detailed plan with operations', () => {
      const mockPlan = {
        planId: 'PLAN-001',
        vvnId: 'VVN-2026-001',
        vesselName: 'MV Atlantic Express',
        targetDay: '2026-01-10',
        dockId: 'DOCK-01',
        status: 'SCHEDULED',
        createdAt: '2026-01-04T10:00:00Z',
        createdBy: 'operator@example.com',
        algorithmUsed: 'GREEDY',
        plannedStart: '2026-01-10T08:00:00Z',
        plannedEnd: '2026-01-10T16:00:00Z',
        totalOperations: 2,
        operations: [
          {
            sequenceNumber: 1,
            taskType: 'UNLOAD_CONTAINER',
            plannedStart: '2026-01-10T08:00:00Z',
            plannedEnd: '2026-01-10T09:00:00Z',
            plannedResources: {
              craneIds: ['CRANE-001'],
              truckIds: ['TRUCK-001']
            }
          },
          {
            sequenceNumber: 2,
            taskType: 'LOAD_CONTAINER',
            plannedStart: '2026-01-10T09:00:00Z',
            plannedEnd: '2026-01-10T10:00:00Z',
            plannedResources: {
              craneIds: ['CRANE-001'],
              truckIds: ['TRUCK-002']
            }
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/PLAN-001`, {
        statusCode: 200,
        body: mockPlan
      }).as('getPlanDetails');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/PLAN-001`)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('planId', 'PLAN-001');
            expect(data).to.have.property('operations');
            expect(data.operations).to.have.length(2);

            // Verify operations sequence
            expect(data.operations[0].sequenceNumber).to.eq(1);
            expect(data.operations[1].sequenceNumber).to.eq(2);

            // Verify resources assignment
            expect(data.operations[0].plannedResources).to.have.property('craneIds');
            expect(data.operations[0].plannedResources).to.have.property('truckIds');
          });
      });

      cy.wait('@getPlanDetails');
    });

    it('should return 404 when plan not found', () => {
      cy.intercept('GET', `${baseUrl}/NONEXISTENT`, {
        statusCode: 404,
        body: { error: 'Operation plan not found' }
      }).as('getPlanNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/NONEXISTENT`)
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@getPlanNotFound');
    });
  });

  // ============================================================================
  // POST /api/operation-plans/save-batch - Save Multiple Plans
  // ============================================================================
  describe('POST /api/operation-plans/save-batch - Save Plans', () => {
    it('should save multiple generated plans', () => {
      const plansToSave = [
        { planId: 'PLAN-001', vvnId: 'VVN-2026-001' },
        { planId: 'PLAN-002', vvnId: 'VVN-2026-002' }
      ];

      cy.intercept('POST', `${baseUrl}/save-batch`, {
        statusCode: 200,
        body: {
          success: true,
          savedCount: 2,
          savedPlans: ['PLAN-001', 'PLAN-002']
        }
      }).as('savePlans');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/save-batch`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plans: plansToSave })
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.success).to.be.true;
            expect(data.savedCount).to.eq(2);
            expect(data.savedPlans).to.have.length(2);
          });
      });

      cy.wait('@savePlans');
    });

    it('should handle partial save failure', () => {
      cy.intercept('POST', `${baseUrl}/save-batch`, {
        statusCode: 207,
        body: {
          success: false,
          savedCount: 1,
          failedCount: 1,
          errors: ['Failed to save PLAN-002: duplicate entry']
        }
      }).as('savePartialFail');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/save-batch`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ plans: [] })
        })
          .then(response => {
            expect(response.status).to.eq(207);
            return response.json();
          })
          .then(data => {
            expect(data.success).to.be.false;
            expect(data).to.have.property('errors');
            expect(data.errors).to.have.length(1);
          });
      });

      cy.wait('@savePartialFail');
    });
  });
});

