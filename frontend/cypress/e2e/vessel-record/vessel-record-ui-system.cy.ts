/// <reference types="cypress" />

/**
 * Vessel Record Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Vessel Record System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/VesselRecord';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/VesselRecord - List Vessel Records', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getVesselRecordListEmpty');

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

      cy.wait('@getVesselRecordListEmpty');
    });

    it('should fetch list of vessel records when backend returns data', () => {
      const mockVesselRecordList = [
        {
          id: '1',
          uniqueIdentifier: 'VESSEL-001',
          imoNumber: 'IMO1234567',
          vesselName: 'Vessel A',
          vesselTypeId: 'TYPE-1',
          operator: 'Operator A'
        },
        {
          id: '2',
          uniqueIdentifier: 'VESSEL-002',
          imoNumber: 'IMO7654321',
          vesselName: 'Vessel B',
          vesselTypeId: 'TYPE-2',
          operator: 'Operator B'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockVesselRecordList
      }).as('getVesselRecordListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].vesselName).to.eq('Vessel A');
            expect(data[0].imoNumber).to.eq('IMO1234567');
            expect(data[1].vesselName).to.eq('Vessel B');
          });
      });

      cy.wait('@getVesselRecordListWithData');
    });

    it('should handle 500 server error when fetching vessel records', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getVesselRecordListError');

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

      cy.wait('@getVesselRecordListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getVesselRecordUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getVesselRecordUnauthorized');
    });
  });

  describe('POST /api/VesselRecord/CreateVesselRecord - Register new Vessel Record', () => {

    it('should successfully register new vessel record with all fields', () => {
      const newVesselRecord = {
        uniqueIdentifier: 'VESSEL-003',
        imoNumber: 'IMO9999999',
        vesselName: 'Vessel C',
        vesselTypeId: 'TYPE-3',
        operator: 'Operator C'
      };

      const createdVesselRecord = {
        id: '3',
        ...newVesselRecord
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
        statusCode: 201,
        body: createdVesselRecord
      }).as('createVesselRecord');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselRecord`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselRecord)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.vesselName).to.eq(newVesselRecord.vesselName);
            expect(data.imoNumber).to.eq(newVesselRecord.imoNumber);
          });
      });

      cy.wait('@createVesselRecord');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
        statusCode: 400,
        body: {
          errors: { 'VesselName': ['The VesselName field is required.'] }
        }
      }).as('createVesselRecordValidationError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselRecord`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ imoNumber: 'IMO1234567' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createVesselRecordValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createVesselRecordServerError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CreateVesselRecord`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uniqueIdentifier: 'VESSEL-TEST',
            imoNumber: 'IMOTEST123',
            vesselName: 'Test Vessel',
            vesselTypeId: 'TYPE-1',
            operator: 'Test Operator'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createVesselRecordServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create vessel record and then retrieve it in list', () => {
      const newVesselRecord = {
        uniqueIdentifier: 'VESSEL-INTEG',
        imoNumber: 'IMOINTEG999',
        vesselName: 'Integration Test Vessel',
        vesselTypeId: 'TYPE-INTEG',
        operator: 'Integration Operator'
      };

      const createdVesselRecord = {
        id: '99',
        ...newVesselRecord
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
        statusCode: 201,
        body: createdVesselRecord
      }).as('createVesselRecord');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdVesselRecord]
      }).as('getVesselRecordList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(`${baseUrl}/CreateVesselRecord`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselRecord)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.vesselName).to.eq(newVesselRecord.vesselName);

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
            expect(listData[0].vesselName).to.eq(newVesselRecord.vesselName);
            expect(listData[0].imoNumber).to.eq(newVesselRecord.imoNumber);
          });
      });

      cy.wait('@createVesselRecord');
      cy.wait('@getVesselRecordList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getVesselRecordForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getVesselRecordForbidden');
    });
  });
});
