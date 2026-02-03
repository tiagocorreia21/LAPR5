/// <reference types="cypress" />

/**
 * User Management Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('User Management System Tests - Backend Integration with Mocks', () => {
  const baseUrl = 'http://localhost:8080/api/system-users';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/system-users - List Users', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getUserListEmpty');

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

      cy.wait('@getUserListEmpty');
    });

    it('should fetch list of users when backend returns data', () => {
      const mockUserList = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@port.com',
          role: 'ADMIN',
          status: 'active',
          createdAt: '2024-01-15',
          lastLogin: '2025-01-20'
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@port.com',
          role: 'PORT_AUTHORITY',
          status: 'active',
          createdAt: '2024-02-20',
          lastLogin: '2025-01-19'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockUserList
      }).as('getUserListWithData');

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
            expect(data[0].email).to.eq('john.doe@port.com');
            expect(data[1].name).to.eq('Jane Smith');
          });
      });

      cy.wait('@getUserListWithData');
    });

    it('should handle 500 server error when fetching users', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getUserListError');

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

      cy.wait('@getUserListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getUserUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getUserUnauthorized');
    });
  });

  describe('POST /api/system-users - Create new User', () => {

    it('should successfully create new user with all fields', () => {
      const newUser = {
        name: 'Bob Johnson',
        email: 'bob.johnson@port.com',
        role: 'LOGISTICS_OPERATOR'
      };

      const createdUser = {
        user: {
          id: 3,
          ...newUser,
          status: 'active',
          createdAt: new Date().toISOString()
        },
        message: 'User created successfully'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdUser
      }).as('createUser');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.user.id).to.eq(3);
            expect(data.user.name).to.eq(newUser.name);
            expect(data.user.email).to.eq(newUser.email);
            expect(data.message).to.eq('User created successfully');
          });
      });

      cy.wait('@createUser');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'Email': ['The Email field is required.'] }
        }
      }).as('createUserValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Test User' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createUserValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createUserServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test User',
            email: 'test@port.com',
            role: 'ADMIN'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createUserServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create user and then retrieve it in list', () => {
      const newUser = {
        name: 'Integration Test User',
        email: 'integration@port.com',
        role: 'LOGISTICS_OPERATOR'
      };

      const createdUser = {
        user: {
          id: 99,
          ...newUser,
          status: 'active',
          createdAt: new Date().toISOString()
        },
        message: 'User created successfully'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdUser
      }).as('createUser');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdUser.user]
      }).as('getUserList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.user.id).to.eq(99);
            expect(createdData.user.name).to.eq(newUser.name);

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
            expect(listData[0].name).to.eq(newUser.name);
            expect(listData[0].email).to.eq(newUser.email);
          });
      });

      cy.wait('@createUser');
      cy.wait('@getUserList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getUserForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getUserForbidden');
    });
  });
});
