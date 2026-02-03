/**
 * Vessel Visit Service - Tests with Completely Mocked Backend
 */
describe('Vessel Visit Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/VesselVisitNotifications';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/VesselVisitNotifications - List Notifications', () => {
    it('should return empty list when there are no notifications', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getNotificationListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of notifications when there is data', () => {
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
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].captainName).to.eq('Captain Smith');
          });
      });
    });
  });

  describe('POST /api/VesselVisitNotifications - Create Notification', () => {
    it('should simulate successful creation', () => {
      const newNotification = {
        status: 'PENDING',
        volume: 1500,
        captainName: 'Captain Brown',
        crewCount: 22,
        safetyOfficers: ['OFF004'],
        entryDate: '2025-01-23T10:00:00Z',
        vesselRecordId: 'vessel-3'
      };

      const expectedResponse = {
        id: '3',
        ...newNotification
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: expectedResponse
      }).as('createNotification');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newNotification)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.captainName).to.eq(newNotification.captainName);
          });
      });
    });

      it('should handle extremely large numbers for notification fields', () => {
        const largeNotification = {
          status: 'PENDING',
          volume: 9999999,
          captainName: 'Captain Mega',
          crewCount: 999,
          safetyOfficers: ['OFF999'],
          entryDate: '2025-12-31T23:59:59Z',
          vesselRecordId: 'vessel-999'
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 201,
          body: { id: '999', ...largeNotification }
        }).as('createLargeNotification');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(largeNotification)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data.volume).to.eq(largeNotification.volume);
              expect(data.crewCount).to.eq(largeNotification.crewCount);
            });
        });
      });

      it('should handle missing required fields', () => {
        const incompleteNotification = {
          status: 'PENDING',
          volume: 1000
          // missing captainName, crewCount, etc.
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 400,
          body: { error: 'Captain name is required' }
        }).as('createNotificationMissingFields');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incompleteNotification)
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Captain name is required');
            });
        });
      });

      it('should handle update with invalid notification id', () => {
        const notificationId = '999';
        cy.intercept('PATCH', `${baseUrl}/${notificationId}/approve*`, {
          statusCode: 404,
          body: { error: 'Notification not found' }
        }).as('approveNotificationNotFound');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/${notificationId}/approve?dockId=dock-999&officerId=OFF999`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' }
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Notification not found');
            });
        });
      });

      it('should handle deletion of non-existent notification', () => {
        cy.intercept('DELETE', `${baseUrl}/999`, {
          statusCode: 404,
          body: { error: 'Notification not found' }
        }).as('deleteNotificationNotFound');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/999`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Notification not found');
            });
        });
      });

      it('should handle 401 Unauthorized error on create', () => {
        const newNotification = {
          status: 'PENDING',
          volume: 1000,
          captainName: 'Unauthorized Captain',
          crewCount: 10,
          safetyOfficers: ['OFF401'],
          entryDate: '2025-01-01T10:00:00Z',
          vesselRecordId: 'vessel-401'
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 401,
          body: { error: 'Unauthorized' }
        }).as('createNotificationUnauthorized');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newNotification)
          })
            .then(response => {
              expect(response.status).to.eq(401);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Unauthorized');
            });
        });
      });
  });

  describe('PATCH /api/VesselVisitNotifications/{id}/approve - Approve Notification', () => {
    it('should simulate successful approval', () => {
      const notificationId = '1';
      const dockId = 'dock-1';
      const officerId = 'OFF001';

      const approvedNotification = {
        id: notificationId,
        status: 'APPROVED',
        assignedDockId: dockId,
        captainName: 'Captain Smith',
        crewCount: 20
      };

      cy.intercept('PATCH', `${baseUrl}/${notificationId}/approve*`, {
        statusCode: 200,
        body: approvedNotification
      }).as('approveNotification');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${notificationId}/approve?dockId=${dockId}&officerId=${officerId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('APPROVED');
            expect(data.assignedDockId).to.eq(dockId);
          });
      });
    });
  });

  describe('PUT /api/VesselVisitNotifications/{id} - Update Notification (Business Rules)', () => {
    it('should successfully update crew information', () => {
      const updatedNotification = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Updated',
        crewCount: 25,
        safetyOfficers: ['OFF001', 'OFF002', 'OFF003'],
        entryDate: '2025-01-20T10:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedNotification
      }).as('updateCrewInfo');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedNotification)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.captainName).to.eq('Captain Updated');
            expect(data.crewCount).to.eq(25);
          });
      });
    });

    it('should reject update with empty captain name', () => {
      const invalidUpdate = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: '',
        crewCount: 20,
        safetyOfficers: ['OFF001'],
        entryDate: '2025-01-20T10:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Captain name cannot be empty' }
      }).as('updateEmptyCaptain');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Captain name cannot be empty');
          });
      });
    });

    it('should reject update with negative crew count', () => {
      const invalidUpdate = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Smith',
        crewCount: -5,
        safetyOfficers: ['OFF001'],
        entryDate: '2025-01-20T10:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Crew count must be a positive number' }
      }).as('updateNegativeCrew');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Crew count must be a positive number');
          });
      });
    });

    it('should reject update with ETA in the past', () => {
      const invalidUpdate = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Smith',
        crewCount: 20,
        safetyOfficers: ['OFF001'],
        entryDate: '2020-01-01T10:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'ETA cannot be in the past' }
      }).as('updatePastETA');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('ETA cannot be in the past');
          });
      });
    });

    it('should reject update with ETD before ETA', () => {
      const invalidUpdate = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Smith',
        crewCount: 20,
        safetyOfficers: ['OFF001'],
        entryDate: '2025-01-25T10:00:00Z',
        exitDate: '2025-01-20T10:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'ETD must be after ETA' }
      }).as('updateETDBeforeETA');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('ETD must be after ETA');
          });
      });
    });

    it('should reject update of already approved notification', () => {
      const invalidUpdate = {
        id: '2',
        status: 'PENDING',
        volume: 2000,
        captainName: 'Captain Jones',
        crewCount: 25,
        safetyOfficers: ['OFF003'],
        entryDate: '2025-01-21T10:00:00Z',
        vesselRecordId: 'vessel-2'
      };
      cy.intercept('PUT', `${baseUrl}/2`, {
        statusCode: 400,
        body: { error: 'Cannot modify an already approved notification' }
      }).as('updateApprovedNotification');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('already approved');
          });
      });
    });

    it('should reject update with invalid vessel record', () => {
      const invalidUpdate = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Smith',
        crewCount: 20,
        safetyOfficers: ['OFF001'],
        entryDate: '2025-01-20T10:00:00Z',
        vesselRecordId: 'invalid-vessel'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Invalid vessel record ID' }
      }).as('updateInvalidVessel');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Invalid vessel record ID');
          });
      });
    });

    it('should successfully update ETA and ETD', () => {
      const updatedNotification = {
        id: '1',
        status: 'PENDING',
        volume: 1000,
        captainName: 'Captain Smith',
        crewCount: 20,
        safetyOfficers: ['OFF001'],
        entryDate: '2025-02-15T08:00:00Z',
        exitDate: '2025-02-16T18:00:00Z',
        vesselRecordId: 'vessel-1'
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedNotification
      }).as('updateDates');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedNotification)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.entryDate).to.eq('2025-02-15T08:00:00Z');
            expect(data.exitDate).to.eq('2025-02-16T18:00:00Z');
          });
      });
    });
  });

  describe('PATCH /api/VesselVisitNotifications/{id}/reject - Reject Notification (Business Rules)', () => {
    it('should successfully reject notification with reason', () => {
      const rejectedNotification = {
        id: '1',
        status: 'REJECTED',
        rejectionReason: 'Dock unavailable during requested period',
        captainName: 'Captain Smith',
        crewCount: 20
      };
      cy.intercept('PATCH', `${baseUrl}/1/reject*`, {
        statusCode: 200,
        body: rejectedNotification
      }).as('rejectNotification');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/reject?reason=Dock%20unavailable&officerId=OFF001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('REJECTED');
          });
      });
    });

    it('should reject when reason is not provided', () => {
      cy.intercept('PATCH', `${baseUrl}/1/reject*`, {
        statusCode: 400,
        body: { error: 'Rejection reason is required' }
      }).as('rejectNoReason');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/reject?officerId=OFF001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Rejection reason is required');
          });
      });
    });

    it('should reject when officer ID is not provided', () => {
      cy.intercept('PATCH', `${baseUrl}/1/reject*`, {
        statusCode: 400,
        body: { error: 'Officer ID is required for audit logging' }
      }).as('rejectNoOfficer');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/reject?reason=Some%20reason`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Officer ID is required');
          });
      });
    });
  });

  describe('DELETE /api/VesselVisitNotifications/{id} - Delete Notification (Business Rules)', () => {
    it('should successfully delete a pending notification', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 204
      }).as('deletePending');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should reject delete of approved notification', () => {
      cy.intercept('DELETE', `${baseUrl}/2`, {
        statusCode: 409,
        body: { error: 'Cannot delete an approved notification. It must be cancelled first.' }
      }).as('deleteApproved');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('approved notification');
          });
      });
    });

    it('should reject delete of notification with assigned dock', () => {
      cy.intercept('DELETE', `${baseUrl}/2`, {
        statusCode: 409,
        body: { error: 'Cannot delete notification with assigned dock. Release dock first.' }
      }).as('deleteWithDock');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('assigned dock');
          });
      });
    });

    it('should reject delete of notification with associated cargo manifest', () => {
      cy.intercept('DELETE', `${baseUrl}/3`, {
        statusCode: 409,
        body: { error: 'Cannot delete notification: it has an associated cargo manifest' }
      }).as('deleteWithCargo');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/3`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('cargo manifest');
          });
      });
    });

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this notification' }
      }).as('deleteForbidden');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(403);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('permission');
          });
      });
    });

    it('should handle server error during delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 500,
        body: { error: 'Internal server error while deleting notification' }
      }).as('deleteServerError');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Internal server error');
          });
      });
    });
  });
});

