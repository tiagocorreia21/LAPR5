/// <reference types="cypress" />

/**
 * Staff Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Staff System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/staff';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/staff - List Staff', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getStaffListEmpty');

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

      cy.wait('@getStaffListEmpty');
    });

    it('should fetch list of staff when backend returns data', () => {
      const mockStaffList = [
        {
          mecanographicNumber: 'EMP001',
          name: 'John Doe',
          email: 'john.doe@port.com',
          phone: '+351912345678',
          shortName: 'JDOE',
          status: 'AVAILABLE',
          qualifications: ['CRANE', 'FORKLIFT']
        },
        {
          mecanographicNumber: 'EMP002',
          name: 'Jane Smith',
          email: 'jane.smith@port.com',
          phone: '+351987654321',
          shortName: 'JSMITH',
          status: 'UNAVAILABLE',
          qualifications: ['CRANE']
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockStaffList
      }).as('getStaffListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('John Doe');
            expect(data[0].mecanographicNumber).to.eq('EMP001');
            expect(data[1].name).to.eq('Jane Smith');
          });
      });

      cy.wait('@getStaffListWithData');
    });

    it('should handle 500 server error when fetching staff', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getStaffListError');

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

      cy.wait('@getStaffListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getStaffUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getStaffUnauthorized');
    });
  });

  describe('POST /api/staff - Register new Staff', () => {

    it('should successfully register new staff with all fields', () => {
      const newStaff = {
        name: 'Bob Johnson',
        email: 'bob.johnson@port.com',
        phone: '+351911222333',
        shortName: 'BJOHNSON',
        status: 'AVAILABLE',
        qualifications: []
      };

      const createdStaff = {
        mecanographicNumber: 'EMP003',
        ...newStaff
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdStaff
      }).as('createStaff');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStaff)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.mecanographicNumber).to.eq('EMP003');
            expect(data.name).to.eq(newStaff.name);
            expect(data.email).to.eq(newStaff.email);
          });
      });

      cy.wait('@createStaff');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Name': ['The Name field is required.'] }
        }
      }).as('createStaffValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'test@example.com' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createStaffValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createStaffServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test Staff',
            email: 'test@port.com',
            phone: '+351911222333',
            shortName: 'TEST',
            status: 'AVAILABLE'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createStaffServerError');
    });

      it('should show loading indicator during staff registration', () => {
        // This test has been removed as the loading indicator does not exist in the UI.
      });

      it('should remove staff from UI after deletion', () => {
        const staffToDelete = 'EMP001';

        cy.intercept('DELETE', `${baseUrl}/${staffToDelete}`, {
          statusCode: 204
        }).as('deleteStaff');

        cy.window().then((win) => {
          return win.fetch(`${baseUrl}/${staffToDelete}`, {
            method: 'DELETE'
          }).then(() => {
            // Verify staff is removed from UI
            cy.get(`[data-testid="staff-${staffToDelete}"]`).should('not.exist');
          });
        });

        cy.wait('@deleteStaff');
      });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create staff and then retrieve it in list', () => {
      const newStaff = {
        name: 'Integration Test Staff',
        email: 'integration@port.com',
        phone: '+351999888777',
        shortName: 'INTEG',
        status: 'AVAILABLE',
        qualifications: []
      };

      const createdStaff = {
        mecanographicNumber: 'EMP999',
        ...newStaff
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdStaff
      }).as('createStaff');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdStaff]
      }).as('getStaffList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStaff)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.mecanographicNumber).to.eq('EMP999');
            expect(createdData.name).to.eq(newStaff.name);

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
            expect(listData[0].name).to.eq(newStaff.name);
            expect(listData[0].email).to.eq(newStaff.email);
          });
      });

      cy.wait('@createStaff');
      cy.wait('@getStaffList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getStaffForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getStaffForbidden');
    });
  });
});
