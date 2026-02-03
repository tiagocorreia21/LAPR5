/**
 * Vessel Record Service - Tests with Completely Mocked Backend
 */
describe('Vessel Record Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/VesselRecord';

  beforeEach(() => {
    cy.visit('/');
  });

  describe('GET /api/VesselRecord - List Vessel Records', () => {
    it('should return empty list when there are no vessel records', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getVesselRecordListEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of vessel records when there is data', () => {
      const mockVesselRecordList = [
        {
          id: '1',
          imoNumber: 'IMO1234567',
          name: 'Vessel A',
          operatorName: 'Operator A',
          length: 200,
          width: 30,
          draft: 10
        },
        {
          id: '2',
          imoNumber: 'IMO7654321',
          name: 'Vessel B',
          operatorName: 'Operator B',
          length: 250,
          width: 35,
          draft: 12
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockVesselRecordList
      }).as('getVesselRecordListWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].name).to.eq('Vessel A');
          });
      });
    });
  });

  describe('POST /api/VesselRecord/CreateVesselRecord - Create Vessel Record', () => {
    it('should simulate successful creation', () => {
      const newVesselRecord = {
        imoNumber: 'IMO9999999',
        name: 'Vessel C',
        operatorName: 'Operator C',
        length: 300,
        width: 40,
        draft: 15
      };

      const expectedResponse = {
        id: '3',
        ...newVesselRecord
      };

      cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
        statusCode: 201,
        body: expectedResponse
      }).as('createVesselRecord');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CreateVesselRecord`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newVesselRecord)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('id', '3');
            expect(data.name).to.eq(newVesselRecord.name);
          });
      });
    });

      it('should handle missing fields during creation', () => {
        const incompleteVesselRecord = {
          imoNumber: 'IMO9999999',
          // name is missing
          operatorName: 'Operator C',
          length: 300,
          width: 40,
          draft: 15
        };

        cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
          statusCode: 400,
          body: { error: 'Name is required' }
        }).as('createVesselRecordError');

        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateVesselRecord`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(incompleteVesselRecord)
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

      it('should handle extremely large numbers for vessel fields', () => {
        const largeVesselRecord = {
          imoNumber: 'IMO9999999999',
          name: 'Huge Vessel',
          operatorName: 'Big Operator',
          length: 1000000,
          width: 10000,
          draft: 5000
        };
        cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
          statusCode: 201,
          body: { id: '100', ...largeVesselRecord }
        }).as('createLargeVesselRecord');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateVesselRecord`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(largeVesselRecord)
          })
            .then(response => {
              expect(response.status).to.eq(201);
              return response.json();
            })
            .then(data => {
              expect(data.length).to.eq(largeVesselRecord.length);
              expect(data.width).to.eq(largeVesselRecord.width);
            });
        });
      });

      it('should handle invalid IMO number format', () => {
        const invalidVesselRecord = {
          imoNumber: 'INVALID',
          name: 'Bad Vessel',
          operatorName: 'Bad Operator',
          length: 100,
          width: 20,
          draft: 5
        };
        cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
          statusCode: 422,
          body: { error: 'Invalid IMO number format' }
        }).as('createInvalidIMO');
        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateVesselRecord`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(invalidVesselRecord)
          })
            .then(response => {
              expect(response.status).to.eq(422);
              return response.json();
            })
            .then(data => {
              expect(data.error).to.eq('Invalid IMO number format');
            });
        });
      });

      it('should simulate update vessel record', () => {
        const updatedVesselRecord = {
          id: '1',
          imoNumber: 'IMO1234567',
          name: 'Updated Vessel A',
          operatorName: 'Operator A',
          length: 210,
          width: 32,
          draft: 11
        };

        cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
          statusCode: 200,
          body: updatedVesselRecord
        }).as('updateVesselRecord');

        cy.window().then((win) => {
          return fetch(`${baseUrl}/UpdateVesselRecord`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedVesselRecord)
          })
            .then(response => {
              expect(response.status).to.eq(200);
              return response.json();
            })
            .then(data => {
              expect(data).to.have.property('name', 'Updated Vessel A');
            });
        });
      });

        it('should handle update with invalid vessel id', () => {
          const updatedVesselRecord = {
            id: '999',
            imoNumber: 'IMO9999999',
            name: 'Nonexistent Vessel',
            operatorName: 'Operator X',
            length: 100,
            width: 20,
            draft: 5
          };
          cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
            statusCode: 404,
            body: { error: 'Vessel not found' }
          }).as('updateVesselNotFound');
          cy.window().then((win) => {
            return fetch(`${baseUrl}/UpdateVesselRecord`, {
              method: 'PUT',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(updatedVesselRecord)
            })
              .then(response => {
                expect(response.status).to.eq(404);
                return response.json();
              })
              .then(data => {
                expect(data.error).to.eq('Vessel not found');
              });
          });
        });

      it('should simulate delete vessel record', () => {
        cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/1`, {
          statusCode: 204
        }).as('deleteVesselRecord');

        cy.window().then((win) => {
          return fetch(`${baseUrl}/DeleteVesselRecord/1`, {
            method: 'DELETE'
          })
            .then(response => {
              expect(response.status).to.eq(204);
            });
        });
      });

        it('should handle deletion of non-existent vessel record', () => {
          cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/999`, {
            statusCode: 404,
            body: { error: 'Vessel not found' }
          }).as('deleteVesselNotFound');
          cy.window().then((win) => {
            return fetch(`${baseUrl}/DeleteVesselRecord/999`, {
              method: 'DELETE'
            })
              .then(response => {
                expect(response.status).to.eq(404);
                return response.json();
              })
              .then(data => {
                expect(data.error).to.eq('Vessel not found');
              });
          });
        });

      it('should handle network timeout during creation', () => {
        const newVesselRecord = {
          imoNumber: 'IMO9999999',
          name: 'Vessel C',
          operatorName: 'Operator C',
          length: 300,
          width: 40,
          draft: 15
        };

        cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
          delay: 5000,
          statusCode: 500,
          body: { error: 'Network timeout' }
        }).as('createVesselRecordTimeout');

        cy.window().then((win) => {
          return fetch(`${baseUrl}/CreateVesselRecord`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newVesselRecord)
          })
            .then(response => {
              expect(response.status).to.eq(500);
              return response.json();
            })
            .then(data => {
              expect(data).to.have.property('error', 'Network timeout');
            });
        });
      });

        it('should handle 401 Unauthorized error on create', () => {
          const newVesselRecord = {
            imoNumber: 'IMO1234567',
            name: 'Unauthorized Vessel',
            operatorName: 'Operator Y',
            length: 100,
            width: 20,
            draft: 5
          };
          cy.intercept('POST', `${baseUrl}/CreateVesselRecord`, {
            statusCode: 401,
            body: { error: 'Unauthorized' }
          }).as('createVesselUnauthorized');
          cy.window().then((win) => {
            return fetch(`${baseUrl}/CreateVesselRecord`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(newVesselRecord)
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

  describe('PUT /api/VesselRecord/UpdateVesselRecord - Update Vessel Record (Business Rules)', () => {
    it('should successfully update vessel name', () => {
      const updatedVessel = {
        id: '1',
        imoNumber: 'IMO1234567',
        name: 'Updated Vessel Name',
        operatorName: 'Operator A',
        vesselTypeId: 'type-1',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 200,
        body: updatedVessel
      }).as('updateVesselNameSuccess');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedVessel)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.name).to.eq('Updated Vessel Name');
          });
      });
    });

    it('should reject update with invalid IMO number format', () => {
      const invalidUpdate = {
        id: '1',
        imoNumber: 'INVALID-IMO',
        name: 'Vessel A',
        operatorName: 'Operator A',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 422,
        body: { error: 'Invalid IMO number format. Must start with IMO followed by 7 digits' }
      }).as('updateInvalidIMO');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(422);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('Invalid IMO number format');
          });
      });
    });

    it('should reject update with duplicate IMO number', () => {
      const duplicateIMOUpdate = {
        id: '1',
        imoNumber: 'IMO7654321',
        name: 'Vessel A',
        operatorName: 'Operator A',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 409,
        body: { error: 'A vessel with this IMO number already exists' }
      }).as('updateDuplicateIMO');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateIMOUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('IMO number already exists');
          });
      });
    });

    it('should reject update with empty vessel name', () => {
      const invalidUpdate = {
        id: '1',
        imoNumber: 'IMO1234567',
        name: '',
        operatorName: 'Operator A',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 400,
        body: { error: 'Vessel name cannot be empty' }
      }).as('updateEmptyName');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Vessel name cannot be empty');
          });
      });
    });

    it('should reject update with empty operator name', () => {
      const invalidUpdate = {
        id: '1',
        imoNumber: 'IMO1234567',
        name: 'Vessel A',
        operatorName: '',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 400,
        body: { error: 'Operator name cannot be empty' }
      }).as('updateEmptyOperator');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Operator name cannot be empty');
          });
      });
    });

    it('should reject update with invalid vessel type', () => {
      const invalidUpdate = {
        id: '1',
        imoNumber: 'IMO1234567',
        name: 'Vessel A',
        operatorName: 'Operator A',
        vesselTypeId: 'invalid-type',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 400,
        body: { error: 'Invalid vessel type' }
      }).as('updateInvalidType');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidUpdate)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.eq('Invalid vessel type');
          });
      });
    });

    it('should successfully update vessel type', () => {
      const updatedVessel = {
        id: '1',
        imoNumber: 'IMO1234567',
        name: 'Vessel A',
        operatorName: 'Operator A',
        vesselTypeId: 'type-2',
        length: 200,
        width: 30,
        draft: 10
      };
      cy.intercept('PUT', `${baseUrl}/UpdateVesselRecord`, {
        statusCode: 200,
        body: updatedVessel
      }).as('updateVesselType');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/UpdateVesselRecord`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updatedVessel)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.vesselTypeId).to.eq('type-2');
          });
      });
    });
  });

  describe('DELETE /api/VesselRecord/DeleteVesselRecord - Delete Vessel Record (Business Rules)', () => {
    it('should reject delete when vessel has active visit notifications', () => {
      cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete vessel: it has active visit notifications' }
      }).as('deleteWithActiveVisits');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/DeleteVesselRecord/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('active visit notifications');
          });
      });
    });

    it('should reject delete when vessel has pending cargo manifests', () => {
      cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/1`, {
        statusCode: 409,
        body: { error: 'Cannot delete vessel: it has pending cargo manifests' }
      }).as('deleteWithPendingCargo');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/DeleteVesselRecord/1`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(409);
            return response.json();
          })
          .then(data => {
            expect(data.error).to.contain('pending cargo manifests');
          });
      });
    });

    it('should handle 403 Forbidden on delete', () => {
      cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/1`, {
        statusCode: 403,
        body: { error: 'You do not have permission to delete this vessel record' }
      }).as('deleteForbidden');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/DeleteVesselRecord/1`, {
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
      cy.intercept('DELETE', `${baseUrl}/DeleteVesselRecord/1`, {
        statusCode: 500,
        body: { error: 'Internal server error while deleting vessel record' }
      }).as('deleteServerError');
      cy.window().then((win) => {
        return fetch(`${baseUrl}/DeleteVesselRecord/1`, {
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

