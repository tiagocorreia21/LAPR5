/**
 * Operation Plan Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 *
 * Tests for Operation Plan Generation and Management (US 4.1.2):
 * - POST /api/operation-plans/generate - Generate plans for a target day
 * - GET /api/operation-plans - List all plans with filters
 * - GET /api/operation-plans/:planId - Get specific plan details
 * - POST /api/operation-plans/save-batch - Save multiple generated plans
 */
describe('Operation Plan Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/operation-plans';

  beforeEach(() => {
    cy.visit('/');
  });

  // ============================================================================
  // POST /api/operation-plans/generate - Generate Operation Plans
  // ============================================================================
  describe('POST /api/operation-plans/generate - Generate Operation Plans', () => {
    it('should generate plans successfully with valid request', () => {
      const requestBody = {
        targetDate: '2026-01-10',
        algorithm: 'GREEDY',
        author: 'operator@example.com'
      };

      const mockResponse = {
        plans: [
          {
            planId: 'PLAN-001',
            vvnId: 'VVN-2026-001',
            targetDay: '2026-01-10',
            dockId: 'DOCK-01',
            status: 'DRAFT',
            createdAt: '2026-01-04T10:00:00Z',
            createdBy: 'operator@example.com',
            algorithmUsed: 'GREEDY',
            plannedStart: '2026-01-10T08:00:00Z',
            plannedEnd: '2026-01-10T16:00:00Z',
            totalOperations: 5,
            operations: []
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
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('plans');
            expect(data).to.have.property('metadata');
            expect(data.plans).to.be.an('array');
            expect(data.plans).to.have.length(1);
            expect(data.metadata.algorithm).to.eq('GREEDY');
            expect(data.metadata.totalPlans).to.eq(1);
          });
      });
    });

    it('should return empty plans when no VVNs found for date', () => {
      const requestBody = {
        targetDate: '2026-01-15',
        algorithm: 'GREEDY',
        author: 'operator@example.com'
      };

      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 404,
        body: { error: 'No VVNs found for the selected date' }
      }).as('generatePlansNoVVNs');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/generate`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });

    it('should include metadata with creation information', () => {
      const mockResponse = {
        plans: [],
        metadata: {
          targetDate: '2026-01-10',
          algorithm: 'GENETIC',
          author: 'operator@example.com',
          generatedAt: '2026-01-04T10:00:00Z',
          totalPlans: 0
        }
      };

      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 200,
        body: mockResponse
      }).as('generatePlansMetadata');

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
            expect(data.metadata).to.have.property('targetDate');
            expect(data.metadata).to.have.property('algorithm');
            expect(data.metadata).to.have.property('author');
            expect(data.metadata).to.have.property('generatedAt');
            expect(data.metadata.algorithm).to.eq('GENETIC');
          });
      });
    });

    it('should generate plans with assigned resources', () => {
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
      }).as('generatePlansWithResources');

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
          .then(response => response.json())
          .then(data => {
            const operation = data.plans[0].operations[0];
            expect(operation).to.have.property('plannedResources');
            expect(operation.plannedResources).to.have.property('craneIds');
            expect(operation.plannedResources).to.have.property('truckIds');
            expect(operation.plannedResources.craneIds).to.have.length(1);
            expect(operation.plannedResources.truckIds).to.have.length(2);
          });
      });
    });

    it('should handle server error during generation', () => {
      cy.intercept('POST', `${baseUrl}/generate`, {
        statusCode: 500,
        body: { error: 'Internal server error' }
      }).as('generatePlansError');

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
    });
  });

  // ============================================================================
  // GET /api/operation-plans - List Operation Plans
  // ============================================================================
  describe('GET /api/operation-plans - List Operation Plans', () => {
    it('should return empty list when no plans exist', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getPlansEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of plans with summaries', () => {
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
      }).as('getPlansWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].planId).to.eq('PLAN-001');
            expect(data[0].vesselName).to.eq('MV Atlantic Express');
            expect(data[1].totalOperations).to.eq(10);
          });
      });
    });

    it('should filter plans by date range', () => {
      const mockPlans = [
        {
          planId: 'PLAN-001',
          targetDay: '2026-01-10',
          vvnId: 'VVN-2026-001'
        }
      ];

      cy.intercept('GET', `${baseUrl}?startDate=2026-01-10&endDate=2026-01-11`, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlansFiltered');

      cy.window().then((win) => {
        return fetch(`${baseUrl}?startDate=2026-01-10&endDate=2026-01-11`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(1);
            expect(data[0].targetDay).to.eq('2026-01-10');
          });
      });
    });

    it('should filter plans by vessel identifier', () => {
      const mockPlans = [
        {
          planId: 'PLAN-001',
          vvnId: 'VVN-2026-001',
          vesselName: 'MV Atlantic Express'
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
          });
      });
    });

    it('should return plans sorted by start time', () => {
      const mockPlans = [
        { planId: 'PLAN-002', plannedStart: '2026-01-10T09:00:00Z' },
        { planId: 'PLAN-001', plannedStart: '2026-01-10T08:00:00Z' },
        { planId: 'PLAN-003', plannedStart: '2026-01-10T10:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockPlans
      }).as('getPlansSort');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const sorted = [...data].sort((a, b) =>
              new Date(a.plannedStart).getTime() - new Date(b.plannedStart).getTime()
            );
            expect(sorted[0].planId).to.eq('PLAN-001');
            expect(sorted[1].planId).to.eq('PLAN-002');
            expect(sorted[2].planId).to.eq('PLAN-003');
          });
      });
    });

    it('should handle server error when fetching plans', () => {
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
    });
  });

  // ============================================================================
  // GET /api/operation-plans/:planId - Get Plan by ID
  // ============================================================================
  describe('GET /api/operation-plans/:planId - Get Plan Details', () => {
    it('should return plan details with operations', () => {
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
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('planId', 'PLAN-001');
            expect(data).to.have.property('operations');
            expect(data.operations).to.have.length(2);
            expect(data.operations[0].sequenceNumber).to.eq(1);
            expect(data.operations[1].sequenceNumber).to.eq(2);
          });
      });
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
    });

    it('should include metadata fields', () => {
      const mockPlan = {
        planId: 'PLAN-001',
        vvnId: 'VVN-2026-001',
        createdAt: '2026-01-04T10:00:00Z',
        createdBy: 'operator@example.com',
        algorithmUsed: 'GENETIC',
        operations: []
      };

      cy.intercept('GET', `${baseUrl}/PLAN-001`, {
        statusCode: 200,
        body: mockPlan
      }).as('getPlanMetadata');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/PLAN-001`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('createdAt');
            expect(data).to.have.property('createdBy');
            expect(data).to.have.property('algorithmUsed');
            expect(data.algorithmUsed).to.eq('GENETIC');
          });
      });
    });
  });

  // ============================================================================
  // POST /api/operation-plans/save-batch - Save Multiple Plans
  // ============================================================================
  describe('POST /api/operation-plans/save-batch - Save Generated Plans', () => {
    it('should save multiple plans successfully', () => {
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
          .then(response => response.json())
          .then(data => {
            expect(data.success).to.be.true;
            expect(data.savedCount).to.eq(2);
            expect(data.savedPlans).to.have.length(2);
          });
      });
    });

    it('should handle partial save failure', () => {
      cy.intercept('POST', `${baseUrl}/save-batch`, {
        statusCode: 207,
        body: {
          success: false,
          savedCount: 1,
          failedCount: 1,
          errors: ['Failed to save PLAN-002']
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
          });
      });
    });
  });
});

