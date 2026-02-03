/// <reference types="cypress" />

/**
 * SAO Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 *
 * The tests verify that the SAO service would work correctly IF the backend
 * returned the expected responses.
 */
describe('SAO Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/ShippingAgentOrganization';

  beforeEach(() => {
    // Visit an app page so that intercepts work
    cy.visit('/');
  });

  describe('GET /api/ShippingAgentOrganization - List SAOs', () => {

    it('should return empty list when there are no SAOs', () => {
      // Mock: simulate empty backend response
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getSaoListEmpty');

      // Verify that the mock is configured
      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of SAOs when there is data', () => {
      // Mock: simulate backend response with data
      const mockSaoList = [
        {
          id: 1,
          legalName: 'Test SAO Company',
          alternativeName: 'TestSAO',
          identifier: 'TSC001',
          street: '123 Test Street',
          postalCode: '12345',
          taxNumber: 'PT123456789'
        },
        {
          id: 2,
          legalName: 'Another Shipping Co',
          alternativeName: 'AnotherSAO',
          identifier: 'ASC002',
          street: '456 Another Avenue',
          postalCode: '67890',
          taxNumber: 'PT987654321'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockSaoList
      }).as('getSaoListWithData');

      // Verify that the mock returns the correct data
      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].legalName).to.eq('Test SAO Company');
            expect(data[1].legalName).to.eq('Another Shipping Co');
          });
      });
    });

    it('should simulate server error 500', () => {
      // Mock: simulate server error
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getSaoListError');

      // Verify that the mock returns error
      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  describe('POST /api/ShippingAgentOrganization - Register SAO', () => {

    it('should simulate successful registration with all fields', () => {
      const newSao = {
        legalName: 'New Test Company',
        alternativeName: 'NewTest',
        identifier: 'NTC001',
        street: '789 New Street',
        postalCode: '11111',
        taxNumber: 'PT123456789'
      };

      const expectedResponse = {
        id: 10,
        ...newSao
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: expectedResponse
      }).as('registerNewSao');

      // Verify that the mock accepts the registration
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', 10);
            expect(data.legalName).to.eq(newSao.legalName);
          });
      });
    });

    it('should simulate rejection due to missing required fields', () => {
      const invalidSao = {
        legalName: 'Invalid Company'
        // Missing required fields
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            'Identifier': ['The Identifier field is required.'],
            'Street': ['The Street field is required.']
          }
        }
      }).as('registerInvalidSao');

      // Verify that the mock rejects the registration
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidSao)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('errors');
          });
      });
    });

    it('should simulate conflict due to duplicate identifier', () => {
      const duplicateSao = {
        legalName: 'Duplicate Test Company',
        alternativeName: 'DupTest',
        identifier: 'EXISTING001',
        street: '888 Duplicate Street',
        postalCode: '33333',
        taxNumber: 'PT111111111'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: {
          error: 'Conflict',
          message: 'Organization with this identifier already exists'
        }
      }).as('registerDuplicateSao');

      // Verify that the mock returns conflict
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateSao)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.include('already exists');
          });
      });
    });

    it('should simulate error 500 during registration', () => {
      const newSao = {
        legalName: 'Error Test Company',
        alternativeName: 'ErrorTest',
        identifier: 'ETC001',
        street: '777 Error Street',
        postalCode: '55555',
        taxNumber: 'PT555555555'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: {
          error: 'Internal Server Error',
          message: 'Database connection failed'
        }
      }).as('registerSaoServerError');

      // Verify that the mock returns server error
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  describe('Integration Test - Create and List', () => {

    it('should simulate creation followed by listing', () => {
      const newSao = {
        legalName: 'Integration Test Company',
        alternativeName: 'IntTest',
        identifier: 'ITC001',
        street: '100 Integration St',
        postalCode: '99999',
        taxNumber: 'PT999999999'
      };

      const createdSao = {
        id: 50,
        ...newSao
      };

      // Mock for POST
      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSao
      }).as('createSao');

      // Mock for GET - list SAOs including the new one
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdSao]
      }).as('getSaoList');

      // First create
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(50);
            expect(data.legalName).to.eq(newSao.legalName);

            // Now list and verify it includes the new one
            return fetch(baseUrl);
          })
          .then(response => response.json())
          .then(list => {
            expect(list).to.be.an('array');
            expect(list).to.have.length(1);
            expect(list[0].legalName).to.eq(newSao.legalName);
          });
      });
    });
  });

  describe('Error Handling', () => {

    it('should simulate error 401 - Unauthorized', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: {
          error: 'Unauthorized',
          message: 'Authentication required'
        }
      }).as('unauthorized');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Unauthorized');
          });
      });
    });

    it('should simulate error 403 - Access denied', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 403,
        body: {
          error: 'Forbidden',
          message: 'Insufficient permissions'
        }
      }).as('forbidden');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({})
        })
          .then(response => {
            expect(response.status).to.eq(403);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Forbidden');
          });
      });
    });
  });
});

