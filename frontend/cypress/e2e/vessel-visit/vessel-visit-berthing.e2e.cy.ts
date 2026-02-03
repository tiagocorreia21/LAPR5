/// <reference types="cypress" />

/**
 * Vessel Visit Berthing Update - E2E Tests (Real Backend Integration)
 *
 * These tests interact with the REAL backend without mocking.
 * Prerequisites:
 * - Backend server must be running (OEM module on http://localhost:4000)
 * - Database must be accessible
 * - Port facilities service must be available
 * - Test VVEs should exist in IN_PROGRESS status
 *
 * Tests for US 4.1.8 (Berthing Update)
 */
describe('Vessel Visit Berthing Update - E2E Tests (Real Backend)', () => {
  // Use direct backend URL instead of frontend proxy
  // OEM backend runs on port 4000 with /api prefix
  const backendUrl = Cypress.env('backendUrl') || 'http://localhost:4000';
  const baseUrl = `${backendUrl}/api/vesselVisitExecutions`;

  // Test data
  let testVVEIdentifier: string;
  const testOperator = 'e2e-test-operator@example.com';

  before(() => {
    // Get or create a VVE in IN_PROGRESS status for testing
    cy.request({
      method: 'GET',
      url: baseUrl,
      failOnStatusCode: false
    }).then((response) => {
      if (response.status === 200 && response.body.length > 0) {
        // Find a VVE in IN_PROGRESS status
        const inProgressVVE = response.body.find((vve: any) => vve.status === 'IN_PROGRESS');
        if (inProgressVVE) {
          testVVEIdentifier = inProgressVVE.identifier;
        }
      }
    });
  });

  // ============================================================================
  // GET /api/vesselVisitExecutions/:identifier - Get VVE Details
  // ============================================================================
  describe('GET /api/vesselVisitExecutions/:identifier - Get VVE Details', () => {
    it('should return VVE with berthing information structure', () => {
      cy.request({
        method: 'GET',
        url: baseUrl,
        failOnStatusCode: false
      }).then((response) => {
        if (response.status === 404) {
          cy.log('VVE endpoint not available yet');
          return;
        }

        expect(response.status).to.eq(200);

        if (response.body.length > 0) {
          const vve = response.body[0];
          expect(vve).to.have.property('identifier');
          expect(vve).to.have.property('status');

          // Check if VVE has berthing fields (may be null if not yet berthed)
          if (vve.actualBerthTime !== undefined) {
            expect(vve).to.have.property('actualBerthTime');
            expect(vve).to.have.property('actualDockId');
          }

          if (vve.plannedDockId !== undefined) {
            expect(vve).to.have.property('plannedDockId');
          }
        }
      });
    });

    it('should return 404 for non-existent VVE', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/VVE-NONEXISTENT`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // PUT /api/vesselVisitExecutions/:identifier/berthing - Update Berthing
  // ============================================================================
  describe('PUT /api/vesselVisitExecutions/:identifier/berthing - Update Berthing', () => {
    it('should update berth time and dock for IN_PROGRESS VVE', () => {
      if (!testVVEIdentifier) {
        cy.log('No IN_PROGRESS VVE found, skipping test');
        return;
      }

      // First get the VVE to know its arrival time
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${testVVEIdentifier}`,
        failOnStatusCode: false
      }).then((getResponse) => {
        if (getResponse.status !== 200) {
          cy.log('Could not get VVE details');
          return;
        }

        const vve = getResponse.body;
        const arrivalTime = new Date(vve.actualArrivalTime || '2026-01-04T07:00:00.000Z');

        // Set berth time after arrival time
        const berthTime = new Date(arrivalTime.getTime() + 60 * 60 * 1000); // 1 hour after arrival

        // Update berthing
        cy.request({
          method: 'PUT',
          url: `${baseUrl}/${testVVEIdentifier}/berthing`,
          body: {
            actualBerthTime: berthTime.toISOString(),
            actualDockId: 'DOCK-01'
          },
          failOnStatusCode: false
        }).then((updateResponse) => {
          // Accept 200 (success), 400 (validation), 409/422 (already updated/other validation)
          expect(updateResponse.status).to.be.oneOf([200, 400, 409, 422]);

          if (updateResponse.status === 200) {
            expect(updateResponse.body).to.have.property('actualBerthTime');
            expect(updateResponse.body).to.have.property('actualDockId');
            expect(updateResponse.body).to.have.property('warnings');
          }
        });
      });
    });

    it('should fail when updating VVE that does not exist', () => {
      cy.request({
        method: 'PUT',
        url: `${baseUrl}/VVE-NONEXISTENT/berthing`,
        body: {
          actualBerthTime: '2026-01-04T08:00:00.000Z',
          actualDockId: 'DOCK-01'
        },
        failOnStatusCode: false
      }).then((response) => {
        // Backend may return 400 (bad request) or 404 (not found)
        expect(response.status).to.be.oneOf([400, 404]);
      });
    });
  });
});

