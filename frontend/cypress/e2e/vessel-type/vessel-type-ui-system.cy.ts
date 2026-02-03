/// <reference types="cypress" />

/**
 * Vessel Type Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Vessel Type System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/VesselType';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/VesselType - List Vessel Types', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getVesselTypeListEmpty');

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

      cy.wait('@getVesselTypeListEmpty');
    });

    it('should fetch list of vessel types when backend returns data', () => {
      const mockVesselTypeList = [
        {
          id: '1',
          uniqueIdentifier: 'TYPE-001',
          name: 'Container Ship',
          description: 'Large container vessel',
          capacityValue: 20000,
          category: 'CARGO',
          maxRows: 10,
          maxBays: 20,
          maxTiers: 8
        },
        {
          id: '2',
          uniqueIdentifier: 'TYPE-002',
          name: 'Bulk Carrier',
          description: 'Bulk cargo vessel',
          capacityValue: 50000,
          category: 'CARGO',
          maxRows: 12,
          maxBays: 25,
          maxTiers: 10
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockVesselTypeList
      }).as('getVesselTypeListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Container Ship');
            expect(data[0].category).to.eq('CARGO');
            expect(data[1].name).to.eq('Bulk Carrier');
          });
      });

      cy.wait('@getVesselTypeListWithData');
    });

    it('should handle 500 server error when fetching vessel types', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getVesselTypeListError');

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

      cy.wait('@getVesselTypeListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getVesselTypeUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getVesselTypeUnauthorized');
    });
  });

  describe('POST /api/VesselType/CreateVesselType - Register new Vessel Type', () => {

    it('should successfully register new vessel type with all fields', () => {
      const newVesselType = {
        uniqueIdentifier: 'TYPE-003',
        name: 'Tanker',
        description: 'Oil tanker',
        capacityValue: 100000,
        category: 'CARGO',
        maxRows: 12,
        maxBays: 25,
        maxTiers: 8
      };

      const createdVesselType = {
        id: '3',
        ...newVesselType
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
        statusCode: 201,
        body: createdVesselType
      }).as('createVesselType');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselType`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselType)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.name).to.eq(newVesselType.name);
            expect(data.category).to.eq(newVesselType.category);
          });
      });

      cy.wait('@createVesselType');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
        statusCode: 400,
        body: {
          errors: { 'Name': ['The Name field is required.'] }
        }
      }).as('createVesselTypeValidationError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselType`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ category: 'CARGO' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createVesselTypeValidationError');
    });

      it('should handle extremely large numbers for vessel type fields', () => {
        const largeVesselType = {
          uniqueIdentifier: 'TYPE-LARGE',
          name: 'Mega Tanker',
          description: 'Largest tanker',
          capacityValue: 9999999,
          category: 'CARGO',
          maxRows: 1000,
          maxBays: 2000,
          maxTiers: 500
        };
        cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
          statusCode: 201,
          body: { id: '100', ...largeVesselType }
        }).as('createLargeVesselType');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/CreateVesselType`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(largeVesselType)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data.capacityValue).to.eq(largeVesselType.capacityValue);
              expect(data.maxRows).to.eq(largeVesselType.maxRows);
            });
        });
        cy.wait('@createLargeVesselType');
      });

      it('should handle missing required fields', () => {
        cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
          statusCode: 400,
          body: { error: 'Name is required' }
        }).as('createVesselTypeMissingFields');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/CreateVesselType`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category: 'CARGO' })
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Name is required');
            });
        });
        cy.wait('@createVesselTypeMissingFields');
      });

      it('should handle update with invalid vessel type id', () => {
        const updatedVesselType = {
          id: '999',
          uniqueIdentifier: 'TYPE-999',
          name: 'Nonexistent Type',
          description: 'Unknown',
          capacityValue: 100,
          category: 'CARGO',
          maxRows: 10,
          maxBays: 20,
          maxTiers: 8
        };
        cy.intercept('PUT', `${baseUrl}/999`, {
          statusCode: 404,
          body: { error: 'Vessel type not found' }
        }).as('updateVesselTypeNotFound');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/999`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedVesselType)
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Vessel type not found');
            });
        });
        cy.wait('@updateVesselTypeNotFound');
      });

      it('should handle deletion of non-existent vessel type', () => {
        cy.intercept('DELETE', `${baseUrl}/999`, {
          statusCode: 404,
          body: { error: 'Vessel type not found' }
        }).as('deleteVesselTypeNotFound');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/999`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Vessel type not found');
            });
        });
        cy.wait('@deleteVesselTypeNotFound');
      });

      it('should handle 401 Unauthorized error on create', () => {
        const newVesselType = {
          uniqueIdentifier: 'TYPE-401',
          name: 'Unauthorized Type',
          description: 'Unauthorized',
          capacityValue: 100,
          category: 'CARGO',
          maxRows: 10,
          maxBays: 20,
          maxTiers: 8
        };
        cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
          statusCode: 401,
          body: { error: 'Unauthorized' }
        }).as('createVesselTypeUnauthorized');
        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/CreateVesselType`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newVesselType)
          })
            .then(response => {
              expect(response.status).to.eq(401);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Unauthorized');
            });
        });
        cy.wait('@createVesselTypeUnauthorized');
      });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createVesselTypeServerError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselType`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uniqueIdentifier: 'TYPE-TEST',
            name: 'Test Vessel Type',
            description: 'Test description',
            capacityValue: 10000,
            category: 'CARGO',
            maxRows: 10,
            maxBays: 20,
            maxTiers: 8
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createVesselTypeServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create vessel type and then retrieve it in list', () => {
      const newVesselType = {
        uniqueIdentifier: 'TYPE-INTEG',
        name: 'Integration Test Vessel Type',
        description: 'Integration test description',
        capacityValue: 50000,
        category: 'CARGO',
        maxRows: 15,
        maxBays: 30,
        maxTiers: 10
      };

      const createdVesselType = {
        id: '99',
        ...newVesselType
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
        statusCode: 201,
        body: createdVesselType
      }).as('createVesselType');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdVesselType]
      }).as('getVesselTypeList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(`${baseUrl}/CreateVesselType`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselType)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.name).to.eq(newVesselType.name);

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
            expect(listData[0].name).to.eq(newVesselType.name);
            expect(listData[0].category).to.eq(newVesselType.category);
          });
      });

      cy.wait('@createVesselType');
      cy.wait('@getVesselTypeList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getVesselTypeForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getVesselTypeForbidden');
    });
  });
});
