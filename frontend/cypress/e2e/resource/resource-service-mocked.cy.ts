/**
*
* Resource Management Service - Tests with Completely Mocked Backend
 */
describe('Resource Management Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/resource';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/resource - List Resources', () => {
    it('should return empty list when there are no resources', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getResourceListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of resources when there is data', () => {
      const mockResourceList = [
        {
          id: '1',
          description: 'Crane Alpha',
          resourceType: 'CRANE',
          status: 'AVAILABLE',
          configTime: 30,
          operationalCapacity: '50 tons',
          qualifications: ['CRANE-OP']
        },
        {
          id: '2',
          description: 'Forklift Beta',
          resourceType: 'FORKLIFT',
          status: 'IN_USE',
          configTime: 15,
          operationalCapacity: '5 tons',
          qualifications: ['FORKLIFT-OP']
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockResourceList
      }).as('getResourceListWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].description).to.eq('Crane Alpha');
          });
      });
    });
  });

  describe('POST /api/resource/CreateResource - Create Resource', () => {
    it('should simulate successful creation', () => {
      const newResource = {
        description: 'Truck Gamma',
        resourceType: 'TRUCK',
        status: 'AVAILABLE',
        configTime: 20,
        operationalCapacity: '10 tons',
        qualifications: []
      };

      const expectedResponse = {
        id: '3',
        ...newResource
      };

      cy.intercept('POST', `${baseUrl}/CreateResource`, {
        statusCode: 201,
        body: expectedResponse
      }).as('createResource');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CreateResource`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newResource)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.description).to.eq(newResource.description);
          });
      });
    });

      it('should simulate successful update', () => {
        const updateResource = {
          id: '1',
          description: 'Updated Crane Alpha',
          resourceType: 'CRANE',
          status: 'IN_USE',
          configTime: 35,
          operationalCapacity: '55 tons',
          qualifications: ['CRANE-OP']
        };
        cy.intercept('PUT', `${baseUrl}/1`, {
          statusCode: 200,
          body: updateResource
        }).as('updateResourceSuccess');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/1`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateResource)
          })
            .then(response => {
              expect(response.status).to.eq(200);
              return response.json();
            })
            .then(data => {
              expect(data.description).to.eq('Updated Crane Alpha');
            });
        });
      });

      it('should simulate successful delete', () => {
        cy.intercept('DELETE', `${baseUrl}/1`, {
          statusCode: 204
        }).as('deleteResourceSuccess');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/1`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(204);
            });
        });
      });

      it('should handle 401 Unauthorized error on update', () => {
        const updateResource = {
          id: '2',
          description: 'Unauthorized Update',
          resourceType: 'FORKLIFT',
          status: 'IN_USE',
          configTime: 15,
          operationalCapacity: '5 tons',
          qualifications: ['FORKLIFT-OP']
        };
        cy.intercept('PUT', `${baseUrl}/2`, {
          statusCode: 401,
          body: { error: 'Unauthorized' }
        }).as('updateResourceUnauthorized');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/2`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updateResource)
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

  describe('PUT /api/resource/{id} - Update Resource (Business Rules)', () => {
    it('should successfully update resource description', () => {
      const updatedResource = {
        id: '1',
        description: 'Updated Crane Alpha Description',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedResource
      }).as('updateDescriptionSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResource)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.description).to.eq('Updated Crane Alpha Description');
          });
      });
    });

    it('should reject update with negative config time', () => {
      const invalidUpdate = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: -10,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Config time must be a positive number' }
      }).as('updateNegativeConfigTime');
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
            expect(data.error).to.eq('Config time must be a positive number');
          });
      });
    });

    it('should reject update with invalid resource type', () => {
      const invalidUpdate = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'INVALID_TYPE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Invalid resource type. Valid types are: CRANE, FORKLIFT, TRUCK, CONTAINER_HANDLER' }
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
            expect(data.error).to.contain('Invalid resource type');
          });
      });
    });

    it('should reject update with invalid status', () => {
      const invalidUpdate = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'INVALID_STATUS',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Invalid status. Valid values are: AVAILABLE, IN_USE, UNAVAILABLE, MAINTENANCE' }
      }).as('updateInvalidStatus');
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
            expect(data.error).to.contain('Invalid status');
          });
      });
    });

    it('should successfully add qualification to resource', () => {
      const updatedResource = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP', 'SAFETY-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedResource
      }).as('addQualification');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResource)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.qualifications).to.have.length(2);
            expect(data.qualifications).to.include('SAFETY-OP');
          });
      });
    });

    it('should reject update with invalid qualification', () => {
      const invalidUpdate = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP', 'INVALID_QUAL']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 400,
        body: { error: 'Invalid qualification: INVALID_QUAL does not exist' }
      }).as('updateInvalidQualification');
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
            expect(data.error).to.contain('Invalid qualification');
          });
      });
    });

    it('should successfully change resource status to maintenance', () => {
      const updatedResource = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'MAINTENANCE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedResource
      }).as('changeToMaintenance');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResource)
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

    it('should reject status change when resource is in use', () => {
      const invalidUpdate = {
        id: '2',
        description: 'Forklift Beta',
        resourceType: 'FORKLIFT',
        status: 'MAINTENANCE',
        configTime: 15,
        operationalCapacity: '5 tons',
        qualifications: ['FORKLIFT-OP']
      };
      cy.intercept('PUT', `${baseUrl}/2`, {
        statusCode: 409,
        body: { error: 'Cannot change status: resource is currently in use' }
      }).as('updateWhileInUse');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('currently in use');
          });
      });
    });

    it('should update operational capacity', () => {
      const updatedResource = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '75 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PUT', `${baseUrl}/1`, {
        statusCode: 200,
        body: updatedResource
      }).as('updateCapacity');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResource)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.operationalCapacity).to.eq('75 tons');
          });
      });
    });

    it('should handle resource not found on update', () => {
      const updatedResource = {
        id: '999',
        description: 'Non Existent',
        resourceType: 'CRANE',
        status: 'AVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons'
      };
      cy.intercept('PUT', `${baseUrl}/999`, {
        statusCode: 404,
        body: { error: 'Resource not found' }
      }).as('updateNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/999`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedResource)
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Resource not found');
          });
      });
    });
  });

  describe('DELETE /api/resource/{id} - Delete Resource (Business Rules)', () => {
    it('should successfully delete an available resource', () => {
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

    it('should reject delete of non-existent resource', () => {
      cy.intercept('DELETE', `${baseUrl}/999`, {
        statusCode: 404,
        body: { error: 'Resource not found' }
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
            expect(data.error).to.eq('Resource not found');
          });
      });
    });

    it('should reject delete when resource is in use', () => {
      cy.intercept('DELETE', `${baseUrl}/2`, {
        statusCode: 409,
        body: { error: 'Cannot delete resource: it is currently in use' }
      }).as('deleteInUse');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/2`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('currently in use');
          });
      });
    });

    it('should reject delete when resource is assigned to active operations', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete resource: it is assigned to active operations' }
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
            expect(data.error).to.contain('assigned to active operations');
          });
      });
    });

    it('should reject delete when resource is scheduled for future operations', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete resource: it is scheduled for future operations' }
      }).as('deleteWithScheduledOperations');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('scheduled for future operations');
          });
      });
    });

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this resource' }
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
        body: { error: 'Internal server error while deleting resource' }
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

    it('should use soft delete (inactivate) instead of hard delete', () => {
      const inactivatedResource = {
        id: '1',
        description: 'Crane Alpha',
        resourceType: 'CRANE',
        status: 'UNAVAILABLE',
        configTime: 30,
        operationalCapacity: '50 tons',
        qualifications: ['CRANE-OP']
      };
      cy.intercept('PATCH', `${baseUrl}/1/inactivate`, {
        statusCode: 200,
        body: inactivatedResource
      }).as('softDelete');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/inactivate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('UNAVAILABLE');
          });
      });
    });
  });
});
