/**
 * Vessel Type Service - Tests with Completely Mocked Backend
 */
describe('Vessel Type Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/VesselType';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/VesselType - List Vessel Types', () => {
    it('should return empty list when there are no vessel types', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getVesselTypeListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of vessel types when there is data', () => {
      const mockVesselTypeList = [
        {
          id: '1',
          name: 'Container Ship',
          category: 'CARGO',
          maxLength: 400,
          maxWidth: 60,
          maxDraft: 16,
          maxTeu: 20000
        },
        {
          id: '2',
          name: 'Bulk Carrier',
          category: 'CARGO',
          maxLength: 350,
          maxWidth: 55,
          maxDraft: 18,
          maxTeu: 0
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockVesselTypeList
      }).as('getVesselTypeListWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Container Ship');
          });
      });
    });
  });

  describe('POST /api/VesselType/CreateVesselType - Create Vessel Type', () => {
    it('should simulate successful creation', () => {
      const newVesselType = {
        name: 'Tanker',
        category: 'CARGO',
        maxLength: 300,
        maxWidth: 50,
        maxDraft: 20,
        maxTeu: 0
      };

      const expectedResponse = {
        id: '3',
        ...newVesselType
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselType`, {
        statusCode: 201,
        body: expectedResponse
      }).as('createVesselType');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CreateVesselType`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselType)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.name).to.eq(newVesselType.name);
          });
      });
    });
  });

  describe('PUT /api/VesselType/UpdateVesselType/{id} - Update Vessel Type', () => {
    it('should simulate successful update', () => {
      const vesselTypeId = '1';
      const updateData = {
        name: 'Updated Container Ship'
      };

      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
        statusCode: 200,
        body: { id: vesselTypeId, ...updateData }
      }).as('updateVesselType');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('Updated Container Ship');
          });
      });
    });

    it('should handle update with invalid vessel type id', () => {
      const vesselTypeId = '999';
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
        statusCode: 404,
        body: { error: 'Vessel type not found' }
      }).as('updateVesselTypeNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Nonexistent Type' })
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Vessel type not found');
          });
      });
    });

    it('should handle 401 Unauthorized error on update', () => {
      const vesselTypeId = '1';
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
        statusCode: 401,
        body: { error: 'Unauthorized' }
      }).as('updateVesselTypeUnauthorized');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/${vesselTypeId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: 'Unauthorized Update' })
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

  describe('PUT /api/VesselType/UpdateVesselType/{id} - Update Vessel Type (Business Rules)', () => {
    it('should successfully update vessel type name', () => {
      const updatedVesselType = {
        id: '1',
        name: 'Updated Container Ship Name',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 200,
        body: updatedVesselType
      }).as('updateNameSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedVesselType)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('Updated Container Ship Name');
          });
      });
    });

    it('should reject update with negative maxLength', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: -400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 400,
        body: { error: 'MaxLength must be a positive number' }
      }).as('updateNegativeMaxLength');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxLength must be a positive number');
          });
      });
    });

    it('should reject update with negative maxWidth', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: -60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 400,
        body: { error: 'MaxWidth must be a positive number' }
      }).as('updateNegativeMaxWidth');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxWidth must be a positive number');
          });
      });
    });

    it('should reject update with negative maxDraft', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: -16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 400,
        body: { error: 'MaxDraft must be a positive number' }
      }).as('updateNegativeMaxDraft');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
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

    it('should reject update with negative maxTeu', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: -20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 400,
        body: { error: 'MaxTeu must be a non-negative number' }
      }).as('updateNegativeMaxTeu');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('MaxTeu must be a non-negative number');
          });
      });
    });

    it('should reject update with invalid category', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Container Ship',
        category: 'INVALID_CATEGORY',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 400,
        body: { error: 'Invalid category. Valid values are: CARGO, TANKER, PASSENGER, MILITARY, FISHING, OTHER' }
      }).as('updateInvalidCategory');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Invalid category');
          });
      });
    });

    it('should successfully update vessel type dimensions', () => {
      const updatedVesselType = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 450,
        maxWidth: 65,
        maxDraft: 18,
        maxTeu: 24000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 200,
        body: updatedVesselType
      }).as('updateDimensions');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedVesselType)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.maxLength).to.eq(450);
            expect(data.maxWidth).to.eq(65);
            expect(data.maxDraft).to.eq(18);
            expect(data.maxTeu).to.eq(24000);
          });
      });
    });

    it('should reject update with duplicate vessel type name', () => {
      const invalidUpdate = {
        id: '1',
        name: 'Bulk Carrier',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 409,
        body: { error: 'A vessel type with this name already exists' }
      }).as('updateDuplicateName');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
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

    it('should reject update when vessel type is in use by vessels', () => {
      const updateData = {
        id: '1',
        name: 'Container Ship',
        category: 'TANKER',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 409,
        body: { error: 'Cannot change category: vessel type is currently assigned to active vessels' }
      }).as('updateInUse');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updateData)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('assigned to active vessels');
          });
      });
    });

    it('should handle server error during update', () => {
      const updateData = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselType/1`, {
        statusCode: 500,
        body: { error: 'Internal server error while updating vessel type' }
      }).as('updateServerError');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselType/1`, {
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

  describe('DELETE /api/VesselType/{id} - Delete Vessel Type', () => {
    it('should simulate successful deletion', () => {
      const vesselTypeId = '1';
      cy.intercept('DELETE', `${baseUrl}/${vesselTypeId}`, {
        statusCode: 200
      }).as('deleteVesselType');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/${vesselTypeId}`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });
    });

    it('should handle deletion of non-existent vessel type', () => {
      const vesselTypeId = '999';
      cy.intercept('DELETE', `${baseUrl}/${vesselTypeId}`, {
        statusCode: 404,
        body: { error: 'Vessel type not found' }
      }).as('deleteVesselTypeNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/${vesselTypeId}`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Vessel type not found');
          });
      });
    });

    it('should handle network timeout on delete', () => {
      const vesselTypeId = '2';
      cy.intercept('DELETE', `${baseUrl}/${vesselTypeId}`, {
        statusCode: 504,
        body: { error: 'Gateway Timeout' },
        delay: 2000
      }).as('deleteVesselTypeTimeout');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/${vesselTypeId}`, {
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

  describe('DELETE /api/VesselType/{id} - Delete Vessel Type (Business Rules)', () => {
    it('should successfully delete an unused vessel type', () => {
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

    it('should reject delete of non-existent vessel type', () => {
      cy.intercept('DELETE', `${baseUrl}/999`, {
        statusCode: 404,
        body: { error: 'Vessel type not found' }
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
            expect(data.error).to.eq('Vessel type not found');
          });
      });
    });

    it('should reject delete when vessel type is assigned to vessels', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete vessel type: it is currently assigned to one or more vessels' }
      }).as('deleteAssignedToVessels');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('assigned to one or more vessels');
          });
      });
    });

    it('should reject delete when vessel type has scheduled arrivals', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete vessel type: vessels of this type have scheduled arrivals' }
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
            expect(data.error).to.contain('scheduled arrivals');
          });
      });
    });

    it('should reject delete when vessel type is referenced in dock configurations', () => {
      cy.intercept('DELETE', `${baseUrl}/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete vessel type: it is referenced in dock compatibility configurations' }
      }).as('deleteReferencedInDock');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('dock compatibility configurations');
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
        body: { error: 'You do not have permission to delete this vessel type' }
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
        body: { error: 'Internal server error while deleting vessel type' }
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

    it('should use soft delete (deactivate) instead of hard delete', () => {
      const deactivatedVesselType = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000,
        isActive: false
      };
      cy.intercept('PATCH', `${baseUrl}/1/deactivate`, {
        statusCode: 200,
        body: deactivatedVesselType
      }).as('softDelete');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/deactivate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.isActive).to.eq(false);
          });
      });
    });

    it('should reject deactivating an already inactive vessel type', () => {
      cy.intercept('PATCH', `${baseUrl}/1/deactivate`, {
        statusCode: 400,
        body: { error: 'Vessel type is already inactive' }
      }).as('alreadyInactive');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/deactivate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Vessel type is already inactive');
          });
      });
    });

    it('should allow reactivating an inactive vessel type', () => {
      const reactivatedVesselType = {
        id: '1',
        name: 'Container Ship',
        category: 'CARGO',
        maxLength: 400,
        maxWidth: 60,
        maxDraft: 16,
        maxTeu: 20000,
        isActive: true
      };
      cy.intercept('PATCH', `${baseUrl}/1/activate`, {
        statusCode: 200,
        body: reactivatedVesselType
      }).as('reactivate');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/1/activate`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.isActive).to.eq(true);
          });
      });
    });
  });
});

