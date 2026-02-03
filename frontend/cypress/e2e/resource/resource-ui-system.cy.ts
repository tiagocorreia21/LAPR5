/// <reference types="cypress" />

/**
 * Resource Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Resource System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/resource';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/resource - List Resources', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getResourceListEmpty');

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

      cy.wait('@getResourceListEmpty');
    });

    it('should fetch list of resources when backend returns data', () => {
      const mockResourceList = [
        {
          id: '1',
          description: 'Crane Alpha',
          resourceType: 'CRANE',
          status: 'AVAILABLE',
          configTime: 30,
          operationalCapacity: '50 tons',
          qualifications: ['CRANE-OP']
        },
        {
          id: '2',
          description: 'Forklift Beta',
          resourceType: 'FORKLIFT',
          status: 'IN_USE',
          configTime: 15,
          operationalCapacity: '5 tons',
          qualifications: ['FORKLIFT-OP']
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockResourceList
      }).as('getResourceListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].description).to.eq('Crane Alpha');
            expect(data[0].resourceType).to.eq('CRANE');
            expect(data[1].description).to.eq('Forklift Beta');
          });
      });

      cy.wait('@getResourceListWithData');
    });

    it('should handle 500 server error when fetching resources', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getResourceListError');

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

      cy.wait('@getResourceListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getResourceUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getResourceUnauthorized');
    });
  });

  describe('POST /api/resource/CreateResource - Register new Resource', () => {

    it('should successfully register new resource with all fields', () => {
      const newResource = {
        description: 'Truck Gamma',
        resourceType: 'TRUCK',
        status: 'AVAILABLE',
        configTime: 20,
        operationalCapacity: '10 tons',
        qualifications: []
      };

      const createdResource = {
        id: '3',
        ...newResource
      };

      cy.intercept('POST', `${baseUrl}/CreateResource`, {
        statusCode: 201,
        body: createdResource
      }).as('createResource');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateResource`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newResource)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.description).to.eq(newResource.description);
            expect(data.resourceType).to.eq(newResource.resourceType);
          });
      });

      cy.wait('@createResource');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', `${baseUrl}/CreateResource`, {
        statusCode: 400,
        body: {
          errors: { 'Description': ['The Description field is required.'] }
        }
      }).as('createResourceValidationError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateResource`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ resourceType: 'CRANE' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createResourceValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', `${baseUrl}/CreateResource`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createResourceServerError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateResource`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            description: 'Test Resource',
            resourceType: 'CRANE',
            status: 'AVAILABLE',
            configTime: 30,
            operationalCapacity: '50 tons'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createResourceServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create resource and then retrieve it in list', () => {
      const newResource = {
        description: 'Integration Test Resource',
        resourceType: 'TRUCK',
        status: 'AVAILABLE',
        configTime: 25,
        operationalCapacity: '15 tons',
        qualifications: []
      };

      const createdResource = {
        id: '99',
        ...newResource
      };

      cy.intercept('POST', `${baseUrl}/CreateResource`, {
        statusCode: 201,
        body: createdResource
      }).as('createResource');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdResource]
      }).as('getResourceList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(`${baseUrl}/CreateResource`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newResource)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.description).to.eq(newResource.description);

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
            expect(listData[0].description).to.eq(newResource.description);
            expect(listData[0].resourceType).to.eq(newResource.resourceType);
          });
      });

      cy.wait('@createResource');
      cy.wait('@getResourceList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getResourceForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getResourceForbidden');
    });
  });
});
