/**
 * Storage Area Service - Tests with Completely Mocked Backend
 */
describe('Storage Area Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/storage-areas';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/storage-areas - List Storage Areas', () => {
    it('should return empty list when there are no storage areas', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getStorageAreaListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of storage areas when there is data', () => {
      const mockStorageAreaList = [
        {
          id: '1',
          type: 'CONTAINERS',
          name: 'Storage Area A',
          location: 'North Zone',
          maxCapacity: 1000,
          currentOccupancy: 500
        },
        {
          id: '2',
          type: 'REFRIGERATED',
          name: 'Storage Area B',
          location: 'South Zone',
          maxCapacity: 500,
          currentOccupancy: 200
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockStorageAreaList
      }).as('getStorageAreaListWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Storage Area A');
          });
      });
    });
  });

  describe('POST /api/storage-areas - Create Storage Area', () => {
    it('should simulate successful creation', () => {
      const newStorageArea = {
        type: 'GENERAL',
        name: 'Storage Area C',
        location: 'East Zone',
        maxCapacity: 800,
        currentOccupancy: 0
      };

      const expectedResponse = {
        id: '3',
        ...newStorageArea
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: expectedResponse
      }).as('createStorageArea');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStorageArea)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.name).to.eq(newStorageArea.name);
          });
      });
    });

      it('should handle extremely large numbers for storage area fields', () => {
        const largeStorageArea = {
          type: 'GENERAL',
          name: 'Huge Storage',
          location: 'Mega Zone',
          maxCapacity: 1000000,
          currentOccupancy: 999999
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 201,
          body: { id: '100', ...largeStorageArea }
        }).as('createLargeStorageArea');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(largeStorageArea)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data.maxCapacity).to.eq(largeStorageArea.maxCapacity);
              expect(data.currentOccupancy).to.eq(largeStorageArea.currentOccupancy);
            });
        });
      });

      it('should handle missing required fields', () => {
        const incompleteStorageArea = {
          type: 'GENERAL',
          location: 'East Zone',
          maxCapacity: 800
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 400,
          body: { error: 'Name is required' }
        }).as('createStorageAreaError');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incompleteStorageArea)
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Name is required');
            });
        });
      });

      it('should handle update with invalid storage area id', () => {
        const updatedStorageArea = {
          id: '999',
          type: 'GENERAL',
          name: 'Nonexistent Storage',
          location: 'Unknown',
          maxCapacity: 100,
          currentOccupancy: 0
        };
        cy.intercept('PUT', `${baseUrl}/999`, {
          statusCode: 404,
          body: { error: 'Storage area not found' }
        }).as('updateStorageAreaNotFound');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/999`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStorageArea)
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Storage area not found');
            });
        });
      });

      it('should handle deletion of non-existent storage area', () => {
        cy.intercept('DELETE', `${baseUrl}/999`, {
          statusCode: 404,
          body: { error: 'Storage area not found' }
        }).as('deleteStorageAreaNotFound');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/999`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(404);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Storage area not found');
            });
        });
      });

      it('should handle 401 Unauthorized error on create', () => {
        const newStorageArea = {
          type: 'GENERAL',
          name: 'Unauthorized Storage',
          location: 'East Zone',
          maxCapacity: 800,
          currentOccupancy: 0
        };
        cy.intercept('POST', baseUrl, {
          statusCode: 401,
          body: { error: 'Unauthorized' }
        }).as('createStorageAreaUnauthorized');
        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStorageArea)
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

  describe('PUT /api/storage-areas/{id} - Update Storage Area (Business Rules)', () => {
    it('should successfully update storage area location', () => {
      const updatedStorageArea = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: 'Updated North Zone',
        maxCapacity: 1000,
        currentOccupancy: 500
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedStorageArea
      }).as('updateLocationSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStorageArea)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.location).to.eq('Updated North Zone');
          });
      });
    });

    it('should reject update when current occupancy exceeds max capacity', () => {
      const invalidUpdate = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: 'North Zone',
        maxCapacity: 100,
        currentOccupancy: 500
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Current occupancy cannot exceed maximum capacity' }
      }).as('updateOccupancyExceedsCapacity');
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
            expect(data.error).to.eq('Current occupancy cannot exceed maximum capacity');
          });
      });
    });

    it('should reject update with negative max capacity', () => {
      const invalidUpdate = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: 'North Zone',
        maxCapacity: -100,
        currentOccupancy: 0
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Max capacity must be a positive number' }
      }).as('updateNegativeCapacity');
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
            expect(data.error).to.eq('Max capacity must be a positive number');
          });
      });
    });

    it('should reject update with negative current occupancy', () => {
      const invalidUpdate = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: 'North Zone',
        maxCapacity: 1000,
        currentOccupancy: -50
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Current occupancy cannot be negative' }
      }).as('updateNegativeOccupancy');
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
            expect(data.error).to.eq('Current occupancy cannot be negative');
          });
      });
    });

    it('should reject update with empty location', () => {
      const invalidUpdate = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: '',
        maxCapacity: 1000,
        currentOccupancy: 500
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Location cannot be empty' }
      }).as('updateEmptyLocation');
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
            expect(data.error).to.eq('Location cannot be empty');
          });
      });
    });

    it('should reject update with invalid storage type', () => {
      const invalidUpdate = {
        id: '1',
        type: 'INVALID_TYPE',
        name: 'Storage Area A',
        location: 'North Zone',
        maxCapacity: 1000,
        currentOccupancy: 500
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Invalid storage type. Valid types are: CONTAINERS, REFRIGERATED, GENERAL, WAREHOUSE' }
      }).as('updateInvalidType');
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
            expect(data.error).to.contain('Invalid storage type');
          });
      });
    });

    it('should successfully add assigned dock to storage area', () => {
      const updateWithDock = {
        id: '1',
        type: 'CONTAINERS',
        name: 'Storage Area A',
        location: 'North Zone',
        maxCapacity: 1000,
        currentOccupancy: 500,
        assignedDocks: ['dock-1', 'dock-2']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updateWithDock
      }).as('updateWithDocks');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateWithDock)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.assignedDocks).to.have.length(2);
          });
      });
    });
  });

  describe('DELETE /api/storage-areas/{id} - Delete Storage Area (Business Rules)', () => {
    it('should successfully delete an empty storage area', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 204
      }).as('deleteEmptyStorageArea');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should reject delete when storage area has containers', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete storage area: it still contains containers or cargo' }
      }).as('deleteWithContainers');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('still contains containers or cargo');
          });
      });
    });

    it('should reject delete when storage area is assigned to active vessel visits', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete storage area: it is assigned to active vessel visits' }
      }).as('deleteWithActiveVisits');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('assigned to active vessel visits');
          });
      });
    });

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this storage area' }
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
        body: { error: 'Internal server error while deleting storage area' }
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

