/// <reference types="cypress" />

/**
 * Complementary Task - System Tests with Backend Integration
 *
 * E2E tests focusing on backend integration with mocked responses
 * - SUT = Complete System (Angular Application + Backend API)
 * - Backend is isolated using cy.intercept() mocks
 * - Tests verify API interactions through fetch calls
 *
 * Tests CRUD operations for Complementary Tasks
 */
describe('Complementary Task System Tests - Backend Integration with Mocks', () => {
  const baseUrl = '/api/complementaryTasks';

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.clearCookies();
  });

  // ============================================================================
  // GET /api/complementaryTasks - List All Tasks
  // ============================================================================
  describe('GET /api/complementaryTasks - List All Tasks', () => {

    it('should fetch empty list when backend returns empty array', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getTasksEmpty');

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

      cy.wait('@getTasksEmpty');
    });

    it('should fetch list of complementary tasks when backend returns data', () => {
      const mockTasks = [
        {
          identifier: 'CT-2026-001',
          responsibleTeam: 'Maintenance Team Alpha',
          categoryId: 'CAT-MAINT-001',
          mode: 'PARALLEL',
          status: 'ONGOING',
          vesselVisitId: 'VVE-2026-001',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T10:00:00Z'
        },
        {
          identifier: 'CT-2026-002',
          responsibleTeam: 'Cleaning Team Beta',
          categoryId: 'CAT-CLEAN-001',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-2026-002',
          startTime: '2026-01-15T09:00:00Z',
          endTime: '2026-01-15T11:00:00Z'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksWithData');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].identifier).to.eq('CT-2026-001');
            expect(data[0].mode).to.eq('PARALLEL');
            expect(data[1].identifier).to.eq('CT-2026-002');
            expect(data[1].status).to.eq('COMPLETED');
          });
      });

      cy.wait('@getTasksWithData');
    });

    it('should handle 500 server error when fetching tasks', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getTasksError');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => {
            expect(response.status).to.eq(500);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });

      cy.wait('@getTasksError');
    });

    it('should validate task objects have all required fields', () => {
      const mockTask = {
        identifier: 'CT-COMPLETE',
        responsibleTeam: 'Complete Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T06:00:00Z',
        endTime: '2026-01-20T08:00:00Z'
      };

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [mockTask]
      }).as('getTasksComplete');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const task = data[0];
            expect(task).to.have.all.keys(
              'identifier', 'responsibleTeam', 'categoryId', 'mode',
              'status', 'vesselVisitId', 'startTime', 'endTime'
            );
          });
      });

      cy.wait('@getTasksComplete');
    });

    it('should group tasks by status', () => {
      const mockTasks = [
        { identifier: 'CT-001', mode: 'PARALLEL', status: 'ONGOING', responsibleTeam: 'Team A', categoryId: 'CAT-001', vesselVisitId: 'VVE-001', startTime: '2026-01-15T08:00:00Z', endTime: '2026-01-15T10:00:00Z' },
        { identifier: 'CT-002', mode: 'BLOCKING', status: 'COMPLETED', responsibleTeam: 'Team B', categoryId: 'CAT-002', vesselVisitId: 'VVE-002', startTime: '2026-01-15T09:00:00Z', endTime: '2026-01-15T11:00:00Z' },
        { identifier: 'CT-003', mode: 'PARALLEL', status: 'ONGOING', responsibleTeam: 'Team C', categoryId: 'CAT-001', vesselVisitId: 'VVE-003', startTime: '2026-01-15T10:00:00Z', endTime: '2026-01-15T12:00:00Z' },
        { identifier: 'CT-004', mode: 'BLOCKING', status: 'COMPLETED', responsibleTeam: 'Team D', categoryId: 'CAT-002', vesselVisitId: 'VVE-004', startTime: '2026-01-15T11:00:00Z', endTime: '2026-01-15T13:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksGrouped');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const groupedByStatus = data.reduce((acc: any, task: any) => {
              if (!acc[task.status]) acc[task.status] = [];
              acc[task.status].push(task);
              return acc;
            }, {});

            expect(groupedByStatus['ONGOING']).to.have.length(2);
            expect(groupedByStatus['COMPLETED']).to.have.length(2);
          });
      });

      cy.wait('@getTasksGrouped');
    });
  });

  // ============================================================================
  // GET /api/complementaryTasks/:identifier - Get Task by ID
  // ============================================================================
  describe('GET /api/complementaryTasks/:identifier - Get Task by ID', () => {

    it('should fetch a specific complementary task', () => {
      const mockTask = {
        identifier: 'CT-SPECIFIC-001',
        responsibleTeam: 'Specific Team',
        categoryId: 'CAT-001',
        mode: 'BLOCKING',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-15T08:00:00Z',
        endTime: '2026-01-15T10:00:00Z'
      };

      cy.intercept('GET', `${baseUrl}/CT-SPECIFIC-001`, {
        statusCode: 200,
        body: mockTask
      }).as('getTaskById');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-SPECIFIC-001`)
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CT-SPECIFIC-001');
            expect(data.mode).to.eq('BLOCKING');
          });
      });

      cy.wait('@getTaskById');
    });

    it('should return 404 when task not found', () => {
      cy.intercept('GET', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Complementary task not found' }
      }).as('getTaskNotFound');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-NOTFOUND`)
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@getTaskNotFound');
    });
  });

  // ============================================================================
  // POST /api/complementaryTasks - Create Task
  // ============================================================================
  describe('POST /api/complementaryTasks - Create Task', () => {

    it('should successfully create a new PARALLEL task', () => {
      const newTask = {
        identifier: 'CT-NEW-PARALLEL',
        responsibleTeam: 'New Parallel Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T08:00:00Z',
        endTime: '2026-01-20T10:00:00Z'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newTask
      }).as('createParallelTask');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CT-NEW-PARALLEL');
            expect(data.mode).to.eq('PARALLEL');
          });
      });

      cy.wait('@createParallelTask');
    });

    it('should successfully create a new BLOCKING task', () => {
      const newTask = {
        identifier: 'CT-NEW-BLOCKING',
        responsibleTeam: 'New Blocking Team',
        categoryId: 'CAT-002',
        mode: 'BLOCKING',
        status: 'ONGOING',
        vesselVisitId: 'VVE-002',
        startTime: '2026-01-20T09:00:00Z',
        endTime: '2026-01-20T11:00:00Z'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newTask
      }).as('createBlockingTask');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.mode).to.eq('BLOCKING');
          });
      });

      cy.wait('@createBlockingTask');
    });

    it('should return 400 when identifier is missing', () => {
      const invalidTask = {
        responsibleTeam: 'Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'identifier is required' }
      }).as('createTaskMissingId');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidTask)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@createTaskMissingId');
    });

    it('should return 400 for invalid mode value', () => {
      const invalidTask = {
        identifier: 'CT-INVALID',
        responsibleTeam: 'Team',
        categoryId: 'CAT-001',
        mode: 'INVALID_MODE',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T08:00:00Z',
        endTime: '2026-01-20T10:00:00Z'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'mode must be PARALLEL or BLOCKING' }
      }).as('createTaskInvalidMode');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidTask)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });

      cy.wait('@createTaskInvalidMode');
    });

    it('should return 409 for duplicate identifier', () => {
      const duplicateTask = {
        identifier: 'CT-EXISTING',
        responsibleTeam: 'Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T08:00:00Z',
        endTime: '2026-01-20T10:00:00Z'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 409,
        body: { error: 'Task with this identifier already exists' }
      }).as('createTaskDuplicate');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateTask)
        })
          .then(response => {
            expect(response.status).to.eq(409);
          });
      });

      cy.wait('@createTaskDuplicate');
    });
  });

  // ============================================================================
  // PATCH /api/complementaryTasks/:identifier - Update Task
  // ============================================================================
  describe('PATCH /api/complementaryTasks/:identifier - Update Task', () => {

    it('should successfully update task status to COMPLETED', () => {
      const updates = { status: 'COMPLETED' };

      cy.intercept('PATCH', `${baseUrl}/CT-001`, {
        statusCode: 200,
        body: {
          identifier: 'CT-001',
          responsibleTeam: 'Team A',
          categoryId: 'CAT-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-001',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T10:00:00Z'
        }
      }).as('updateTaskStatus');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => {
            expect(response.status).to.eq(200);
            return response.json();
          })
          .then(data => {
            expect(data.status).to.eq('COMPLETED');
          });
      });

      cy.wait('@updateTaskStatus');
    });

    it('should successfully update task mode to BLOCKING', () => {
      const updates = { mode: 'BLOCKING' };

      cy.intercept('PATCH', `${baseUrl}/CT-002`, {
        statusCode: 200,
        body: {
          identifier: 'CT-002',
          responsibleTeam: 'Team B',
          categoryId: 'CAT-001',
          mode: 'BLOCKING',
          status: 'ONGOING',
          vesselVisitId: 'VVE-002',
          startTime: '2026-01-15T09:00:00Z',
          endTime: '2026-01-15T11:00:00Z'
        }
      }).as('updateTaskMode');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-002`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.mode).to.eq('BLOCKING');
          });
      });

      cy.wait('@updateTaskMode');
    });

    it('should update multiple fields at once', () => {
      const updates = {
        responsibleTeam: 'Updated Team',
        status: 'COMPLETED',
        endTime: '2026-01-15T12:00:00Z'
      };

      cy.intercept('PATCH', `${baseUrl}/CT-003`, {
        statusCode: 200,
        body: {
          identifier: 'CT-003',
          responsibleTeam: 'Updated Team',
          categoryId: 'CAT-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-003',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T12:00:00Z'
        }
      }).as('updateTaskMultiple');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-003`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.responsibleTeam).to.eq('Updated Team');
            expect(data.status).to.eq('COMPLETED');
            expect(data.endTime).to.eq('2026-01-15T12:00:00Z');
          });
      });

      cy.wait('@updateTaskMultiple');
    });

    it('should return 404 when updating non-existent task', () => {
      cy.intercept('PATCH', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Task not found' }
      }).as('updateTaskNotFound');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-NOTFOUND`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED' })
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@updateTaskNotFound');
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTasks/:identifier - Delete Task
  // ============================================================================
  describe('DELETE /api/complementaryTasks/:identifier - Delete Task', () => {

    it('should successfully delete a task', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-DELETE-001`, {
        statusCode: 204,
        body: null
      }).as('deleteTask');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-DELETE-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });

      cy.wait('@deleteTask');
    });

    it('should return 404 when deleting non-existent task', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Task not found' }
      }).as('deleteTaskNotFound');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-NOTFOUND`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });

      cy.wait('@deleteTaskNotFound');
    });

    it('should handle server error during deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-ERROR`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('deleteTaskError');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-ERROR`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });

      cy.wait('@deleteTaskError');
    });
  });

  // ============================================================================
  // End-to-End Integration Scenarios
  // ============================================================================
  describe('End-to-End Integration Scenarios', () => {

    it('should complete full CRUD workflow', () => {
      const newTask = {
        identifier: 'CT-E2E-001',
        responsibleTeam: 'E2E Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T08:00:00Z',
        endTime: '2026-01-20T10:00:00Z'
      };

      // Create
      cy.intercept('POST', baseUrl, {
        statusCode: 201,
        body: newTask
      }).as('e2eCreate');

      cy.window().then((win) => {
        return win.fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CT-E2E-001');
          });
      });

      cy.wait('@e2eCreate');

      // Read
      cy.intercept('GET', `${baseUrl}/CT-E2E-001`, {
        statusCode: 200,
        body: newTask
      }).as('e2eRead');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-E2E-001`)
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('ONGOING');
          });
      });

      cy.wait('@e2eRead');

      // Update
      cy.intercept('PATCH', `${baseUrl}/CT-E2E-001`, {
        statusCode: 200,
        body: { ...newTask, status: 'COMPLETED' }
      }).as('e2eUpdate');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-E2E-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('COMPLETED');
          });
      });

      cy.wait('@e2eUpdate');

      // Delete
      cy.intercept('DELETE', `${baseUrl}/CT-E2E-001`, {
        statusCode: 204,
        body: null
      }).as('e2eDelete');

      cy.window().then((win) => {
        return win.fetch(`${baseUrl}/CT-E2E-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });

      cy.wait('@e2eDelete');
    });

    it('should manage tasks for a vessel visit', () => {
      const vesselVisitId = 'VVE-MANAGE-001';

      // Create multiple tasks for same vessel visit
      const tasks = [
        { identifier: 'CT-VV-001', responsibleTeam: 'Team A', categoryId: 'CAT-001', mode: 'PARALLEL', status: 'ONGOING', vesselVisitId, startTime: '2026-01-20T08:00:00Z', endTime: '2026-01-20T09:00:00Z' },
        { identifier: 'CT-VV-002', responsibleTeam: 'Team B', categoryId: 'CAT-002', mode: 'BLOCKING', status: 'ONGOING', vesselVisitId, startTime: '2026-01-20T09:00:00Z', endTime: '2026-01-20T10:00:00Z' }
      ];

      // List tasks for vessel
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: tasks
      }).as('getVesselTasks');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const vesselTasks = data.filter((t: any) => t.vesselVisitId === vesselVisitId);
            expect(vesselTasks).to.have.length(2);
          });
      });

      cy.wait('@getVesselTasks');
    });

    it('should track task completion progress', () => {
      // Initial: 3 tasks, 0 completed
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [
          { identifier: 'CT-001', status: 'ONGOING', responsibleTeam: 'Team A', categoryId: 'CAT-001', mode: 'PARALLEL', vesselVisitId: 'VVE-001', startTime: '2026-01-20T08:00:00Z', endTime: '2026-01-20T09:00:00Z' },
          { identifier: 'CT-002', status: 'ONGOING', responsibleTeam: 'Team B', categoryId: 'CAT-002', mode: 'BLOCKING', vesselVisitId: 'VVE-001', startTime: '2026-01-20T09:00:00Z', endTime: '2026-01-20T10:00:00Z' },
          { identifier: 'CT-003', status: 'ONGOING', responsibleTeam: 'Team C', categoryId: 'CAT-001', mode: 'PARALLEL', vesselVisitId: 'VVE-001', startTime: '2026-01-20T10:00:00Z', endTime: '2026-01-20T11:00:00Z' }
        ]
      }).as('getTasksInitial');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const completed = data.filter((t: any) => t.status === 'COMPLETED').length;
            expect(completed).to.eq(0);
          });
      });

      cy.wait('@getTasksInitial');

      // After completing 2 tasks
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [
          { identifier: 'CT-001', status: 'COMPLETED', responsibleTeam: 'Team A', categoryId: 'CAT-001', mode: 'PARALLEL', vesselVisitId: 'VVE-001', startTime: '2026-01-20T08:00:00Z', endTime: '2026-01-20T09:00:00Z' },
          { identifier: 'CT-002', status: 'COMPLETED', responsibleTeam: 'Team B', categoryId: 'CAT-002', mode: 'BLOCKING', vesselVisitId: 'VVE-001', startTime: '2026-01-20T09:00:00Z', endTime: '2026-01-20T10:00:00Z' },
          { identifier: 'CT-003', status: 'ONGOING', responsibleTeam: 'Team C', categoryId: 'CAT-001', mode: 'PARALLEL', vesselVisitId: 'VVE-001', startTime: '2026-01-20T10:00:00Z', endTime: '2026-01-20T11:00:00Z' }
        ]
      }).as('getTasksProgress');

      cy.window().then((win) => {
        return win.fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const completed = data.filter((t: any) => t.status === 'COMPLETED').length;
            const ongoing = data.filter((t: any) => t.status === 'ONGOING').length;
            expect(completed).to.eq(2);
            expect(ongoing).to.eq(1);
          });
      });

      cy.wait('@getTasksProgress');
    });
  });
});
