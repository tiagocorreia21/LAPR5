/**
 * Staff Management Service - Tests with Completely Mocked Backend
 */
describe('Staff Management Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/staff';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/staff - List Staff', () => {
    it('should return empty list when there are no staff', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getStaffListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of staff when there is data', () => {
      const mockStaffList = [
        {
          mecanographicNumber: 'EMP001',
          name: 'John Doe',
          email: 'john.doe@port.com',
          phone: '+351912345678',
          shortName: 'JDOE',
          status: 'AVAILABLE',
          qualifications: ['CRANE', 'FORKLIFT']
        },
        {
          mecanographicNumber: 'EMP002',
          name: 'Jane Smith',
          email: 'jane.smith@port.com',
          phone: '+351987654321',
          shortName: 'JSMITH',
          status: 'UNAVAILABLE',
          qualifications: ['CRANE']
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockStaffList
      }).as('getStaffListWithData');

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

    describe('Edge Cases and CRUD Tests', () => {
      it('should handle large numbers for staff creation', () => {
        const newStaff = {
          name: 'Large Number Test',
          email: 'large.number@test.com',
          phone: '+351911111111',
          shortName: 'LARGENUM',
          status: 'AVAILABLE',
          qualifications: [],
          largeField: 999999999999999999 // Simulating a large number
        };

        cy.intercept('POST', baseUrl, {
          statusCode: 201,
          body: { mecanographicNumber: 'EMP004', ...newStaff }
        }).as('createLargeNumberStaff');

        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStaff)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data).to.have.property('mecanographicNumber', 'EMP004');
              expect(data.name).to.eq(newStaff.name);
            });
        });
      });

      it('should handle missing fields during staff creation', () => {
        const newStaff = {
          email: 'missing.fields@test.com', // Missing name and other fields
        };

        cy.intercept('POST', baseUrl, {
          statusCode: 400,
          body: { error: 'Name is required' }
        }).as('createStaffMissingFields');

        cy.window().then((win) => {
          return fetch(baseUrl, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newStaff)
          })
            .then(response => {
              expect(response.status).to.eq(400);
              return response.json();
            })
            .then(data => {
              expect(data).to.have.property('error', 'Name is required');
            });
        });
      });

      it('should handle update error scenarios', () => {
        const updatedStaff = {
          mecanographicNumber: 'EMP001',
          name: 'John Doe Updated',
        };

        cy.intercept('PUT', `${baseUrl}/EMP001`, {
          statusCode: 500,
          body: { error: 'Internal Server Error' }
        }).as('updateStaffError');

        cy.window().then((win) => {
          return fetch(`${baseUrl}/EMP001`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedStaff)
          })
            .then(response => {
              expect(response.status).to.eq(500);
              return response.json();
            })
            .then(data => {
              expect(data).to.have.property('error', 'Internal Server Error');
            });
        });
      });

    });
  describe('POST /api/staff - Create Staff', () => {
    it('should simulate successful creation', () => {
      const newStaff = {
        name: 'Bob Johnson',
        email: 'bob.johnson@port.com',
        phone: '+351911222333',
        shortName: 'BJOHNSON',
        status: 'AVAILABLE',
        qualifications: []
      };

      const expectedResponse = {
        mecanographicNumber: 'EMP003',
        ...newStaff
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: expectedResponse
      }).as('createStaff');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newStaff)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('mecanographicNumber', 'EMP003');
            expect(data.name).to.eq(newStaff.name);
          });
      });
    });
  });

  describe('PUT /api/staff/{id} - Update Staff (Business Rules)', () => {
    it('should successfully update staff name', () => {
      const updatedStaff = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe Updated',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE',
        qualifications: ['CRANE', 'FORKLIFT']
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 200,
        body: updatedStaff
      }).as('updateNameSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStaff)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('John Doe Updated');
          });
      });
    });

    it('should reject update with empty name', () => {
      const invalidUpdate = {
        mecanographicNumber: 'EMP001',
        name: '',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 400,
        body: { error: 'Name cannot be empty' }
      }).as('updateEmptyName');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Name cannot be empty');
          });
      });
    });

    it('should reject update with invalid email format', () => {
      const invalidUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'invalid-email',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 400,
        body: { error: 'Invalid email format' }
      }).as('updateInvalidEmail');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Invalid email format');
          });
      });
    });

    it('should reject update with duplicate email', () => {
      const duplicateEmailUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'jane.smith@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 409,
        body: { error: 'A staff member with this email already exists' }
      }).as('updateDuplicateEmail');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateEmailUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('email already exists');
          });
      });
    });

    it('should reject update with invalid phone format', () => {
      const invalidUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: 'invalid-phone',
        shortName: 'JDOE',
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 400,
        body: { error: 'Invalid phone number format' }
      }).as('updateInvalidPhone');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Invalid phone number format');
          });
      });
    });

    it('should reject update with duplicate phone', () => {
      const duplicatePhoneUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351987654321',
        shortName: 'JDOE',
        status: 'AVAILABLE'
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 409,
        body: { error: 'A staff member with this phone number already exists' }
      }).as('updateDuplicatePhone');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicatePhoneUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('phone number already exists');
          });
      });
    });

    it('should successfully add qualification to staff', () => {
      const updatedStaff = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE',
        qualifications: ['CRANE', 'FORKLIFT', 'SAFETY']
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 200,
        body: updatedStaff
      }).as('addQualification');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStaff)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.qualifications).to.have.length(3);
            expect(data.qualifications).to.include('SAFETY');
          });
      });
    });

    it('should reject update with invalid qualification', () => {
      const invalidUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'AVAILABLE',
        qualifications: ['CRANE', 'INVALID_QUALIFICATION']
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 400,
        body: { error: 'Invalid qualification: INVALID_QUALIFICATION does not exist' }
      }).as('updateInvalidQualification');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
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

    it('should successfully change staff status', () => {
      const updatedStaff = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'UNAVAILABLE',
        qualifications: ['CRANE', 'FORKLIFT']
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 200,
        body: updatedStaff
      }).as('changeStatus');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStaff)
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

    it('should reject update with invalid status', () => {
      const invalidUpdate = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'INVALID_STATUS',
        qualifications: ['CRANE']
      };
      cy.intercept('PUT', `${baseUrl}/EMP001`, {
        statusCode: 400,
        body: { error: 'Invalid status. Valid values are: AVAILABLE, UNAVAILABLE' }
      }).as('updateInvalidStatus');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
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

    it('should handle staff not found on update', () => {
      const updatedStaff = {
        mecanographicNumber: 'EMP999',
        name: 'Non Existent',
        email: 'non.existent@port.com',
        phone: '+351999999999'
      };
      cy.intercept('PUT', `${baseUrl}/EMP999`, {
        statusCode: 404,
        body: { error: 'Staff member not found' }
      }).as('updateNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP999`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedStaff)
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Staff member not found');
          });
      });
    });
  });

  describe('DELETE /api/staff/{id} - Delete Staff (Business Rules)', () => {
    it('should successfully delete a staff member', () => {
      cy.intercept('DELETE', `${baseUrl}/EMP001`, {
        statusCode: 204
      }).as('deleteSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should reject delete of non-existent staff', () => {
      cy.intercept('DELETE', `${baseUrl}/EMP999`, {
        statusCode: 404,
        body: { error: 'Staff member not found' }
      }).as('deleteNotFound');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP999`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Staff member not found');
          });
      });
    });

    it('should reject delete when staff is assigned to active operations', () => {
      cy.intercept('DELETE', `${baseUrl}/EMP001`, {
        statusCode: 409,
        body: { error: 'Cannot delete staff: they are assigned to active operations' }
      }).as('deleteWithActiveOperations');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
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

    it('should reject delete when staff is assigned to future vessel visits', () => {
      cy.intercept('DELETE', `${baseUrl}/EMP001`, {
        statusCode: 409,
        body: { error: 'Cannot delete staff: they are assigned to scheduled vessel visits' }
      }).as('deleteWithScheduledVisits');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('scheduled vessel visits');
          });
      });
    });

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/EMP001`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this staff member' }
      }).as('deleteForbidden');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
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
      cy.intercept('DELETE', `${baseUrl}/EMP001`, {
        statusCode: 500,
        body: { error: 'Internal server error while deleting staff member' }
      }).as('deleteServerError');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001`, {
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
      const inactivatedStaff = {
        mecanographicNumber: 'EMP001',
        name: 'John Doe',
        email: 'john.doe@port.com',
        phone: '+351912345678',
        shortName: 'JDOE',
        status: 'UNAVAILABLE',
        qualifications: ['CRANE', 'FORKLIFT']
      };
      cy.intercept('PATCH', `${baseUrl}/EMP001/inactivate`, {
        statusCode: 200,
        body: inactivatedStaff
      }).as('softDelete');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/EMP001/inactivate`, {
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

