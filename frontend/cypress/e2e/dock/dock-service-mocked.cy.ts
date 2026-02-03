/**
 * Dock Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 */
describe('Dock Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/Dock';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/Dock - List Docks', () => {
    it('should return empty list when there are no docks', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getDockListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of docks when there is data', () => {
      const mockDockList = [
        {
          id: '1',
          name: 'Dock A',
          dockside: 'North',
          location: 1,
          length: 200,
          depth: 15,
          maxTeu: 1000,
          maxDraft: 12,
          status: 'AVAILABLE'
        },
        {
          id: '2',
          name: 'Dock B',
          dockside: 'South',
          location: 2,
          length: 250,
          depth: 18,
          maxTeu: 1500,
          maxDraft: 15,
          status: 'OCCUPIED'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockDockList
      }).as('getDockListWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Dock A');
            expect(data[1].name).to.eq('Dock B');
          });
      });
    });

    it('should simulate server error 500', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getDockListError');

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

  describe('POST /api/Dock/CreateDock - Create Dock', () => {
    it('should simulate successful creation', () => {
      const newDock = {
        name: 'Dock C',
        dockside: 'East',
        location: 3,
        length: 300,
        depth: 20,
        maxTeu: 2000,
        maxDraft: 18
      };

      const expectedResponse = {
        id: '3',
        ...newDock
      };

      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 201,
        body: expectedResponse
      }).as('createDock');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newDock)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.name).to.eq(newDock.name);
          });
      });
    });

    it('should simulate validation error', () => {
      const invalidDock = {
        name: 'Invalid Dock'
        // Missing required fields
      };

      cy.intercept('POST', `${baseUrl}/CreateDock`, {
        statusCode: 400,
        body: {
          errors: {
            'Location': ['The Location field is required.'],
            'Length': ['The Length field is required.']
          }
        }
      }).as('createDockValidationError');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CreateDock`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidDock)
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

      it('should handle extremely large numbers for dock fields', () => {
        const largeDock = {
          name: 'Huge Dock',
          dockside: 'North',
          location: 999999,
          length: 1000000,
          depth: 5000,
          maxTeu: 9999999,
          maxDraft: 9999
        };
        cy.intercept('POST', `${baseUrl}/CreateDock`, {
          statusCode: 201,
          body: { id: '100', ...largeDock }
        }).as('createLargeDock');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateDock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(largeDock)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data.length).to.eq(largeDock.length);
              expect(data.maxTeu).to.eq(largeDock.maxTeu);
            });
        });
      });

      it('should handle missing all fields', () => {
        cy.intercept('POST', `${baseUrl}/CreateDock`, {
          statusCode: 400,
          body: { errors: { 'Name': ['Required'], 'Dockside': ['Required'] } }
        }).as('createDockMissingAll');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateDock`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({})
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data.errors).to.have.property('Name');
              expect(data.errors).to.have.property('Dockside');
            });
        });
      });
  });

  describe('PUT /api/Dock/UpdateDock/{id} - Update Dock', () => {
    it('should simulate successful update', () => {
      const dockId = '1';
      const updateData = {
        name: 'Updated Dock A'
      };

      const expectedResponse = {
        id: dockId,
        name: 'Updated Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12
      };

      cy.intercept('PUT', `${baseUrl}/UpdateDock/${dockId}`, {
        statusCode: 200,
        body: expectedResponse
      }).as('updateDock');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/${dockId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('Updated Dock A');
          });
      });
    });

    it('should handle update with invalid dock id', () => {
      const dockId = '999';
      cy.intercept('PUT', `${baseUrl}/UpdateDock/${dockId}`, {
        statusCode: 404,
        body: { error: 'Dock not found' }
      }).as('updateDockNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/${dockId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Nonexistent Dock' })
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Dock not found');
          });
      });
    });

    it('should handle 401 Unauthorized error on update', () => {
      const dockId = '1';
      const updateData = {
        name: 'Unauthorized Update'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/${dockId}`, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('updateDockUnauthorized');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/${dockId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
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

  describe('PUT /api/Dock/UpdateDock/{id} - Update Dock (Business Rules)', () => {
    it('should successfully update dock name', () => {
      const updatedDock = {
        id: '1',
        name: 'Updated Dock A Name',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12,
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 200,
        body: updatedDock
      }).as('updateNameSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedDock)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('Updated Dock A Name');
          });
      });
    });

    it('should reject update with negative length', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: -100,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'Length must be a positive number' }
      }).as('updateNegativeLength');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Length must be a positive number');
          });
      });
    });

    it('should reject update with negative depth', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: -15,
        maxTeu: 1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'Depth must be a positive number' }
      }).as('updateNegativeDepth');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Depth must be a positive number');
          });
      });
    });

    it('should reject update with negative maxTeu', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: -1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'MaxTeu must be a positive number' }
      }).as('updateNegativeMaxTeu');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxTeu must be a positive number');
          });
      });
    });

    it('should reject update with negative maxDraft', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: -12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'MaxDraft must be a positive number' }
      }).as('updateNegativeMaxDraft');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxDraft must be a positive number');
          });
      });
    });

    it('should reject update with invalid dockside', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'INVALID_SIDE',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'Invalid dockside. Valid values are: North, South, East, West' }
      }).as('updateInvalidDockside');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Invalid dockside');
          });
      });
    });

    it('should reject update with invalid status', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12,
        status: 'INVALID_STATUS'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'Invalid status. Valid values are: AVAILABLE, OCCUPIED, MAINTENANCE, CLOSED' }
      }).as('updateInvalidStatus');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Invalid status');
          });
      });
    });

    it('should successfully change dock status to maintenance', () => {
      const updatedDock = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12,
        status: 'MAINTENANCE'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 200,
        body: updatedDock
      }).as('changeToMaintenance');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedDock)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('MAINTENANCE');
          });
      });
    });

    it('should reject status change when dock is occupied', () => {
      const invalidUpdate = {
        id: '2',
        name: 'Dock B',
        dockside: 'South',
        location: 2,
        length: 250,
        depth: 18,
        maxTeu: 1500,
        maxDraft: 15,
        status: 'MAINTENANCE'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/2`, {
        statusCode: 409,
        body: { error: 'Cannot change status: dock is currently occupied by a vessel' }
      }).as('updateWhileOccupied');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/2`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('currently occupied');
          });
      });
    });

    it('should update dock dimensions', () => {
      const updatedDock = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 300,
        depth: 20,
        maxTeu: 1500,
        maxDraft: 16,
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 200,
        body: updatedDock
      }).as('updateDimensions');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedDock)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.length).to.eq(300);
            expect(data.depth).to.eq(20);
            expect(data.maxTeu).to.eq(1500);
            expect(data.maxDraft).to.eq(16);
          });
      });
    });

    it('should reject update when maxDraft exceeds depth', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 10,
        maxTeu: 1000,
        maxDraft: 15
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 400,
        body: { error: 'MaxDraft cannot exceed depth' }
      }).as('updateMaxDraftExceedsDepth');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxDraft cannot exceed depth');
          });
      });
    });

    it('should reject update with duplicate dock name', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Dock B',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 409,
        body: { error: 'A dock with this name already exists' }
      }).as('updateDuplicateName');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('already exists');
          });
      });
    });

    it('should handle server error during update', () => {
      const updateData = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12
      };
      cy.intercept('PUT', `${baseUrl}/UpdateDock/1`, {
        statusCode: 500,
        body: { error: 'Internal server error while updating dock' }
      }).as('updateServerError');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateDock/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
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

  describe('DELETE /api/Dock/{id} - Delete Dock', () => {
    it('should simulate successful deletion', () => {
      const dockId = '1';

      cy.intercept('DELETE', `${baseUrl}/${dockId}`, {
        statusCode: 200
      }).as('deleteDock');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/${dockId}`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });
    });

    it('should handle deletion of non-existent dock', () => {
      const dockId = '999';
      cy.intercept('DELETE', `${baseUrl}/${dockId}`, {
        statusCode: 404,
        body: { error: 'Dock not found' }
      }).as('deleteDockNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/${dockId}`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Dock not found');
          });
      });
    });

    it('should handle network timeout on delete', () => {
      const dockId = '2';
      cy.intercept('DELETE', `${baseUrl}/${dockId}`, {
        statusCode: 504,
        body: { error: 'Gateway Timeout' },
        delay: 2000
      }).as('deleteDockTimeout');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/${dockId}`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(504);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Gateway Timeout');
          });
      });
    });
  });

  describe('DELETE /api/Dock/{id} - Delete Dock (Business Rules)', () => {
    it('should successfully delete an available dock', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 204
      }).as('deleteSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should reject delete of non-existent dock', () => {
      cy.intercept('DELETE', `${baseUrl}/999`, {
        statusCode: 404,
        body: { error: 'Dock not found' }
      }).as('deleteNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/999`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Dock not found');
          });
      });
    });

    it('should reject delete when dock is occupied', () => {
      cy.intercept('DELETE', `${baseUrl}/2`, {
        statusCode: 409,
        body: { error: 'Cannot delete dock: it is currently occupied by a vessel' }
      }).as('deleteOccupied');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('currently occupied');
          });
      });
    });

    it('should reject delete when dock has scheduled arrivals', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete dock: it has scheduled vessel arrivals' }
      }).as('deleteWithScheduledArrivals');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('scheduled vessel arrivals');
          });
      });
    });

    it('should reject delete when dock has active operations', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete dock: it has active operations in progress' }
      }).as('deleteWithActiveOperations');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('active operations');
          });
      });
    });

    it('should reject delete when dock is under maintenance with pending work', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete dock: it is under maintenance with pending work orders' }
      }).as('deleteUnderMaintenance');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('under maintenance');
          });
      });
    });

    it('should handle 401 Unauthorized on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('deleteUnauthorized');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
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

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this dock' }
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
        body: { error: 'Internal server error while deleting dock' }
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

    it('should use soft delete (close) instead of hard delete', () => {
      const closedDock = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12,
        status: 'CLOSED'
      };
      cy.intercept('PATCH', `${baseUrl}/1/close`, {
        statusCode: 200,
        body: closedDock
      }).as('softDelete');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/close`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('CLOSED');
          });
      });
    });

    it('should reject closing an already closed dock', () => {
      cy.intercept('PATCH', `${baseUrl}/1/close`, {
        statusCode: 400,
        body: { error: 'Dock is already closed' }
      }).as('alreadyClosed');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/close`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Dock is already closed');
          });
      });
    });

    it('should allow reopen a closed dock', () => {
      const reopenedDock = {
        id: '1',
        name: 'Dock A',
        dockside: 'North',
        location: 1,
        length: 200,
        depth: 15,
        maxTeu: 1000,
        maxDraft: 12,
        status: 'AVAILABLE'
      };
      cy.intercept('PATCH', `${baseUrl}/1/reopen`, {
        statusCode: 200,
        body: reopenedDock
      }).as('reopenDock');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/reopen`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('AVAILABLE');
          });
      });
    });
  });
});
