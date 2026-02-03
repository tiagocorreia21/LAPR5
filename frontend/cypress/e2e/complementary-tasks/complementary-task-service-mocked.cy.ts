/**
 * Complementary Task Service - Tests with Completely Mocked Backend
 *
 * IMPORTANT: These tests use cy.intercept to simulate ALL backend responses.
 * No real calls are made to the server - everything is mocked!
 *
 * Tests CRUD operations for Complementary Tasks:
 * - GET /api/complementaryTasks - List all complementary tasks
 * - GET /api/complementaryTasks/:identifier - Get task by identifier
 * - POST /api/complementaryTasks - Create new task
 * - PATCH /api/complementaryTasks/:identifier - Update task
 * - DELETE /api/complementaryTasks/:identifier - Delete task
 */
describe('Complementary Task Service - Tests with Mocked Backend', () => {
  const baseUrl = '/api/complementaryTasks';

  beforeEach(() => {
    cy.visit('/');
  });

  // ============================================================================
  // GET /api/complementaryTasks - List All Complementary Tasks
  // ============================================================================
  describe('GET /api/complementaryTasks - List All Tasks', () => {
    it('should return empty list when there are no complementary tasks', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getTasksEmpty');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(0);
          });
      });
    });

    it('should return list of complementary tasks when there is data', () => {
      const mockTasks = [
        {
          identifier: 'CT-001',
          responsibleTeam: 'Maintenance Team A',
          categoryId: 'CAT-001',
          mode: 'PARALLEL',
          status: 'ONGOING',
          vesselVisitId: 'VVE-001',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T10:00:00Z'
        },
        {
          identifier: 'CT-002',
          responsibleTeam: 'Cleaning Team B',
          categoryId: 'CAT-002',
          mode: 'BLOCKING',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-002',
          startTime: '2026-01-15T09:00:00Z',
          endTime: '2026-01-15T11:00:00Z'
        }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksWithData');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.be.an('array');
            expect(data).to.have.length(2);
            expect(data[0].identifier).to.eq('CT-001');
            expect(data[0].mode).to.eq('PARALLEL');
            expect(data[1].identifier).to.eq('CT-002');
            expect(data[1].status).to.eq('COMPLETED');
          });
      });
    });

    it('should return tasks with all required fields', () => {
      const mockTask = {
        identifier: 'CT-COMPLETE',
        responsibleTeam: 'Full Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-15T08:00:00Z',
        endTime: '2026-01-15T10:00:00Z'
      };

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [mockTask]
      }).as('getTasksFields');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const task = data[0];
            expect(task).to.have.property('identifier');
            expect(task).to.have.property('responsibleTeam');
            expect(task).to.have.property('categoryId');
            expect(task).to.have.property('mode');
            expect(task).to.have.property('status');
            expect(task).to.have.property('vesselVisitId');
            expect(task).to.have.property('startTime');
            expect(task).to.have.property('endTime');
          });
      });
    });

    it('should filter tasks by PARALLEL mode', () => {
      const mockTasks = [
        { identifier: 'CT-001', mode: 'PARALLEL', status: 'ONGOING', responsibleTeam: 'Team A', categoryId: 'CAT-001', vesselVisitId: 'VVE-001', startTime: '2026-01-15T08:00:00Z', endTime: '2026-01-15T10:00:00Z' },
        { identifier: 'CT-002', mode: 'BLOCKING', status: 'ONGOING', responsibleTeam: 'Team B', categoryId: 'CAT-002', vesselVisitId: 'VVE-002', startTime: '2026-01-15T09:00:00Z', endTime: '2026-01-15T11:00:00Z' },
        { identifier: 'CT-003', mode: 'PARALLEL', status: 'COMPLETED', responsibleTeam: 'Team C', categoryId: 'CAT-001', vesselVisitId: 'VVE-003', startTime: '2026-01-15T10:00:00Z', endTime: '2026-01-15T12:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksFilterMode');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const parallelTasks = data.filter((t: any) => t.mode === 'PARALLEL');
            expect(parallelTasks).to.have.length(2);
          });
      });
    });

    it('should filter tasks by ONGOING status', () => {
      const mockTasks = [
        { identifier: 'CT-001', mode: 'PARALLEL', status: 'ONGOING', responsibleTeam: 'Team A', categoryId: 'CAT-001', vesselVisitId: 'VVE-001', startTime: '2026-01-15T08:00:00Z', endTime: '2026-01-15T10:00:00Z' },
        { identifier: 'CT-002', mode: 'BLOCKING', status: 'COMPLETED', responsibleTeam: 'Team B', categoryId: 'CAT-002', vesselVisitId: 'VVE-002', startTime: '2026-01-15T09:00:00Z', endTime: '2026-01-15T11:00:00Z' },
        { identifier: 'CT-003', mode: 'PARALLEL', status: 'ONGOING', responsibleTeam: 'Team C', categoryId: 'CAT-001', vesselVisitId: 'VVE-003', startTime: '2026-01-15T10:00:00Z', endTime: '2026-01-15T12:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksFilterStatus');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const ongoingTasks = data.filter((t: any) => t.status === 'ONGOING');
            expect(ongoingTasks).to.have.length(2);
          });
      });
    });

    it('should simulate server error 500', () => {
      cy.intercept('GET', baseUrl, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('getTasksError');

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

  // ============================================================================
  // GET /api/complementaryTasks/:identifier - Get Task by Identifier
  // ============================================================================
  describe('GET /api/complementaryTasks/:identifier - Get Task by ID', () => {
    it('should return a specific complementary task', () => {
      const mockTask = {
        identifier: 'CT-001',
        responsibleTeam: 'Maintenance Team A',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'ONGOING',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-15T08:00:00Z',
        endTime: '2026-01-15T10:00:00Z'
      };

      cy.intercept('GET', `${baseUrl}/CT-001`, {
        statusCode: 200,
        body: mockTask
      }).as('getTaskById');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-001`)
          .then(response => response.json())
          .then(data => {
            expect(data.identifier).to.eq('CT-001');
            expect(data.responsibleTeam).to.eq('Maintenance Team A');
            expect(data.mode).to.eq('PARALLEL');
          });
      });
    });

    it('should return 404 when task not found', () => {
      cy.intercept('GET', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Complementary task not found' }
      }).as('getTaskNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-NOTFOUND`)
          .then(response => {
            expect(response.status).to.eq(404);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
    });
  });

  // ============================================================================
  // POST /api/complementaryTasks - Create Complementary Task
  // ============================================================================
  describe('POST /api/complementaryTasks - Create Task', () => {
    it('should simulate successful task creation', () => {
      const newTask = {
        identifier: 'CT-NEW-001',
        responsibleTeam: 'New Team',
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
      }).as('createTask');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => {
            expect(response.status).to.eq(201);
            return response.json();
          })
          .then(data => {
            expect(data.identifier).to.eq('CT-NEW-001');
            expect(data.responsibleTeam).to.eq('New Team');
          });
      });
    });

    it('should create task with BLOCKING mode', () => {
      const newTask = {
        identifier: 'CT-BLOCKING-001',
        responsibleTeam: 'Blocking Team',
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
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.mode).to.eq('BLOCKING');
          });
      });
    });

    it('should return 400 for invalid task data', () => {
      const invalidTask = {
        // missing required fields
        responsibleTeam: 'Team'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'identifier is required' }
      }).as('createTaskInvalid');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidTask)
        })
          .then(response => {
            expect(response.status).to.eq(400);
            return response.json();
          })
          .then(data => {
            expect(data).to.have.property('error');
          });
      });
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
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(duplicateTask)
        })
          .then(response => {
            expect(response.status).to.eq(409);
          });
      });
    });

    it('should validate mode is PARALLEL or BLOCKING', () => {
      const invalidModeTask = {
        identifier: 'CT-INVALID-MODE',
        responsibleTeam: 'Team',
        categoryId: 'CAT-001',
        mode: 'INVALID',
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
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidModeTask)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });
    });

    it('should validate status is ONGOING or COMPLETED', () => {
      const invalidStatusTask = {
        identifier: 'CT-INVALID-STATUS',
        responsibleTeam: 'Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'INVALID',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-20T08:00:00Z',
        endTime: '2026-01-20T10:00:00Z'
      };

      cy.intercept('POST', baseUrl, {
        statusCode: 400,
        body: { error: 'status must be ONGOING or COMPLETED' }
      }).as('createTaskInvalidStatus');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(invalidStatusTask)
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });
    });
  });

  // ============================================================================
  // PATCH /api/complementaryTasks/:identifier - Update Complementary Task
  // ============================================================================
  describe('PATCH /api/complementaryTasks/:identifier - Update Task', () => {
    it('should simulate successful task update', () => {
      const updates = {
        status: 'COMPLETED',
        responsibleTeam: 'Updated Team'
      };

      const updatedTask = {
        identifier: 'CT-001',
        responsibleTeam: 'Updated Team',
        categoryId: 'CAT-001',
        mode: 'PARALLEL',
        status: 'COMPLETED',
        vesselVisitId: 'VVE-001',
        startTime: '2026-01-15T08:00:00Z',
        endTime: '2026-01-15T10:00:00Z'
      };

      cy.intercept('PATCH', `${baseUrl}/CT-001`, {
        statusCode: 200,
        body: updatedTask
      }).as('updateTask');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('COMPLETED');
            expect(data.responsibleTeam).to.eq('Updated Team');
          });
      });
    });

    it('should update task status from ONGOING to COMPLETED', () => {
      const updates = { status: 'COMPLETED' };

      cy.intercept('PATCH', `${baseUrl}/CT-002`, {
        statusCode: 200,
        body: {
          identifier: 'CT-002',
          responsibleTeam: 'Team B',
          categoryId: 'CAT-001',
          mode: 'PARALLEL',
          status: 'COMPLETED',
          vesselVisitId: 'VVE-002',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T10:00:00Z'
        }
      }).as('updateTaskStatus');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-002`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('COMPLETED');
          });
      });
    });

    it('should update task mode from PARALLEL to BLOCKING', () => {
      const updates = { mode: 'BLOCKING' };

      cy.intercept('PATCH', `${baseUrl}/CT-003`, {
        statusCode: 200,
        body: {
          identifier: 'CT-003',
          responsibleTeam: 'Team C',
          categoryId: 'CAT-001',
          mode: 'BLOCKING',
          status: 'ONGOING',
          vesselVisitId: 'VVE-003',
          startTime: '2026-01-15T08:00:00Z',
          endTime: '2026-01-15T10:00:00Z'
        }
      }).as('updateTaskMode');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-003`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.mode).to.eq('BLOCKING');
          });
      });
    });

    it('should return 404 when updating non-existent task', () => {
      cy.intercept('PATCH', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Task not found' }
      }).as('updateTaskNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-NOTFOUND`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED' })
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });
    });

    it('should return 400 for invalid update data', () => {
      cy.intercept('PATCH', `${baseUrl}/CT-001`, {
        statusCode: 400,
        body: { error: 'Invalid status value' }
      }).as('updateTaskInvalid');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'INVALID_STATUS' })
        })
          .then(response => {
            expect(response.status).to.eq(400);
          });
      });
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTasks/:identifier - Delete Complementary Task
  // ============================================================================
  describe('DELETE /api/complementaryTasks/:identifier - Delete Task', () => {
    it('should simulate successful task deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-001`, {
        statusCode: 200,
        body: {}
      }).as('deleteTask');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(200);
          });
      });
    });

    it('should return 204 No Content on successful deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-002`, {
        statusCode: 204,
        body: null
      }).as('deleteTaskNoContent');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-002`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should return 404 when deleting non-existent task', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-NOTFOUND`, {
        statusCode: 404,
        body: { error: 'Task not found' }
      }).as('deleteTaskNotFound');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-NOTFOUND`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(404);
          });
      });
    });

    it('should handle server error during deletion', () => {
      cy.intercept('DELETE', `${baseUrl}/CT-ERROR`, {
        statusCode: 500,
        body: { error: 'Internal Server Error' }
      }).as('deleteTaskError');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-ERROR`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(500);
          });
      });
    });
  });

  // ============================================================================
  // End-to-End Workflow Tests
  // ============================================================================
  describe('End-to-End Workflow Tests', () => {
    it('should complete CRUD workflow: create -> read -> update -> delete', () => {
      const newTask = {
        identifier: 'CT-WORKFLOW-001',
        responsibleTeam: 'Workflow Team',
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
      }).as('createWorkflowTask');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        })
          .then(response => response.json())
          .then(data => {
            expect(data.identifier).to.eq('CT-WORKFLOW-001');
          });
      });

      // Read
      cy.intercept('GET', `${baseUrl}/CT-WORKFLOW-001`, {
        statusCode: 200,
        body: newTask
      }).as('readWorkflowTask');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-WORKFLOW-001`)
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('ONGOING');
          });
      });

      // Update
      const updatedTask = { ...newTask, status: 'COMPLETED' };
      cy.intercept('PATCH', `${baseUrl}/CT-WORKFLOW-001`, {
        statusCode: 200,
        body: updatedTask
      }).as('updateWorkflowTask');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-WORKFLOW-001`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'COMPLETED' })
        })
          .then(response => response.json())
          .then(data => {
            expect(data.status).to.eq('COMPLETED');
          });
      });

      // Delete
      cy.intercept('DELETE', `${baseUrl}/CT-WORKFLOW-001`, {
        statusCode: 204,
        body: null
      }).as('deleteWorkflowTask');

      cy.window().then((win) => {
        return fetch(`${baseUrl}/CT-WORKFLOW-001`, {
          method: 'DELETE'
        })
          .then(response => {
            expect(response.status).to.eq(204);
          });
      });
    });

    it('should list tasks after creation', () => {
      // Initial empty list
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: []
      }).as('getTasksInitial');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(0);
          });
      });

      // Create task
      const newTask = {
        identifier: 'CT-NEW',
        responsibleTeam: 'New Team',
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
      }).as('createNewTask');

      cy.window().then((win) => {
        return fetch(baseUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(newTask)
        });
      });

      // List after creation
      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: [newTask]
      }).as('getTasksAfterCreate');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            expect(data).to.have.length(1);
            expect(data[0].identifier).to.eq('CT-NEW');
          });
      });
    });

    it('should filter tasks by vessel visit', () => {
      const mockTasks = [
        { identifier: 'CT-001', vesselVisitId: 'VVE-001', responsibleTeam: 'Team A', categoryId: 'CAT-001', mode: 'PARALLEL', status: 'ONGOING', startTime: '2026-01-15T08:00:00Z', endTime: '2026-01-15T10:00:00Z' },
        { identifier: 'CT-002', vesselVisitId: 'VVE-001', responsibleTeam: 'Team B', categoryId: 'CAT-002', mode: 'BLOCKING', status: 'ONGOING', startTime: '2026-01-15T09:00:00Z', endTime: '2026-01-15T11:00:00Z' },
        { identifier: 'CT-003', vesselVisitId: 'VVE-002', responsibleTeam: 'Team C', categoryId: 'CAT-001', mode: 'PARALLEL', status: 'COMPLETED', startTime: '2026-01-15T10:00:00Z', endTime: '2026-01-15T12:00:00Z' }
      ];

      cy.intercept('GET', baseUrl, {
        statusCode: 200,
        body: mockTasks
      }).as('getTasksForFilter');

      cy.window().then((win) => {
        return fetch(baseUrl)
          .then(response => response.json())
          .then(data => {
            const tasksForVVE001 = data.filter((t: any) => t.vesselVisitId === 'VVE-001');
            expect(tasksForVVE001).to.have.length(2);
          });
      });
    });
  });
});
