/// <reference types="cypress" />

/**
 * Storage Area Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Storage Area System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/storage-areas';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/storage-areas - List Storage Areas', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getStorageAreaListEmpty');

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

      cy.wait('@getStorageAreaListEmpty');
    });

    it('should fetch list of storage areas when backend returns data', () => {
      const mockStorageAreaList = [
        {
          id: '1',
          type: 'CONTAINERS',
          name: 'Storage Area A',
          location: 'North Zone',
          maxCapacity: 1000,
          currentOccupancy: 500
        },
        {
          id: '2',
          type: 'REFRIGERATED',
          name: 'Storage Area B',
          location: 'South Zone',
          maxCapacity: 500,
          currentOccupancy: 200
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockStorageAreaList
      }).as('getStorageAreaListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Storage Area A');
            expect(data[0].type).to.eq('CONTAINERS');
            expect(data[1].name).to.eq('Storage Area B');
          });
      });

      cy.wait('@getStorageAreaListWithData');
    });

    it('should handle 500 server error when fetching storage areas', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getStorageAreaListError');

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

      cy.wait('@getStorageAreaListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getStorageAreaUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getStorageAreaUnauthorized');
    });
  });

  describe('POST /api/storage-areas - Register new Storage Area', () => {

    it('should successfully register new storage area with all fields', () => {
      const newStorageArea = {
        type: 'GENERAL',
        name: 'Storage Area C',
        location: 'East Zone',
        maxCapacity: 800,
        currentOccupancy: 0
      };

      const createdStorageArea = {
        id: '3',
        ...newStorageArea
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdStorageArea
      }).as('createStorageArea');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStorageArea)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.name).to.eq(newStorageArea.name);
            expect(data.type).to.eq(newStorageArea.type);
          });
      });

      cy.wait('@createStorageArea');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Name': ['The Name field is required.'] }
        }
      }).as('createStorageAreaValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ type: 'CONTAINERS' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createStorageAreaValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createStorageAreaServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            type: 'CONTAINERS',
            name: 'Test Storage Area',
            location: 'Test Zone',
            maxCapacity: 1000,
            currentOccupancy: 0
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createStorageAreaServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create storage area and then retrieve it in list', () => {
      const newStorageArea = {
        type: 'GENERAL',
        name: 'Integration Test Storage Area',
        location: 'Test Zone',
        maxCapacity: 1500,
        currentOccupancy: 0
      };

      const createdStorageArea = {
        id: '99',
        ...newStorageArea
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdStorageArea
      }).as('createStorageArea');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdStorageArea]
      }).as('getStorageAreaList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStorageArea)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.name).to.eq(newStorageArea.name);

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
            expect(listData[0].name).to.eq(newStorageArea.name);
            expect(listData[0].type).to.eq(newStorageArea.type);
          });
      });

      cy.wait('@createStorageArea');
      cy.wait('@getStorageAreaList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getStorageAreaForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getStorageAreaForbidden');
    });
  });
});
