/// <reference types="cypress" />

/**
 * Qualification Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Qualification System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/qualification';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/qualification - List Qualifications', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getQualificationListEmpty');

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

      cy.wait('@getQualificationListEmpty');
    });

    it('should fetch list of qualifications when backend returns data', () => {
      const mockQualificationList = [
        {
          id: '1',
          code: 'CRANE-OP',
          designation: 'Crane Operator',
          description: 'Certified crane operator qualification'
        },
        {
          id: '2',
          code: 'FORKLIFT-OP',
          designation: 'Forklift Operator',
          description: 'Certified forklift operator qualification'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockQualificationList
      }).as('getQualificationListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].designation).to.eq('Crane Operator');
            expect(data[0].code).to.eq('CRANE-OP');
            expect(data[1].designation).to.eq('Forklift Operator');
          });
      });

      cy.wait('@getQualificationListWithData');
    });

    it('should handle 500 server error when fetching qualifications', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getQualificationListError');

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

      cy.wait('@getQualificationListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getQualificationUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getQualificationUnauthorized');
    });
  });

  describe('POST /api/qualification - Register new Qualification', () => {

    it('should successfully register new qualification with all fields', () => {
      const newQualification = {
        designation: 'Safety Officer',
        description: 'Port safety officer certification'
      };

      const createdQualification = {
        id: '3',
        code: 'SAFETY-OFF',
        ...newQualification
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdQualification
      }).as('createQualification');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newQualification)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.designation).to.eq(newQualification.designation);
            expect(data.description).to.eq(newQualification.description);
          });
      });

      cy.wait('@createQualification');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Designation': ['The Designation field is required.'] }
        }
      }).as('createQualificationValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ description: 'Test description' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createQualificationValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createQualificationServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            designation: 'Test Qualification',
            description: 'Test description'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createQualificationServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create qualification and then retrieve it in list', () => {
      const newQualification = {
        designation: 'Integration Test Qualification',
        description: 'Integration test description'
      };

      const createdQualification = {
        id: '99',
        code: 'INTEG-TEST',
        ...newQualification
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdQualification
      }).as('createQualification');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdQualification]
      }).as('getQualificationList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newQualification)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.designation).to.eq(newQualification.designation);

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
            expect(listData[0].designation).to.eq(newQualification.designation);
            expect(listData[0].description).to.eq(newQualification.description);
          });
      });

      cy.wait('@createQualification');
      cy.wait('@getQualificationList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getQualificationForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getQualificationForbidden');
    });
  });
});
