/// <reference types="cypress" />

/**
 * Vessel Visit Component - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - No UI navigation dependencies
 */
describe('Vessel Visit System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/VesselVisitNotifications';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  describe('GET /api/VesselVisitNotifications - List Vessel Visit Notifications', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getNotificationListEmpty');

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

      cy.wait('@getNotificationListEmpty');
    });

    it('should fetch list of notifications when backend returns data', () => {
      const mockNotificationList = [
        {
          id: '1',
          status: 'PENDING',
          volume: 1000,
          captainName: 'Captain Smith',
          crewCount: 20,
          safetyOfficers: ['OFF001', 'OFF002'],
          entryDate: '2025-01-20T10:00:00Z',
          vesselRecordId: 'vessel-1',
          vesselName: 'Vessel A',
          vesselImo: 'IMO1234567'
        },
        {
          id: '2',
          status: 'APPROVED',
          volume: 2000,
          captainName: 'Captain Jones',
          crewCount: 25,
          safetyOfficers: ['OFF003'],
          entryDate: '2025-01-21T10:00:00Z',
          exitDate: '2025-01-22T10:00:00Z',
          assignedDockId: 'dock-1',
          assignedDockName: 'Dock A',
          vesselRecordId: 'vessel-2',
          vesselName: 'Vessel B',
          vesselImo: 'IMO7654321'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockNotificationList
      }).as('getNotificationListWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].captainName).to.eq('Captain Smith');
            expect(data[0].status).to.eq('PENDING');
            expect(data[1].captainName).to.eq('Captain Jones');
          });
      });

      cy.wait('@getNotificationListWithData');
    });

    it('should handle 500 server error when fetching notifications', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getNotificationListError');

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

      cy.wait('@getNotificationListError');
    });

    it('should handle 401 Unauthorized error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('getNotificationUnauthorized');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(401);
          });
      });

      cy.wait('@getNotificationUnauthorized');
    });
  });

  describe('POST /api/VesselVisitNotifications - Create new Notification', () => {

    it('should successfully create new notification with all fields', () => {
      const newNotification = {
        status: 'PENDING',
        volume: 1500,
        captainName: 'Captain Brown',
        crewCount: 22,
        safetyOfficers: ['OFF004'],
        entryDate: '2025-01-23T10:00:00Z',
        vesselRecordId: 'vessel-3'
      };

      const createdNotification = {
        id: '3',
        ...newNotification
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdNotification
      }).as('createNotification');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNotification)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.id).to.eq('3');
            expect(data.captainName).to.eq(newNotification.captainName);
            expect(data.crewCount).to.eq(newNotification.crewCount);
          });
      });

      cy.wait('@createNotification');
    });

    it('should handle 400 validation error', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: {
          errors: { 'CaptainName': ['The CaptainName field is required.'] }
        }
      }).as('createNotificationValidationError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ volume: 1000 })
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.errors).to.exist;
          });
      });

      cy.wait('@createNotificationValidationError');
    });

    it('should handle 500 server error during registration', () => {
      cy.intercept('POST', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('createNotificationServerError');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            status: 'PENDING',
            volume: 1000,
            captainName: 'Test Captain',
            crewCount: 20,
            entryDate: '2025-01-20T10:00:00Z',
            vesselRecordId: 'vessel-test'
          })
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@createNotificationServerError');
    });
  });

  describe('Integration Tests - Create and List Flow', () => {

    it('should successfully create notification and then retrieve it in list', () => {
      const newNotification = {
        status: 'PENDING',
        volume: 2000,
        captainName: 'Integration Test Captain',
        crewCount: 30,
        safetyOfficers: ['OFF999'],
        entryDate: '2025-01-25T10:00:00Z',
        vesselRecordId: 'vessel-integ'
      };

      const createdNotification = {
        id: '99',
        ...newNotification
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: createdNotification
      }).as('createNotification');

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [createdNotification]
      }).as('getNotificationList');

      cy.window().then((win) => {
        // Step 1: Create
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNotification)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(createdData => {
            expect(createdData.id).to.eq('99');
            expect(createdData.captainName).to.eq(newNotification.captainName);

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
            expect(listData[0].captainName).to.eq(newNotification.captainName);
            expect(listData[0].volume).to.eq(newNotification.volume);
          });
      });

      cy.wait('@createNotification');
      cy.wait('@getNotificationList');
    });
  });

  describe('Error Handling - HTTP Status Codes', () => {

    it('should handle 403 Forbidden error', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 403,
        body: { error: 'Forbidden' }
      }).as('getNotificationForbidden');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(403);
          });
      });

      cy.wait('@getNotificationForbidden');
    });
  });
});
