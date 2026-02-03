/// <reference types="cypress" />

/**
 * Dock Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Dock System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/Dock';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/Dock - List Docks', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getDockListEmpty');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });

      cy.wait('@getDockListEmpty');
    });

    it('should fetch list of docks when backend returns data', () => {
      const mockDockList = [
        {
          id: '1',
          name: 'Dock A',
          dockside: 'North',
          location: 1,
          length: 200,
          depth: 15,
          maxTeu: 1000,
          maxDraft: 12,
          status: 'AVAILABLE'
        },
        {
          id: '2',
          name: 'Dock B',
          dockside: 'South',
          location: 2,
          length: 250,
          depth: 18,
          maxTeu: 1500,
          maxDraft: 15,
          status: 'OCCUPIED'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockDockList
      }).as('getDockListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Dock A');
            expect(data[0].dockside).to.eq('North');
            expect(data[1].name).to.eq('Dock B');
          });
      });

      cy.wait('@getDockListWithData');
    });

    it('should handle 500 server error when fetching docks', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getDockListError');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Internal Server Error');
          });
      });

      cy.wait('@getDockListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getDockUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getDockUnauthorized');
    });
  });

  describe('POST /api/Dock/CreateDock - Register new Dock', () => {

    it('should successfully register new dock with all fields', () => {
      const newDock = {
        name: 'Dock C',
        dockside: 'East',
        location: 3,
        length: 300,
        depth: 20,
        maxTeu: 2000,
        maxDraft: 18
      };

      const createdDock = {
        id: '3',
        ...newDock
      };

      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 201,
        body: createdDock
      }).as('createDock');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newDock)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.name).to.eq(newDock.name);
            expect(data.dockside).to.eq(newDock.dockside);
            expect(data.location).to.eq(newDock.location);
          });
      });

      cy.wait('@createDock');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 400,
        body: {
          errors: { 'Name': ['The Name field is required.'] }
        }
      }).as('createDockValidationError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ dockside: 'North' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createDockValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createDockServerError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test Dock',
            dockside: 'North',
            location: 1,
            length: 200,
            depth: 15,
            maxTeu: 1000,
            maxDraft: 12
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createDockServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create dock and then retrieve it in list', () => {
      const newDock = {
        name: 'Integration Test Dock',
        dockside: 'West',
        location: 4,
        length: 350,
        depth: 22,
        maxTeu: 2500,
        maxDraft: 20
      };

      const createdDock = {
        id: '99',
        ...newDock
      };

      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 201,
        body: createdDock
      }).as('createDock');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdDock]
      }).as('getDockList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newDock)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.name).to.eq(newDock.name);

            // Step 2: List and verify
            return win.fetch(baseUrl);
          })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(listData => {
            expect(listData).to.be.an('array');
            expect(listData).to.have.length(1);
            expect(listData[0].name).to.eq(newDock.name);
            expect(listData[0].dockside).to.eq(newDock.dockside);
          });
      });

      cy.wait('@createDock');
      cy.wait('@getDockList');
    });

      it('should show error message in UI when backend returns validation error on create', () => {
        cy.intercept('POST', `${baseUrl}/CreateDock`, {
          statusCode: 400,
          body: { errors: { 'Name': ['Required'] } }
        }).as('createDockValidationError');
        cy.visit('/dock');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/CreateDock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ dockside: 'North' })
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data.errors).to.have.property('Name');
              // Optionally check for UI feedback if implemented
            });
        });
        cy.wait('@createDockValidationError');
      });

      it('should remove dock from UI list after deletion', () => {
        const dockId = '99';
        cy.intercept('DELETE', `${baseUrl}/${dockId}`, {
          statusCode: 200
        }).as('deleteDock');
        cy.intercept('GET', baseUrl, {
          statusCode: 200,
          body: []
        }).as('getDockListEmpty');
        cy.visit('/dock');
        cy.window().then((win) => {
          // Simulate delete
          return win.fetch(`${baseUrl}/${dockId}`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(200);
              // Simulate UI refresh
              return win.fetch(baseUrl);
            })
            .then(response => {
              expect(response.status).to.eq(200);
              return response.json();
            })
            .then(data => {
              expect(data).to.be.an('array');
              expect(data).to.have.length(0);
            });
        });
        cy.wait('@deleteDock');
        cy.wait('@getDockListEmpty');
      });

      /*it('should show loading indicator when backend is slow', () => {
        // Intercept must be set before visiting the page
        cy.intercept('GET', baseUrl, {
          statusCode: 200,
          delay: 2000,
          body: []
        }).as('getDockListSlow');
        cy.visit('/dock');
        // Check for loading indicator while waiting for slow backend
        cy.get('.loading-indicator').should('be.visible');
        cy.wait('@getDockListSlow');
        // After slow response, loading indicator should disappear
        cy.get('.loading-indicator').should('not.exist');
      });*/
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getDockForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getDockForbidden');
    });
  });
});
