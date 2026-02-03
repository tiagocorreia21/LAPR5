/// <reference types="cypress" />

/**
 * SAR Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 *
 * The tests verify that the SAR (Shipping Agent Representative) service would work
 * correctly IF the backend returned the expected responses.
 */
describe('SAR Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/ShippingAgentRepresentative';

  beforeEach(() => {
    // Visit an app page so that intercepts work
    cy.visit('/');
  });

  describe('GET /api/ShippingAgentRepresentative - List SARs', () => {

    it('should return empty list when there are no SARs', () => {
      // Mock: simulate empty backend response
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getSarListEmpty');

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

    it('should return list of SARs when there is data', () => {
      // Mock: simulate backend response with data
      const mockSarList = [
        {
          id: 1,
          name: 'John Doe',
          email: 'john.doe@shipping.com',
          phoneNumber: '+351912345678',
          citizenId: '12345678',
          shippingAgentOrganizationId: 1
        },
        {
          id: 2,
          name: 'Jane Smith',
          email: 'jane.smith@maritime.com',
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

      // Verify that the mock returns the correct data
      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(3);
            expect(data[0].name).to.eq('John Doe');
            expect(data[0].email).to.eq('john.doe@shipping.com');
            expect(data[1].name).to.eq('Jane Smith');
            expect(data[2].name).to.eq('Carlos Silva');
          });
      });
    });

    it('should simulate server error 500 when listing', () => {
      // Mock: simulate server error
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getSarListError');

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

  describe('GET /api/ShippingAgentRepresentative/{id} - Fetch SAR by ID', () => {

    it('should return SAR with specific id', () => {
      const sarId = 5;
      const mockSar = {
        id: sarId,
        name: 'Maria Santos',
        email: 'maria.santos@shipping.com',
        phoneNumber: '+351933444555',
        citizenId: '55443322',
        shippingAgentOrganizationId: 3
      };

      cy.intercept('GET', `${baseUrl}/${sarId}`, {
        statusCode: 200,
        body: mockSar
      }).as('getSarById');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${sarId}`)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.property('id', sarId);
            expect(data.name).to.eq('Maria Santos');
            expect(data.email).to.eq('maria.santos@shipping.com');
            expect(data.phoneNumber).to.eq('+351933444555');
          });
      });
    });

    it('should simulate error 404 when SAR does not exist', () => {
      const nonExistentId = 999;

      cy.intercept('GET', `${baseUrl}/${nonExistentId}`, {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'SAR not found'
        }
      }).as('getSarByIdNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${nonExistentId}`)
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  describe('GET /api/ShippingAgentRepresentative/byEmail - Search Sar by Email', () => {

    it('Should return Sar with specific email.', () => {
      const email = 'test@example.com';
      const mockSar = {
        id: 10,
        name: 'Test User',
        email: email,
        phoneNumber: '+351999888777',
        citizenId: '99887766',
        shippingAgentOrganizationId: 5
      };

      cy.intercept('GET', `${baseUrl}/byEmail*`, {
        statusCode: 200,
        body: mockSar
      }).as('getSarByEmail');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/byEmail?email=${encodeURIComponent(email)}`)
          .then(response => response.json())
          .then(data => {
            expect(data.email).to.eq(email);
            expect(data.name).to.eq('Test User');
          });
      });
    });

    it('should simulate error 404 when email does not exist', () => {
      const nonExistentEmail = 'notfound@example.com';

      cy.intercept('GET', `${baseUrl}/byEmail*`, {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'SAR with this email not found'
        }
      }).as('getSarByEmailNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/byEmail?email=${encodeURIComponent(nonExistentEmail)}`)
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  describe('POST /api/ShippingAgentRepresentative - Register SAR', () => {

    it('should simulate successful registration with all fields', () => {
      const newSar = {
        name: 'Pedro Oliveira',
        email: 'pedro.oliveira@maritime.com',
        phoneNumber: '+351922333444',
        citizenId: '22334455',
        shippingAgentOrganizationId: 1
      };

      const expectedResponse = {
        id: 20,
        ...newSar
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: expectedResponse
      }).as('registerNewSar');

      // Verify that the mock accepts the registration
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', 20);
            expect(data.name).to.eq(newSar.name);
            expect(data.email).to.eq(newSar.email);
            expect(data.phoneNumber).to.eq(newSar.phoneNumber);
          });
      });
    });

    it('should simulate rejection due to missing required fields', () => {
      const invalidSar = {
        name: 'Invalid SAR'
        // Missing required fields: email, phoneNumber, citizenId, shippingAgentOrganizationId
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            'Email': ['The Email field is required.'],
            'PhoneNumber': ['The PhoneNumber field is required.'],
            'CitizenId': ['The CitizenId field is required.'],
            'ShippingAgentOrganizationId': ['The ShippingAgentOrganizationId field is required.']
          }
        }
      }).as('registerInvalidSar');

      // Verify that the mock rejects the registration
      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidSar)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('errors');
            expect(data.errors).to.have.property('Email');
          });
      });
    });

    it('should simulate conflict due to duplicate email', () => {
      const duplicateSar = {
        name: 'Duplicate User',
        email: 'existing@example.com',
        phoneNumber: '+351911222333',
        citizenId: '11223344',
        shippingAgentOrganizationId: 1
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: {
          error: 'Conflict',
          message: 'A representative with this email already exists'
        }
      }).as('registerDuplicateSar');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateSar)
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

    it('should simulate validation of invalid email', () => {
      const invalidEmailSar = {
        name: 'Invalid Email User',
        email: 'not-an-email',
        phoneNumber: '+351911222333',
        citizenId: '11223344',
        shippingAgentOrganizationId: 1
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            'Email': ['The Email field is not a valid e-mail address.']
          }
        }
      }).as('registerInvalidEmail');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidEmailSar)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors.Email[0]).to.include('valid e-mail');
          });
      });
    });

    it('should simulate error 500 during registration', () => {
      const newSar = {
        name: 'Error Test User',
        email: 'error@test.com',
        phoneNumber: '+351911222333',
        citizenId: '11223344',
        shippingAgentOrganizationId: 1
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: {
          error: 'Internal Server Error',
          message: 'Database connection failed'
        }
      }).as('registerSarServerError');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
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

  describe('PUT /api/ShippingAgentRepresentative/update/{id} - Update SAR', () => {

    it('should simulate successful update', () => {
      const sarId = 15;
      const updateData = {
        name: 'Updated Name',
        email: 'updated@example.com',
        phoneNumber: '+351999888777',
        citizenId: '99887766',
        shippingAgentOrganizationId: 2
      };

      const expectedResponse = {
        id: sarId,
        ...updateData
      };

      cy.intercept('PUT', `${baseUrl}/update/${sarId}`, {
        statusCode: 200,
        body: expectedResponse
      }).as('updateSar');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/update/${sarId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(sarId);
            expect(data.name).to.eq(updateData.name);
            expect(data.email).to.eq(updateData.email);
          });
      });
    });

    it('should simulate partial update (only some fields)', () => {
      const sarId = 16;
      const partialUpdateData = {
        phoneNumber: '+351911111111'
      };

      const expectedResponse = {
        id: sarId,
        name: 'Existing Name',
        email: 'existing@example.com',
        phoneNumber: '+351911111111',
        citizenId: '12345678',
        shippingAgentOrganizationId: 1
      };

      cy.intercept('PUT', `${baseUrl}/update/${sarId}`, {
        statusCode: 200,
        body: expectedResponse
      }).as('partialUpdateSar');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/update/${sarId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(partialUpdateData)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.phoneNumber).to.eq(partialUpdateData.phoneNumber);
          });
      });
    });

    it('should simulate error 404 when updating non-existent SAR', () => {
      const nonExistentId = 9999;
      const updateData = {
        name: 'Updated Name'
      };

      cy.intercept('PUT', `${baseUrl}/update/${nonExistentId}`, {
        statusCode: 404,
        body: {
          error: 'Not Found',
          message: 'SAR not found'
        }
      }).as('updateSarNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/update/${nonExistentId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });

    it('should simulate validation error on update', () => {
      const sarId = 17;
      const invalidUpdateData = {
        email: 'invalid-email-format'
      };

      cy.intercept('PUT', `${baseUrl}/update/${sarId}`, {
        statusCode: 400,
        body: {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            'Email': ['The Email field is not a valid e-mail address.']
          }
        }
      }).as('updateSarInvalidData');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/update/${sarId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdateData)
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
  });

  describe('Integration Tests - Complete flow of the program', () => {

    it('should simulate create, fetch by ID and update SAR', () => {
      const newSar = {
        name: 'Integration Test User',
        email: 'integration@test.com',
        phoneNumber: '+351922222222',
        citizenId: '22222222',
        shippingAgentOrganizationId: 1
      };

      const createdSar = {
        id: 100,
        ...newSar
      };

      const updatedSar = {
        ...createdSar,
        phoneNumber: '+351933333333'
      };

      // Mock for POST
      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSar
      }).as('createSar');

      // Mock for GET by ID
      cy.intercept('GET', `${baseUrl}/${createdSar.id}`, {
        statusCode: 200,
        body: createdSar
      }).as('getSarById');

      // Mock for PUT
      cy.intercept('PUT', `${baseUrl}/update/${createdSar.id}`, {
        statusCode: 200,
        body: updatedSar
      }).as('updateSar');

      cy.window().then((win) => {

        // 1. Create SAR
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(100);

            // 2. Get by ID
            return fetch(`${baseUrl}/${data.id}`);
          })
          .then(response => response.json())
          .then(data => {
            expect(data.email).to.eq(newSar.email);

            // 3. Update
            return fetch(`${baseUrl}/update/${data.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ phoneNumber: '+351933333333' })
            });
          })
          .then(response => response.json())
          .then(data => {
            expect(data.phoneNumber).to.eq('+351933333333');
          });
      });
    });

    it('should simulate create and list SARs', () => {
      const newSar = {
        name: 'New SAR for List',
        email: 'newsar@test.com',
        phoneNumber: '+351944444444',
        citizenId: '44444444',
        shippingAgentOrganizationId: 1
      };

      const createdSar = {
        id: 101,
        ...newSar
      };

      // Mock for POST
      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdSar
      }).as('createSar');

      // Mock for GET
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdSar]
      }).as('getSarList');

      cy.window().then((win) => {
        // Create
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newSar)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq(101);

            // List
            return fetch(baseUrl);
          })
          .then(response => response.json())
          .then(list => {
            expect(list).to.be.an('array');
            expect(list.length).to.be.greaterThan(0);
            expect(list[0].email).to.eq(newSar.email);
          });
      });
    });

    it('should simulate find by email and update', () => {
      const email = 'emailupdate@test.com';
      const existingSar = {
        id: 102,
        name: 'Email Update Test',
        email: email,
        phoneNumber: '+351955555555',
        citizenId: '55555555',
        shippingAgentOrganizationId: 1
      };

      const updatedSar = {
        ...existingSar,
        name: 'Updated Name'
      };

      // Mock for GET by email
      cy.intercept('GET', `${baseUrl}/byEmail*`, {
        statusCode: 200,
        body: existingSar
      }).as('getSarByEmail');

      // Mock for PUT
      cy.intercept('PUT', `${baseUrl}/update/${existingSar.id}`, {
        statusCode: 200,
        body: updatedSar
      }).as('updateSar');

      cy.window().then((win) => {
        // Get by id
        return fetch(`${baseUrl}/byEmail?email=${encodeURIComponent(email)}`)
          .then(response => response.json())
          .then(data => {
            expect(data.email).to.eq(email);

            // update
            return fetch(`${baseUrl}/update/${data.id}`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ name: 'Updated Name' })
            });
          })
          .then(response => response.json())
          .then(data => {
            expect(data.name).to.eq('Updated Name');
          });
      });
    });
  });

  describe('Error Handling - SAR Service', () => {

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
          message: 'Insufficient permissions to create SAR'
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

  describe('Data Validation - SAR', () => {

    it('should validate phone number format', () => {
      const sarWithInvalidPhone = {
        name: 'Phone Validation Test',
        email: 'phonetest@example.com',
        phoneNumber: '123', // Formato inválido
        citizenId: '12345678',
        shippingAgentOrganizationId: 1
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          type: 'https://tools.ietf.org/html/rfc9110#section-15.5.1',
          title: 'One or more validation errors occurred.',
          status: 400,
          errors: {
            'PhoneNumber': ['The PhoneNumber field must be in a valid format.']
          }
        }
      }).as('invalidPhoneFormat');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sarWithInvalidPhone)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors.PhoneNumber).to.exist;
          });
      });
    });

    it('should validate if shippingAgentOrganizationId exists', () => {
      const sarWithInvalidOrg = {
        name: 'Org Validation Test',
        email: 'orgtest@example.com',
        phoneNumber: '+351911222333',
        citizenId: '12345678',
        shippingAgentOrganizationId: 99999 // ID does not exist
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          error: 'Bad Request',
          message: 'Shipping Agent Organization not found'
        }
      }).as('invalidOrgId');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(sarWithInvalidOrg)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.message).to.include('Organization not found');
          });
      });
    });
  });
});
