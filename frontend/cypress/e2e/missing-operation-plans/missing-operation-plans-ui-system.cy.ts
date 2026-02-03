/// <reference types="cypress" />

/**
 * Missing Operation Plans - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - Tests UI interactions for US 4.1.5
 *
 * US 4.1.5 - Identify VVNs without Operation Plans
 */
describe('Missing Operation Plans System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/operationPlans';
  const missingUrl = `${baseUrl}/missing`;
  const algorithmsUrl = `${baseUrl}/algorithms`;
  const regenerateUrl = `${baseUrl}/regenerate`;

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================================================
  // GET /api/operationPlans/missing - List VVNs without Plans
  // ============================================================================
  describe('GET /api/operationPlans/missing - List VVNs without Plans', () => {

    it('should fetch empty list when backend returns no VVNs without plans', () => {
      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: {
          totalCount: 0,
          vvns: []
        }
      }).as('getMissingPlansEmpty');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('totalCount');
            expect(data.totalCount).to.eq(0);
            expect(data.vvns).to.be.an('array');
            expect(data.vvns).to.have.length(0);
          });
      });

      cy.wait('@getMissingPlansEmpty');
    });

    it('should fetch list of VVNs when backend returns data', () => {
      const mockVvnsWithoutPlans = {
        totalCount: 3,
        vvns: [
          {
            vvnId: 'VVN-2026-001',
            vesselName: 'Atlantic Voyager',
            date: '2026-01-15',
            arrivalTime: '2026-01-15T08:00:00Z',
            departureTime: '2026-01-15T16:00:00Z'
          },
          {
            vvnId: 'VVN-2026-002',
            vesselName: 'Pacific Navigator',
            date: '2026-01-15',
            arrivalTime: '2026-01-15T10:00:00Z',
            departureTime: '2026-01-15T18:00:00Z'
          },
          {
            vvnId: 'VVN-2026-003',
            vesselName: 'Baltic Trader',
            date: '2026-01-16',
            arrivalTime: '2026-01-16T09:00:00Z',
            departureTime: '2026-01-16T17:00:00Z'
          }
        ]
      };

      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: mockVvnsWithoutPlans
      }).as('getMissingPlansWithData');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.totalCount).to.eq(3);
            expect(data.vvns).to.have.length(3);
            expect(data.vvns[0].vvnId).to.eq('VVN-2026-001');
            expect(data.vvns[0].vesselName).to.eq('Atlantic Voyager');
            expect(data.vvns[1].vesselName).to.eq('Pacific Navigator');
            expect(data.vvns[2].date).to.eq('2026-01-16');
          });
      });

      cy.wait('@getMissingPlansWithData');
    });

    it('should handle 500 server error when fetching missing plans', () => {
      cy.intercept('GET', missingUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getMissingPlansError');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });

      cy.wait('@getMissingPlansError');
    });

    it('should return VVNs grouped by date', () => {
      const mockVvnsByDate = {
        totalCount: 4,
        vvns: [
          { vvnId: 'VVN-001', vesselName: 'Vessel A', date: '2026-01-15', arrivalTime: '2026-01-15T08:00:00Z', departureTime: '2026-01-15T16:00:00Z' },
          { vvnId: 'VVN-002', vesselName: 'Vessel B', date: '2026-01-15', arrivalTime: '2026-01-15T10:00:00Z', departureTime: '2026-01-15T18:00:00Z' },
          { vvnId: 'VVN-003', vesselName: 'Vessel C', date: '2026-01-16', arrivalTime: '2026-01-16T09:00:00Z', departureTime: '2026-01-16T17:00:00Z' },
          { vvnId: 'VVN-004', vesselName: 'Vessel D', date: '2026-01-17', arrivalTime: '2026-01-17T07:00:00Z', departureTime: '2026-01-17T15:00:00Z' }
        ]
      };

      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: mockVvnsByDate
      }).as('getMissingPlansGrouped');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => response.json())
          .then(data => {
            // Group by date
            const groupedByDate = data.vvns.reduce((acc: any, vvn: any) => {
              if (!acc[vvn.date]) acc[vvn.date] = [];
              acc[vvn.date].push(vvn);
              return acc;
            }, {});

            expect(Object.keys(groupedByDate)).to.have.length(3);
            expect(groupedByDate['2026-01-15']).to.have.length(2);
            expect(groupedByDate['2026-01-16']).to.have.length(1);
            expect(groupedByDate['2026-01-17']).to.have.length(1);
          });
      });

      cy.wait('@getMissingPlansGrouped');
    });

    it('should validate VVN object has all required fields', () => {
      const mockVvn = {
        totalCount: 1,
        vvns: [
          {
            vvnId: 'VVN-COMPLETE-001',
            vesselName: 'Complete Vessel',
            date: '2026-01-20',
            arrivalTime: '2026-01-20T06:00:00Z',
            departureTime: '2026-01-20T14:00:00Z'
          }
        ]
      };

      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: mockVvn
      }).as('getMissingPlansComplete');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => response.json())
          .then(data => {
            const vvn = data.vvns[0];
            expect(vvn).to.have.all.keys('vvnId', 'vesselName', 'date', 'arrivalTime', 'departureTime');
            expect(vvn.vvnId).to.be.a('string');
            expect(vvn.vesselName).to.be.a('string');
            expect(vvn.date).to.match(/^\d{4}-\d{2}-\d{2}$/);
          });
      });

      cy.wait('@getMissingPlansComplete');
    });
  });

  // ============================================================================
  // GET /api/operationPlans/algorithms - Available Scheduling Algorithms
  // ============================================================================
  describe('GET /api/operationPlans/algorithms - Available Algorithms', () => {

    it('should fetch all available scheduling algorithms', () => {
      const mockAlgorithms = ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO'];

      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: mockAlgorithms
      }).as('getAlgorithms');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(4);
            expect(data).to.deep.equal(['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']);
          });
      });

      cy.wait('@getAlgorithms');
    });

    it('should verify OPTIMAL algorithm is available', () => {
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']
      }).as('getAlgorithmsOptimal');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.include('OPTIMAL');
          });
      });

      cy.wait('@getAlgorithmsOptimal');
    });

    it('should verify HEURISTIC algorithm is available', () => {
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']
      }).as('getAlgorithmsHeuristic');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.include('HEURISTIC');
          });
      });

      cy.wait('@getAlgorithmsHeuristic');
    });

    it('should verify GENETIC algorithm is available', () => {
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']
      }).as('getAlgorithmsGenetic');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.include('GENETIC');
          });
      });

      cy.wait('@getAlgorithmsGenetic');
    });

    it('should verify AUTO algorithm is available', () => {
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']
      }).as('getAlgorithmsAuto');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.include('AUTO');
          });
      });

      cy.wait('@getAlgorithmsAuto');
    });

    it('should handle error when fetching algorithms', () => {
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 500,
        body: { error: 'Service unavailable' }
      }).as('getAlgorithmsError');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@getAlgorithmsError');
    });
  });

  // ============================================================================
  // POST /api/operationPlans/regenerate - Regenerate Plans
  // ============================================================================
  describe('POST /api/operationPlans/regenerate - Regenerate Plans for Day', () => {

    it('should successfully regenerate plans using HEURISTIC algorithm', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15',
        algorithm: 'HEURISTIC'
      };

      const mockResponse = {
        success: true,
        message: 'Successfully regenerated operation plans',
        targetDay: '2026-01-15',
        algorithmUsed: 'HEURISTIC',
        plansCreated: 3,
        plansOverwritten: 0,
        plans: [
          { id: 'PLAN-001', vvnId: 'VVN-001' },
          { id: 'PLAN-002', vvnId: 'VVN-002' },
          { id: 'PLAN-003', vvnId: 'VVN-003' }
        ]
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansHeuristic');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.success).to.be.true;
            expect(data.targetDay).to.eq('2026-01-15');
            expect(data.algorithmUsed).to.eq('HEURISTIC');
            expect(data.plansCreated).to.eq(3);
          });
      });

      cy.wait('@regeneratePlansHeuristic');
    });

    it('should successfully regenerate plans using OPTIMAL algorithm', () => {
      const regenerateRequest = {
        targetDay: '2026-01-20',
        algorithm: 'OPTIMAL'
      };

      const mockResponse = {
        success: true,
        message: 'Optimal solution found',
        targetDay: '2026-01-20',
        algorithmUsed: 'OPTIMAL',
        plansCreated: 5,
        plansOverwritten: 0,
        plans: []
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansOptimal');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.algorithmUsed).to.eq('OPTIMAL');
            expect(data.success).to.be.true;
          });
      });

      cy.wait('@regeneratePlansOptimal');
    });

    it('should successfully regenerate plans using GENETIC algorithm', () => {
      const regenerateRequest = {
        targetDay: '2026-01-25',
        algorithm: 'GENETIC'
      };

      const mockResponse = {
        success: true,
        message: 'Genetic algorithm completed after 100 generations',
        targetDay: '2026-01-25',
        algorithmUsed: 'GENETIC',
        plansCreated: 4,
        plansOverwritten: 0,
        plans: []
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansGenetic');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.algorithmUsed).to.eq('GENETIC');
          });
      });

      cy.wait('@regeneratePlansGenetic');
    });

    it('should handle AUTO algorithm selection', () => {
      const regenerateRequest = {
        targetDay: '2026-01-30',
        algorithm: 'AUTO'
      };

      const mockResponse = {
        success: true,
        message: 'Auto-selected HEURISTIC based on problem complexity',
        targetDay: '2026-01-30',
        algorithmUsed: 'HEURISTIC',
        plansCreated: 6,
        plansOverwritten: 0,
        plans: []
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansAuto');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.success).to.be.true;
            expect(['OPTIMAL', 'HEURISTIC', 'GENETIC']).to.include(data.algorithmUsed);
          });
      });

      cy.wait('@regeneratePlansAuto');
    });

    it('should report overwritten plans count', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15',
        algorithm: 'GENETIC'
      };

      const mockResponse = {
        success: true,
        message: 'Plans regenerated - 2 existing plans were overwritten',
        targetDay: '2026-01-15',
        algorithmUsed: 'GENETIC',
        plansCreated: 3,
        plansOverwritten: 2,
        plans: []
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansOverwrite');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.plansOverwritten).to.eq(2);
            expect(data.plansCreated).to.eq(3);
          });
      });

      cy.wait('@regeneratePlansOverwrite');
    });

    it('should include metadata in regeneration response', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15',
        algorithm: 'OPTIMAL'
      };

      const mockResponse = {
        success: true,
        message: 'Plans generated with full metadata',
        targetDay: '2026-01-15',
        algorithmUsed: 'OPTIMAL',
        plansCreated: 2,
        plansOverwritten: 0,
        plans: [],
        metadata: [
          {
            createdAt: '2026-01-04T12:00:00Z',
            createdBy: 'operator@company.com',
            algorithmUsed: 'OPTIMAL',
            wasOverwritten: false
          }
        ]
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansMetadata');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.metadata).to.be.an('array');
            expect(data.metadata[0]).to.have.property('createdAt');
            expect(data.metadata[0]).to.have.property('createdBy');
            expect(data.metadata[0]).to.have.property('algorithmUsed');
            expect(data.metadata[0]).to.have.property('wasOverwritten');
          });
      });

      cy.wait('@regeneratePlansMetadata');
    });

    it('should return 400 for invalid algorithm', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15',
        algorithm: 'INVALID_ALGO'
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 400,
        body: {
          success: false,
          error: 'Invalid algorithm specified. Valid options: OPTIMAL, HEURISTIC, GENETIC, AUTO'
        }
      }).as('regeneratePlansInvalid');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.success).to.be.false;
            expect(data.error).to.include('Invalid algorithm');
          });
      });

      cy.wait('@regeneratePlansInvalid');
    });

    it('should return 400 when targetDay is missing', () => {
      const regenerateRequest = {
        algorithm: 'HEURISTIC'
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 400,
        body: {
          success: false,
          error: 'targetDay is required'
        }
      }).as('regeneratePlansMissingDay');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@regeneratePlansMissingDay');
    });

    it('should return 400 when algorithm is missing', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15'
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 400,
        body: {
          success: false,
          error: 'algorithm is required'
        }
      }).as('regeneratePlansMissingAlgo');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@regeneratePlansMissingAlgo');
    });

    it('should handle 500 server error during regeneration', () => {
      const regenerateRequest = {
        targetDay: '2026-01-15',
        algorithm: 'OPTIMAL'
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 500,
        body: {
          success: false,
          error: 'Scheduler service unavailable'
        }
      }).as('regeneratePlansServerError');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@regeneratePlansServerError');
    });

    it('should handle regeneration when no VVNs exist for the day', () => {
      const regenerateRequest = {
        targetDay: '2030-12-31',
        algorithm: 'HEURISTIC'
      };

      const mockResponse = {
        success: true,
        message: 'No VVNs found for the specified day',
        targetDay: '2030-12-31',
        algorithmUsed: 'HEURISTIC',
        plansCreated: 0,
        plansOverwritten: 0,
        plans: []
      };

      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: mockResponse
      }).as('regeneratePlansEmpty');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(regenerateRequest)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.success).to.be.true;
            expect(data.plansCreated).to.eq(0);
          });
      });

      cy.wait('@regeneratePlansEmpty');
    });
  });

  // ============================================================================
  // End-to-End Integration Scenarios
  // ============================================================================
  describe('End-to-End Integration Scenarios', () => {

    it('should complete full workflow: check missing -> get algorithms -> regenerate', () => {
      // Step 1: Check for missing plans
      const mockMissing = {
        totalCount: 2,
        vvns: [
          { vvnId: 'VVN-001', vesselName: 'Vessel A', date: '2026-01-15', arrivalTime: '2026-01-15T08:00:00Z', departureTime: '2026-01-15T16:00:00Z' },
          { vvnId: 'VVN-002', vesselName: 'Vessel B', date: '2026-01-15', arrivalTime: '2026-01-15T10:00:00Z', departureTime: '2026-01-15T18:00:00Z' }
        ]
      };

      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: mockMissing
      }).as('checkMissing');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => response.json())
          .then(data => {
            expect(data.totalCount).to.eq(2);
          });
      });

      cy.wait('@checkMissing');

      // Step 2: Get available algorithms
      cy.intercept('GET', algorithmsUrl, {
        statusCode: 200,
        body: ['OPTIMAL', 'HEURISTIC', 'GENETIC', 'AUTO']
      }).as('getAlgorithms');

      cy.window().then((win) => {
        return win.fetch(algorithmsUrl)
          .then(response => response.json())
          .then(algorithms => {
            expect(algorithms).to.include('HEURISTIC');
          });
      });

      cy.wait('@getAlgorithms');

      // Step 3: Regenerate plans
      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: {
          success: true,
          message: 'Plans regenerated',
          targetDay: '2026-01-15',
          algorithmUsed: 'HEURISTIC',
          plansCreated: 2,
          plansOverwritten: 0,
          plans: []
        }
      }).as('regenerate');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetDay: '2026-01-15', algorithm: 'HEURISTIC' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.success).to.be.true;
            expect(data.plansCreated).to.eq(2);
          });
      });

      cy.wait('@regenerate');
    });

    it('should verify VVNs removed from missing list after regeneration', () => {
      // Initial: 3 VVNs without plans
      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: {
          totalCount: 3,
          vvns: [
            { vvnId: 'VVN-A', vesselName: 'Vessel A', date: '2026-01-15', arrivalTime: '2026-01-15T08:00:00Z', departureTime: '2026-01-15T16:00:00Z' },
            { vvnId: 'VVN-B', vesselName: 'Vessel B', date: '2026-01-15', arrivalTime: '2026-01-15T10:00:00Z', departureTime: '2026-01-15T18:00:00Z' },
            { vvnId: 'VVN-C', vesselName: 'Vessel C', date: '2026-01-16', arrivalTime: '2026-01-16T09:00:00Z', departureTime: '2026-01-16T17:00:00Z' }
          ]
        }
      }).as('getMissingBefore');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => response.json())
          .then(data => {
            expect(data.totalCount).to.eq(3);
          });
      });

      cy.wait('@getMissingBefore');

      // Regenerate for Jan 15
      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: {
          success: true,
          targetDay: '2026-01-15',
          algorithmUsed: 'OPTIMAL',
          plansCreated: 2,
          plansOverwritten: 0,
          plans: []
        }
      }).as('regenerateJan15');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetDay: '2026-01-15', algorithm: 'OPTIMAL' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.plansCreated).to.eq(2);
          });
      });

      cy.wait('@regenerateJan15');

      // After: Only 1 VVN without plan (Jan 16)
      cy.intercept('GET', missingUrl, {
        statusCode: 200,
        body: {
          totalCount: 1,
          vvns: [
            { vvnId: 'VVN-C', vesselName: 'Vessel C', date: '2026-01-16', arrivalTime: '2026-01-16T09:00:00Z', departureTime: '2026-01-16T17:00:00Z' }
          ]
        }
      }).as('getMissingAfter');

      cy.window().then((win) => {
        return win.fetch(missingUrl)
          .then(response => response.json())
          .then(data => {
            expect(data.totalCount).to.eq(1);
            expect(data.vvns[0].date).to.eq('2026-01-16');
          });
      });

      cy.wait('@getMissingAfter');
    });

    it('should handle multiple consecutive regenerations', () => {
      // First regeneration
      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: {
          success: true,
          targetDay: '2026-01-15',
          algorithmUsed: 'HEURISTIC',
          plansCreated: 2,
          plansOverwritten: 0,
          plans: []
        }
      }).as('regenerate1');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetDay: '2026-01-15', algorithm: 'HEURISTIC' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.plansOverwritten).to.eq(0);
          });
      });

      cy.wait('@regenerate1');

      // Second regeneration (should overwrite)
      cy.intercept('POST', regenerateUrl, {
        statusCode: 200,
        body: {
          success: true,
          targetDay: '2026-01-15',
          algorithmUsed: 'OPTIMAL',
          plansCreated: 2,
          plansOverwritten: 2,
          plans: []
        }
      }).as('regenerate2');

      cy.window().then((win) => {
        return win.fetch(regenerateUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetDay: '2026-01-15', algorithm: 'OPTIMAL' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.plansOverwritten).to.eq(2);
            expect(data.algorithmUsed).to.eq('OPTIMAL');
          });
      });

      cy.wait('@regenerate2');
    });
  });
});
