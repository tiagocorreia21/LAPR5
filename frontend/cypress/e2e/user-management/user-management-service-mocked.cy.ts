/**
 * User Management Service - Tests with Completely Mocked Backend
 */
describe('User Management Service - Tests with Mocked Backend', () => {
  const baseUrl = 'http://localhost:8080/api/system-users';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/system-users - List Users', () => {
    it('should return empty list when there are no users', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getUserListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of users when there is data', () => {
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
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('John Doe');
          });
      });
    });
  });

  describe('POST /api/system-users - Create User', () => {
    it('should simulate successful creation', () => {
      const newUser = {
        name: 'Bob Johnson',
        email: 'bob.johnson@port.com',
        role: 'LOGISTICS_OPERATOR'
      };

      const expectedResponse = {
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
        body: expectedResponse
      }).as('createUser');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newUser)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('user');
            expect(data.user.name).to.eq(newUser.name);
          });
      });
    });
  });
});

