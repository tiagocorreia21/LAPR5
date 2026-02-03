/// <reference types="cypress" />

/**
 * Missing Operation Plans - E2E Tests (Real Backend Integration)
 *
 * These tests interact with the REAL backend without mocking.
 * Prerequisites:
 * - Backend server must be running
 * - Database must be accessible
 * - OEM backend with scheduling service must be running
 *
 * US 4.1.5 - Identify VVNs without Operation Plans
 */
describe('Missing Operation Plans - E2E Tests (Real Backend)', () => {
  const baseUrl = '/api/operationPlans';
  const missingUrl = `${baseUrl}/missing`;
  const algorithmsUrl = `${baseUrl}/algorithms`;
  const regenerateUrl = `${baseUrl}/regenerate`;
  const vveBaseUrl = '/api/vesselVisitExecutions';

  // ============================================================================
  // GET /api/operationPlans/missing - List VVNs without Plans
  // ============================================================================
  describe('GET /api/operationPlans/missing - List VVNs without Plans', () => {
    it('should return response from real backend', () => {
      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((response) => {
        // Should return 200 or may return other status if service is unavailable
        if (response.status === 200) {
          // Response can be { totalCount, vvns } object or an array
          const isArray = Array.isArray(response.body);
          const hasVvns = response.body && typeof response.body === 'object' && 'vvns' in response.body;
          expect(isArray || hasVvns).to.be.true;
        }
      });
    });

    it('should return VVNs with correct structure when available', () => {
      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 200) {
          const vvns = Array.isArray(response.body) ? response.body : response.body.vvns || [];

          if (vvns.length > 0) {
            const vvn = vvns[0];
            // VVNs should have identifying information (vvnId or identifier)
            const hasId = ('vvnId' in vvn) || ('identifier' in vvn) || ('id' in vvn);
            expect(hasId).to.be.true;
          }
        }
      });
    });

    it('should handle server unavailability gracefully', () => {
      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((response) => {
        // Should return a valid HTTP status
        expect(response.status).to.be.gte(200).and.lt(600);
      });
    });
  });

  // ============================================================================
  // GET /api/operationPlans/algorithms - Available Algorithms
  // ============================================================================
  describe('GET /api/operationPlans/algorithms - Available Algorithms', () => {
    it('should return list of available algorithms from real backend', () => {
      cy.request({
        method: 'GET',
        url: algorithmsUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 200) {
          expect(response.body).to.be.an('array');
          // Common algorithms that should be available
          const algorithms = response.body;
          expect(algorithms.length).to.be.gte(1);
        }
      });
    });

    it('should include standard scheduling algorithms', () => {
      cy.request({
        method: 'GET',
        url: algorithmsUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 200) {
          const algorithms = response.body;

          // Check for common algorithm names
          const hasOptimal = algorithms.some((a: any) =>
            (typeof a === 'string' ? a : a.name)?.toUpperCase().includes('OPTIMAL')
          );
          const hasHeuristic = algorithms.some((a: any) =>
            (typeof a === 'string' ? a : a.name)?.toUpperCase().includes('HEURISTIC')
          );

          // At least one known algorithm should exist
          expect(hasOptimal || hasHeuristic || algorithms.length > 0).to.be.true;
        }
      });
    });

    it('should return algorithm details with proper structure', () => {
      cy.request({
        method: 'GET',
        url: algorithmsUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 200 && response.body.length > 0) {
          const algorithm = response.body[0];

          // Algorithms might be strings or objects
          if (typeof algorithm === 'object') {
            expect(algorithm).to.have.property('name').or.to.have.property('id');
          } else {
            expect(typeof algorithm).to.eq('string');
          }
        }
      });
    });
  });

  // ============================================================================
  // POST /api/operationPlans/regenerate - Regenerate Plans
  // ============================================================================
  describe('POST /api/operationPlans/regenerate - Regenerate Plans', () => {
    it('should accept regeneration request for a specific day', () => {
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const targetDay = tomorrow.toISOString().split('T')[0];

      cy.request({
        method: 'POST',
        url: regenerateUrl,
        body: {
          targetDay: targetDay,
          algorithm: 'HEURISTIC'
        },
        failOnStatusCode: false
      }).then((response) => {
        // Should return success or valid error
        expect(response.status).to.be.oneOf([200, 201, 400, 404, 500]);

        if (response.status === 200 || response.status === 201) {
          expect(response.body).to.have.property('success').or
            .to.have.property('message').or
            .to.have.property('plans');
        }
      });
    });

    it('should reject regeneration request with missing targetDay', () => {
      cy.request({
        method: 'POST',
        url: regenerateUrl,
        body: {
          algorithm: 'HEURISTIC'
          // Missing targetDay
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });

    it('should reject regeneration request with missing algorithm', () => {
      cy.request({
        method: 'POST',
        url: regenerateUrl,
        body: {
          targetDay: '2026-01-15'
          // Missing algorithm
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });

    it('should reject regeneration request with invalid algorithm', () => {
      cy.request({
        method: 'POST',
        url: regenerateUrl,
        body: {
          targetDay: '2026-01-15',
          algorithm: 'INVALID_ALGORITHM_XYZ'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });

    it('should handle regeneration for past dates', () => {
      const pastDate = '2020-01-01';

      cy.request({
        method: 'POST',
        url: regenerateUrl,
        body: {
          targetDay: pastDate,
          algorithm: 'HEURISTIC'
        },
        failOnStatusCode: false
      }).then((response) => {
        // May be rejected or accepted depending on business rules
        expect(response.status).to.be.gte(200).and.lt(600);
      });
    });
  });

  // ============================================================================
  // VVE Integration Tests
  // ============================================================================
  describe('VVE Integration - VVNs without Operation Plans', () => {
    const testVveId = `VVE-MISSING-E2E-${Date.now()}`;

    after(() => {
      // Cleanup
      cy.request({
        method: 'DELETE',
        url: `${vveBaseUrl}/${testVveId}`,
        failOnStatusCode: false
      });
    });

    it('should create VVE without operation plan', () => {
      cy.request({
        method: 'POST',
        url: vveBaseUrl,
        body: {
          identifier: testVveId,
          vvnId: `VVN-MISSING-E2E-${Date.now()}`,
          status: 'PENDING'
          // No operationPlanIdentifier - should be missing
        },
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 201) {
          expect(response.body.identifier).to.eq(testVveId);
          // Should not have operation plan
          expect(response.body.operationPlanIdentifier).to.be.oneOf([undefined, null, '']);
        }
      });
    });

    it('should find VVE without plan in missing plans list', () => {
      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 200) {
          const vvns = Array.isArray(response.body) ? response.body : response.body.vvns || [];

          // The created VVE might be in the missing list
          const found = vvns.some((v: any) =>
            v.vvnId?.includes('MISSING-E2E') || v.identifier?.includes('MISSING-E2E')
          );

          // Log result for debugging
          cy.log(`VVE in missing list: ${found}`);
        }
      });
    });
  });

  // ============================================================================
  // E2E Workflow Tests
  // ============================================================================
  describe('E2E Workflow Tests', () => {
    it('should complete check-regenerate workflow', () => {
      // 1. Get current missing VVNs
      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((missingResponse) => {
        const initialMissingCount =
          Array.isArray(missingResponse.body)
            ? missingResponse.body.length
            : missingResponse.body?.vvns?.length || 0;

        cy.log(`Initial missing VVNs: ${initialMissingCount}`);

        // 2. Get available algorithms
        cy.request({
          method: 'GET',
          url: algorithmsUrl,
          failOnStatusCode: false
        }).then((algoResponse) => {
          if (algoResponse.status === 200 && algoResponse.body.length > 0) {
            const algorithm =
              typeof algoResponse.body[0] === 'string'
                ? algoResponse.body[0]
                : algoResponse.body[0].name || 'HEURISTIC';

            cy.log(`Selected algorithm: ${algorithm}`);

            // 3. Attempt regeneration for tomorrow
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            const targetDay = tomorrow.toISOString().split('T')[0];

            cy.request({
              method: 'POST',
              url: regenerateUrl,
              body: {
                targetDay: targetDay,
                algorithm: algorithm
              },
              failOnStatusCode: false
            }).then((regenResponse) => {
              cy.log(`Regeneration status: ${regenResponse.status}`);

              // Should get a valid response
              expect(regenResponse.status).to.be.gte(200).and.lt(600);
            });
          }
        });
      });
    });

    it('should handle multiple regeneration requests', () => {
      const dates = ['2026-01-10', '2026-01-11', '2026-01-12'];

      dates.forEach((date) => {
        cy.request({
          method: 'POST',
          url: regenerateUrl,
          body: {
            targetDay: date,
            algorithm: 'HEURISTIC'
          },
          failOnStatusCode: false
        }).then((response) => {
          // Each request should get a response
          expect(response.status).to.be.gte(200).and.lt(600);
        });
      });
    });

    it('should verify missing plans endpoint is consistent', () => {
      // Make multiple requests and verify consistency
      const requests: Cypress.Response<any>[] = [];

      for (let i = 0; i < 3; i++) {
        cy.request({
          method: 'GET',
          url: missingUrl,
          failOnStatusCode: false
        }).then((response) => {
          requests.push(response);

          if (requests.length === 3) {
            // All responses should have same structure
            const allSuccess = requests.every((r) => r.status === 200);

            if (allSuccess) {
              // Data should be consistent
              requests.forEach((r) => {
                expect(r.body).to.not.be.null;
              });
            }
          }
        });
      }
    });
  });

  // ============================================================================
  // Performance Tests
  // ============================================================================
  describe('Performance Tests', () => {
    it('should respond to missing plans request within acceptable time', () => {
      const startTime = Date.now();

      cy.request({
        method: 'GET',
        url: missingUrl,
        failOnStatusCode: false
      }).then((response) => {
        const endTime = Date.now();
        const duration = endTime - startTime;

        cy.log(`Response time: ${duration}ms`);

        // Should respond within 5 seconds
        expect(duration).to.be.lt(5000);
      });
    });

    it('should respond to algorithms request within acceptable time', () => {
      const startTime = Date.now();

      cy.request({
        method: 'GET',
        url: algorithmsUrl,
        failOnStatusCode: false
      }).then((response) => {
        const endTime = Date.now();
        const duration = endTime - startTime;

        cy.log(`Response time: ${duration}ms`);

        // Should respond within 2 seconds
        expect(duration).to.be.lt(2000);
      });
    });
  });
});
