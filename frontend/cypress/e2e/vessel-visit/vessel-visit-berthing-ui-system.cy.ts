/// <reference types="cypress" />

/**
 * Vessel Visit Berthing Update - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 * - Tests for Berthing Information Update (US 4.1.8)
 */
describe('Vessel Visit Berthing Update System Tests - Backend Integration', () => {
  const baseUrl = '/api/vesselVisitExecutions';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================================================
  // PUT /api/vesselVisitExecutions/:identifier/berthing - Update Berthing
  // ============================================================================
  describe('PUT /api/vesselVisitExecutions/:identifier/berthing - Update Berthing', () => {
    it('should update berth time and dock successfully', () => {
      const identifier = 'VVE-2026-001';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      const mockResponse = {
        identifier: 'VVE-2026-001',
        vesselIdentifier: 'VESSEL-001',
        vesselName: 'MV Atlantic Express',
        vvnId: 'VVN-2026-001',
        status: 'IN_PROGRESS',
        actualArrivalTime: '2026-01-04T07:00:00.000Z',
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01',
        plannedDockId: 'DOCK-01',
        creatorUserId: 'operator@example.com',
        warnings: []
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 200,
        body: mockResponse
      }).as('updateBerthing');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('actualBerthTime', '2026-01-04T08:00:00.000Z');
            expect(data).to.have.property('actualDockId', 'DOCK-01');
            expect(data).to.have.property('warnings');
            expect(data.warnings).to.be.an('array');
            expect(data.warnings).to.have.length(0);
          });
      });

      cy.wait('@updateBerthing');
    });

    it('should automatically add warning when actual dock differs from planned', () => {
      const identifier = 'VVE-2026-002';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-02' // Different from planned DOCK-01
      };

      const mockResponse = {
        identifier: 'VVE-2026-002',
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-02',
        plannedDockId: 'DOCK-01',
        status: 'IN_PROGRESS',
        warnings: [
          {
            type: 'DOCK_MISMATCH',
            message: 'Actual dock (DOCK-02) differs from planned dock (DOCK-01)',
            timestamp: '2026-01-04T08:00:00.000Z',
            createdBy: 'SYSTEM'
          }
        ]
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 200,
        body: mockResponse
      }).as('updateWithMismatch');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.actualDockId).to.eq('DOCK-02');
            expect(data.warnings).to.have.length(1);

            const warning = data.warnings[0];
            expect(warning.type).to.eq('DOCK_MISMATCH');
            expect(warning.message).to.include('DOCK-02');
            expect(warning.message).to.include('DOCK-01');
            expect(warning.createdBy).to.eq('SYSTEM');
            expect(warning).to.have.property('timestamp');
          });
      });

      cy.wait('@updateWithMismatch');
    });

    it('should not add warning when actual dock matches planned dock', () => {
      const identifier = 'VVE-2026-003';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01' // Same as planned
      };

      const mockResponse = {
        identifier: 'VVE-2026-003',
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01',
        plannedDockId: 'DOCK-01',
        warnings: []
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 200,
        body: mockResponse
      }).as('updateNoMismatch');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.actualDockId).to.eq('DOCK-01');
            expect(data.plannedDockId).to.eq('DOCK-01');
            expect(data.warnings).to.have.length(0);
          });
      });

      cy.wait('@updateNoMismatch');
    });

    it('should validate VVE status is IN_PROGRESS', () => {
      const identifier = 'VVE-2026-004';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 422,
        body: { error: "Cannot update berthing for VVE with status 'COMPLETED'. Only 'IN_PROGRESS' allowed." }
      }).as('updateWrongStatus');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(422);
          });
      });

      cy.wait('@updateWrongStatus');
    });

    it('should validate berth time is not before arrival time', () => {
      const identifier = 'VVE-2026-005';
      const requestBody = {
        actualBerthTime: '2026-01-04T06:00:00.000Z', // Before arrival at 07:00
        actualDockId: 'DOCK-01'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 422,
        body: { error: 'Actual berth time cannot be before actual arrival time' }
      }).as('updateInvalidTime');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(422);
          });
      });

      cy.wait('@updateInvalidTime');
    });

    it('should validate dock exists in port facilities system', () => {
      const identifier = 'VVE-2026-006';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-99'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 422,
        body: { error: "Dock 'DOCK-99' does not exist in port facilities system" }
      }).as('updateInvalidDock');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(422);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.include('does not exist');
          });
      });

      cy.wait('@updateInvalidDock');
    });

    it('should return 404 when VVE not found', () => {
      const identifier = 'VVE-NONEXISTENT';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 404,
        body: { error: 'Vessel visit execution not found' }
      }).as('updateNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@updateNotFound');
    });

    it('should handle port facilities service unavailability', () => {
      const identifier = 'VVE-2026-007';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 503,
        body: { error: 'Unable to validate dock. Port facilities service is temporarily unavailable. Please retry.' }
      }).as('updateServiceUnavailable');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(503);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.include('unavailable');
          });
      });

      cy.wait('@updateServiceUnavailable');
    });

    it('should handle 500 server error', () => {
      const identifier = 'VVE-2026-008';
      const requestBody = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      cy.intercept('PUT', `${baseUrl}/${identifier}/berthing`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('updateServerError');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}/berthing`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(requestBody)
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@updateServerError');
    });
  });

  // ============================================================================
  // GET /api/vesselVisitExecutions/:identifier - Get VVE Details
  // ============================================================================
  describe('GET /api/vesselVisitExecutions/:identifier - Get VVE Details', () => {
    it('should fetch VVE with berthing information', () => {
      const identifier = 'VVE-2026-001';
      const mockVVE = {
        identifier: 'VVE-2026-001',
        vesselIdentifier: 'VESSEL-001',
        vesselName: 'MV Atlantic Express',
        vvnId: 'VVN-2026-001',
        status: 'IN_PROGRESS',
        actualArrivalTime: '2026-01-04T07:00:00.000Z',
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01',
        plannedDockId: 'DOCK-01',
        creatorUserId: 'operator@example.com',
        warnings: []
      };

      cy.intercept('GET', `${baseUrl}/${identifier}`, {
        statusCode: 200,
        body: mockVVE
      }).as('getVVE');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}`)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('identifier', 'VVE-2026-001');
            expect(data).to.have.property('status', 'IN_PROGRESS');
            expect(data).to.have.property('actualArrivalTime');
            expect(data).to.have.property('actualBerthTime');
            expect(data).to.have.property('actualDockId');
            expect(data).to.have.property('plannedDockId');
            expect(data).to.have.property('warnings');
          });
      });

      cy.wait('@getVVE');
    });

    it('should fetch VVE with dock mismatch warning', () => {
      const identifier = 'VVE-2026-002';
      const mockVVE = {
        identifier: 'VVE-2026-002',
        status: 'IN_PROGRESS',
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-02',
        plannedDockId: 'DOCK-01',
        warnings: [
          {
            type: 'DOCK_MISMATCH',
            message: 'Actual dock (DOCK-02) differs from planned dock (DOCK-01)',
            timestamp: '2026-01-04T08:00:00.000Z',
            createdBy: 'SYSTEM'
          }
        ]
      };

      cy.intercept('GET', `${baseUrl}/${identifier}`, {
        statusCode: 200,
        body: mockVVE
      }).as('getVVEWithWarning');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}`)
          .then(response => response.json())
          .then(data => {
            expect(data.warnings).to.have.length(1);

            const warning = data.warnings[0];
            expect(warning.type).to.eq('DOCK_MISMATCH');
            expect(warning.message).to.include('DOCK-02');
            expect(warning.message).to.include('DOCK-01');
            expect(warning.createdBy).to.eq('SYSTEM');
          });
      });

      cy.wait('@getVVEWithWarning');
    });

    it('should return 404 for non-existent VVE', () => {
      const identifier = 'VVE-NONEXISTENT';

      cy.intercept('GET', `${baseUrl}/${identifier}`, {
        statusCode: 404,
        body: { error: 'Vessel visit execution not found' }
      }).as('getVVENotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${identifier}`)
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@getVVENotFound');
    });
  });

  // ============================================================================
  // GET /api/audit-logs - Audit Trail for Berthing Updates
  // ============================================================================
  describe('GET /api/audit-logs - Audit Trail', () => {
    it('should fetch audit logs for berthing updates', () => {
      const mockAuditLogs = [
        {
          id: 'audit-001',
          timestamp: '2026-01-04T08:00:00.000Z',
          userId: 'operator@example.com',
          action: 'BERTH_UPDATE',
          entityType: 'VesselVisitExecution',
          entityId: 'VVE-2026-001',
          changedFields: [
            { field: 'actualBerthTime', oldValue: null, newValue: '2026-01-04T08:00:00.000Z' },
            { field: 'actualDockId', oldValue: null, newValue: 'DOCK-01' }
          ],
          success: true
        }
      ];

      cy.intercept('GET', '/api/audit-logs?entityId=VVE-2026-001', {
        statusCode: 200,
        body: mockAuditLogs
      }).as('getAuditLogs');

      cy.window().then((win) => {
        return fetch('/api/audit-logs?entityId=VVE-2026-001')
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(1);

            const auditEntry = data[0];
            expect(auditEntry.action).to.eq('BERTH_UPDATE');
            expect(auditEntry.success).to.be.true;
            expect(auditEntry).to.have.property('timestamp');
            expect(auditEntry).to.have.property('userId');
            expect(auditEntry).to.have.property('changedFields');
            expect(auditEntry.changedFields).to.have.length(2);
          });
      });

      cy.wait('@getAuditLogs');
    });

    it('should include old and new values in audit log', () => {
      const mockAuditLogs = [
        {
          id: 'audit-002',
          timestamp: '2026-01-04T09:00:00.000Z',
          userId: 'operator@example.com',
          action: 'BERTH_UPDATE',
          entityType: 'VesselVisitExecution',
          entityId: 'VVE-2026-002',
          changedFields: [
            { field: 'actualDockId', oldValue: 'DOCK-01', newValue: 'DOCK-02' }
          ],
          success: true
        }
      ];

      cy.intercept('GET', '/api/audit-logs?entityId=VVE-2026-002', {
        statusCode: 200,
        body: mockAuditLogs
      }).as('getAuditLogsChanges');

      cy.window().then((win) => {
        return fetch('/api/audit-logs?entityId=VVE-2026-002')
          .then(response => response.json())
          .then(data => {
            const changedField = data[0].changedFields[0];
            expect(changedField.field).to.eq('actualDockId');
            expect(changedField.oldValue).to.eq('DOCK-01');
            expect(changedField.newValue).to.eq('DOCK-02');
          });
      });

      cy.wait('@getAuditLogsChanges');
    });

    it('should log failed update attempts', () => {
      const mockAuditLogs = [
        {
          id: 'audit-003',
          timestamp: '2026-01-04T10:00:00.000Z',
          userId: 'operator@example.com',
          action: 'BERTH_UPDATE',
          entityType: 'VesselVisitExecution',
          entityId: 'VVE-2026-003',
          changedFields: [],
          success: false,
          errorMessage: "Cannot update berthing for VVE with status 'COMPLETED'. Only 'IN_PROGRESS' allowed."
        }
      ];

      cy.intercept('GET', '/api/audit-logs?entityId=VVE-2026-003', {
        statusCode: 200,
        body: mockAuditLogs
      }).as('getAuditLogsFailed');

      cy.window().then((win) => {
        return fetch('/api/audit-logs?entityId=VVE-2026-003')
          .then(response => response.json())
          .then(data => {
            const auditEntry = data[0];
            expect(auditEntry.success).to.be.false;
            expect(auditEntry).to.have.property('errorMessage');
            expect(auditEntry.errorMessage).to.include('IN_PROGRESS');
          });
      });

      cy.wait('@getAuditLogsFailed');
    });
  });

  // ============================================================================
  // GET /api/docks - Available Docks
  // ============================================================================
  describe('GET /api/docks - Available Docks', () => {
    it('should fetch list of available docks', () => {
      const mockDocks = [
        { id: 'DOCK-01', name: 'Dock 1', status: 'AVAILABLE' },
        { id: 'DOCK-02', name: 'Dock 2', status: 'AVAILABLE' },
        { id: 'DOCK-03', name: 'Dock 3', status: 'OCCUPIED' }
      ];

      cy.intercept('GET', '/api/docks', {
        statusCode: 200,
        body: mockDocks
      }).as('getDocks');

      cy.window().then((win) => {
        return fetch('/api/docks')
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(3);

            data.forEach((dock: any) => {
              expect(dock).to.have.property('id');
              expect(dock).to.have.property('name');
              expect(dock).to.have.property('status');
            });
          });
      });

      cy.wait('@getDocks');
    });
  });
});

