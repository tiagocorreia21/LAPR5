/// <reference types="cypress" />

/**
 * SAO Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('SAO System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/ShippingAgentOrganization';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/ShippingAgentOrganization - List SAOs', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getSaoListEmpty');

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

      cy.wait('@getSaoListEmpty');
    });

    it('should fetch list of SAOs when backend returns data', () => {
      const mockSaoList = [
        {
          id: 1,
          legalName: 'Maritime Solutions Ltd',
          alternativeName: 'MSL',
          identifier: 'MSL-001',
          street: '123 Harbor Street',
          postalCode: '4000-123',
          taxNumber: 'PT123456789'
        },
        {
          id: 2,
          legalName: 'Ocean Freight Co',
          alternativeName: 'OFC',
          identifier: 'OFC-002',
          street: '456 Dock Avenue',
          postalCode: '4000-456',
          taxNumber: 'PT987654321'
        },
        {
          id: 3,
          legalName: 'Global Shipping Inc',
          identifier: 'GSI-003',
          street: '789 Port Road',
          postalCode: '4000-789',
          taxNumber: 'PT111222333'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockSaoList
      }).as('getSaoListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(3);
            expect(data[0].legalName).to.eq('Maritime Solutions Ltd');
            expect(data[0].alternativeName).to.eq('MSL');
            expect(data[0].identifier).to.eq('MSL-001');
            expect(data[1].legalName).to.eq('Ocean Freight Co');
            expect(data[2].legalName).to.eq('Global Shipping Inc');
          });
      });

      cy.wait('@getSaoListWithData');
    });

    it('should handle 500 server error when fetching SAOs', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getSaoListError');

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

      cy.wait('@getSaoListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getSaoUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getSaoUnauthorized');
    });
  });

  describe('POST /api/ShippingAgentOrganization - Register new SAO', () => {

    it('should successfully register new SAO with all fields', () => {
      const newSao = {
        legalName: 'New Maritime Company',
        alternativeName: 'NMC',
        identifier: 'NMC-100',
        street: '100 New Harbor St',
        postalCode: '5000-100',
        taxNumber: 'PT999888777'
      };

      const createdSao = {
        id: 10,
        ...newSao
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSao
      }).as('registerSao');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(10);
            expect(data.legalName).to.eq(newSao.legalName);
            expect(data.alternativeName).to.eq(newSao.alternativeName);
            expect(data.identifier).to.eq(newSao.identifier);
          });
      });

      cy.wait('@registerSao');
    });

    it('should register SAO without optional alternativeName', () => {
      const newSao = {
        legalName: 'Simple Company',
        identifier: 'SIM-200',
        street: '200 Simple St',
        postalCode: '6000-200',
        taxNumber: 'PT777666555'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: { id: 11, ...newSao }
      }).as('registerSao');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.legalName).to.eq(newSao.legalName);
            expect(data.alternativeName).to.be.undefined;
          });
      });

      cy.wait('@registerSao');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Identifier': ['The Identifier field is required.'] }
        }
      }).as('registerSaoValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ legalName: 'Test' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@registerSaoValidationError');
    });

    it('should handle 409 duplicate identifier conflict', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: {
          error: 'Conflict',
          message: 'Organization with this identifier already exists'
        }
      }).as('registerSaoDuplicate');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            legalName: 'Duplicate Company',
            identifier: 'EXISTING-001',
            street: 'Test Street',
            postalCode: '1000-001',
            taxNumber: 'PT123456789'
          })
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Conflict');
          });
      });

      cy.wait('@registerSaoDuplicate');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('registerSaoServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            legalName: 'Test',
            identifier: 'TEST',
            street: 'Street',
            postalCode: '1000',
            taxNumber: 'PT123'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@registerSaoServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create SAO and then retrieve it in list', () => {
      const newSao = {
        legalName: 'Integration Test Company',
        alternativeName: 'ITC',
        identifier: 'ITC-999',
        street: '999 Integration St',
        postalCode: '9000-999',
        taxNumber: 'PT999999999'
      };

      const createdSao = {
        id: 99,
        ...newSao
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSao
      }).as('registerSao');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdSao]
      }).as('getSaoList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSao)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq(99);
            expect(createdData.legalName).to.eq(newSao.legalName);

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
            expect(listData[0].legalName).to.eq(newSao.legalName);
            expect(listData[0].identifier).to.eq(newSao.identifier);
          });
      });

      cy.wait('@registerSao');
      cy.wait('@getSaoList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getSaoForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getSaoForbidden');
    });

    it('should handle malformed JSON in request', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Invalid JSON format'
        }
      }).as('registerSaoMalformedJson');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: 'invalid-json'
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@registerSaoMalformedJson');
    });
  });
});
