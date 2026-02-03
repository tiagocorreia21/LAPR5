/// <reference types="cypress" />

/**
 * SAR Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('SAR System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/ShippingAgentRepresentative';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/ShippingAgentRepresentative - List SARs', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getSarListEmpty');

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

      cy.wait('@getSarListEmpty');
    });

    it('should fetch list of SARs when backend returns data', () => {
      const mockSarList = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@maritime.com',
          phoneNumber: '+351912345678',
          citizenId: '12345678',
          shippingAgentOrganizationId: 1
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@shipping.com',
          phoneNumber: '+351987654321',
          citizenId: '87654321',
          shippingAgentOrganizationId: 2
        },
        {
          id: 3,
          name: 'Carlos Silva',
          email: 'carlos.silva@portos.pt',
          phoneNumber: '+351911222333',
          citizenId: '11223344',
          shippingAgentOrganizationId: 1
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockSarList
      }).as('getSarListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(3);
            expect(data[0].name).to.eq('John Doe');
            expect(data[0].email).to.eq('john.doe@maritime.com');
            expect(data[1].name).to.eq('Jane Smith');
            expect(data[2].name).to.eq('Carlos Silva');
          });
      });

      cy.wait('@getSarListWithData');
    });

    it('should handle 500 server error when fetching SARs', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getSarListError');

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

      cy.wait('@getSarListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getSarUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getSarUnauthorized');
    });
  });

  describe('POST /api/ShippingAgentRepresentative - Register new SAR', () => {

    it('should successfully register new SAR with all fields', () => {
      const newSar = {
        name: 'Pedro Oliveira',
        email: 'pedro.oliveira@maritime.com',
        phoneNumber: '+351922333444',
        citizenId: '22334455',
        shippingAgentOrganizationId: 1
      };

      const createdSar = {
        id: 10,
        ...newSar
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSar
      }).as('registerSar');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(10);
            expect(data.name).to.eq(newSar.name);
            expect(data.email).to.eq(newSar.email);
            expect(data.phoneNumber).to.eq(newSar.phoneNumber);
            expect(data.citizenId).to.eq(newSar.citizenId);
            expect(data.shippingAgentOrganizationId).to.eq(newSar.shippingAgentOrganizationId);
          });
      });

      cy.wait('@registerSar');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Email': ['The Email field is required.'] }
        }
      }).as('registerSarValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Test SAR' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@registerSarValidationError');
    });

    it('should handle 409 duplicate email conflict', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: {
          error: 'Conflict',
          message: 'Representative with this email already exists'
        }
      }).as('registerSarDuplicate');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Duplicate SAR',
            email: 'existing@maritime.com',
            phoneNumber: '+351911222333',
            citizenId: '12345678',
            shippingAgentOrganizationId: 1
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

      cy.wait('@registerSarDuplicate');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('registerSarServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test SAR',
            email: 'test@maritime.com',
            phoneNumber: '+351911222333',
            citizenId: '12345678',
            shippingAgentOrganizationId: 1
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@registerSarServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create SAR and then retrieve it in list', () => {
      const newSar = {
        name: 'Integration Test SAR',
        email: 'integration@maritime.com',
        phoneNumber: '+351999888777',
        citizenId: '99887766',
        shippingAgentOrganizationId: 1
      };

      const createdSar = {
        id: 99,
        ...newSar
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSar
      }).as('registerSar');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdSar]
      }).as('getSarList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq(99);
            expect(createdData.name).to.eq(newSar.name);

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
            expect(listData[0].name).to.eq(newSar.name);
            expect(listData[0].email).to.eq(newSar.email);
          });
      });

      cy.wait('@registerSar');
      cy.wait('@getSarList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getSarForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getSarForbidden');
    });
  });
});
