/// <reference types="cypress" />

/**
 * Complementary Task - E2E Tests (Real Backend Integration)
 *
 * These tests interact with the REAL backend without mocking.
 * Prerequisites:
 * - Backend server must be running
 * - Database must be accessible
 * - At least one category must exist for task creation
 */
describe('Complementary Task - E2E Tests (Real Backend)', () => {
  const baseUrl = '/api/complementaryTasks';
  const categoryBaseUrl = '/api/complementaryTaskCategories';

  // Test data
  const testCategoryId = `CAT-E2E-${Date.now()}`;
  const testTaskId = `TASK-E2E-${Date.now()}`;

  // Category to be created for task tests
  const testCategory = {
    identifier: testCategoryId,
    name: 'E2E Test Category',
    description: 'Category created for E2E testing',
    duration: 60
  };

  // Task to be created
  const testTask = {
    identifier: testTaskId,
    responsibleTeam: 'E2E Test Team',
    categoryId: testCategoryId,
    vesselVisitId: 'VVE-E2E-001',
    mode: 'PARALLEL',
    status: 'ONGOING',
    startTime: '2026-01-05T08:00:00Z',
    endTime: '2026-01-05T10:00:00Z'
  };

  before(() => {
    // Create a category first (required for task creation)
    cy.request({
      method: 'POST',
      url: categoryBaseUrl,
      body: testCategory,
      failOnStatusCode: false
    }).then((response) => {
      if (response.status === 201 || response.status === 409) {
        cy.log('Category created or already exists');
      }
    });
  });

  after(() => {
    // Cleanup: Delete test task
    cy.request({
      method: 'DELETE',
      url: `${baseUrl}/${testTaskId}`,
      failOnStatusCode: false
    });

    // Cleanup: Delete test category
    cy.request({
      method: 'DELETE',
      url: `${categoryBaseUrl}/${testCategoryId}`,
      failOnStatusCode: false
    });
  });

  // ============================================================================
  // GET /api/complementaryTasks - List All Tasks
  // ============================================================================
  describe('GET /api/complementaryTasks - List All Tasks', () => {
    it('should return an array of tasks from real backend', () => {
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.be.an('array');
      });
    });

    it('should return tasks with correct structure', () => {
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        expect(response.status).to.eq(200);
        if (response.body.length > 0) {
          const task = response.body[0];
          expect(task).to.have.property('identifier');
          expect(task).to.have.property('responsibleTeam');
          expect(task).to.have.property('categoryId');
          expect(task).to.have.property('mode');
          expect(task).to.have.property('status');
        }
      });
    });
  });

  // ============================================================================
  // POST /api/complementaryTasks - Create Task
  // ============================================================================
  describe('POST /api/complementaryTasks - Create Task', () => {
    it('should create a new task successfully', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: testTask
      }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body).to.have.property('identifier', testTaskId);
        expect(response.body).to.have.property('responsibleTeam', 'E2E Test Team');
        expect(response.body).to.have.property('mode', 'PARALLEL');
        expect(response.body).to.have.property('status', 'ONGOING');
      });
    });

    it('should fail when creating task with duplicate identifier', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: testTask,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 409, 500]);
      });
    });

    it('should fail when creating task with missing required fields', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          identifier: 'TASK-INCOMPLETE'
          // Missing other required fields
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });

    it('should fail when creating task with invalid mode', () => {
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          ...testTask,
          identifier: 'TASK-INVALID-MODE',
          mode: 'INVALID_MODE'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.be.oneOf([400, 500]);
      });
    });
  });

  // ============================================================================
  // GET /api/complementaryTasks/:identifier - Get Task by ID
  // ============================================================================
  describe('GET /api/complementaryTasks/:identifier - Get Task by ID', () => {
    it('should return the created task', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${testTaskId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body).to.have.property('identifier', testTaskId);
        expect(response.body).to.have.property('responsibleTeam', 'E2E Test Team');
      });
    });

    it('should return 404 for non-existent task', () => {
      cy.request({
        method: 'GET',
        url: `${baseUrl}/TASK-DOES-NOT-EXIST-12345`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // PUT /api/complementaryTasks - Update Task
  // ============================================================================
  describe('PUT /api/complementaryTasks - Update Task', () => {
    let updateTaskId: string;
    let currentTask: any;

    before(() => {
      // Generate unique ID at runtime
      updateTaskId = `TASK-UPD-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      currentTask = {
        identifier: updateTaskId,
        responsibleTeam: 'E2E Test Team',
        categoryId: testCategoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Create a task to update
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          ...currentTask,
          vesselVisitId: 'VVE-E2E-001',
          startTime: '2026-01-05T08:00:00Z',
          endTime: '2026-01-05T10:00:00Z'
        }
      }).then((response) => {
        expect(response.status).to.eq(201);
      });
    });

    after(() => {
      // Cleanup
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${updateTaskId}`,
        failOnStatusCode: false
      });
    });

    it('should update task status to COMPLETED', () => {
      cy.request({
        method: 'PUT',
        url: baseUrl,
        body: {
          ...currentTask,
          status: 'COMPLETED'
        }
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 201]);
        expect(response.body).to.have.property('status', 'COMPLETED');
        currentTask.status = 'COMPLETED';
      });
    });

    it('should update task mode to BLOCKING', () => {
      cy.request({
        method: 'PUT',
        url: baseUrl,
        body: {
          ...currentTask,
          mode: 'BLOCKING'
        }
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 201]);
        expect(response.body).to.have.property('mode', 'BLOCKING');
        currentTask.mode = 'BLOCKING';
      });
    });

    it('should update task responsible team', () => {
      cy.request({
        method: 'PUT',
        url: baseUrl,
        body: {
          ...currentTask,
          responsibleTeam: 'Updated E2E Team'
        }
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 201]);
        expect(response.body).to.have.property('responsibleTeam', 'Updated E2E Team');
        currentTask.responsibleTeam = 'Updated E2E Team';
      });
    });

    it('should fail when updating non-existent task', () => {
      cy.request({
        method: 'PUT',
        url: baseUrl,
        body: {
          identifier: 'TASK-DOES-NOT-EXIST-12345',
          responsibleTeam: 'Test Team',
          categoryId: testCategoryId,
          mode: 'PARALLEL',
          status: 'COMPLETED'
        },
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // DELETE /api/complementaryTasks/:identifier - Delete Task
  // ============================================================================
  describe('DELETE /api/complementaryTasks/:identifier - Delete Task', () => {
    const deleteTaskId = `TASK-DELETE-${Date.now()}`;

    before(() => {
      // Create a task to delete
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          ...testTask,
          identifier: deleteTaskId
        },
        failOnStatusCode: false
      });
    });

    it('should delete an existing task', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${deleteTaskId}`
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 204]);
      });
    });

    it('should return 404 when deleting already deleted task', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${deleteTaskId}`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should return 404 when deleting non-existent task', () => {
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/TASK-DOES-NOT-EXIST-12345`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });
  });

  // ============================================================================
  // E2E Workflow Tests
  // ============================================================================
  describe('E2E Workflow Tests', () => {
    it('should complete full CRUD lifecycle', () => {
      // Generate unique ID inside the test to ensure uniqueness per run
      const workflowTaskId = `TASK-WF-${Date.now()}-${Math.random().toString(36).substring(7)}`;

      // 1. CREATE
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: {
          ...testTask,
          identifier: workflowTaskId
        }
      }).then((response) => {
        expect(response.status).to.eq(201);
        expect(response.body.identifier).to.eq(workflowTaskId);
      });

      // 2. READ
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowTaskId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.status).to.eq('ONGOING');
      });

      // 3. UPDATE (using PUT with full body as per API spec)
      cy.request({
        method: 'PUT',
        url: baseUrl,
        body: {
          identifier: workflowTaskId,
          responsibleTeam: 'E2E Test Team',
          categoryId: testCategoryId,
          mode: 'PARALLEL',
          status: 'COMPLETED'
        }
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 201]);
        expect(response.body.status).to.eq('COMPLETED');
      });

      // 4. VERIFY UPDATE
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowTaskId}`
      }).then((response) => {
        expect(response.status).to.eq(200);
        expect(response.body.status).to.eq('COMPLETED');
      });

      // 5. DELETE
      cy.request({
        method: 'DELETE',
        url: `${baseUrl}/${workflowTaskId}`
      }).then((response) => {
        expect(response.status).to.be.oneOf([200, 204]);
      });

      // 6. VERIFY DELETE
      cy.request({
        method: 'GET',
        url: `${baseUrl}/${workflowTaskId}`,
        failOnStatusCode: false
      }).then((response) => {
        expect(response.status).to.eq(404);
      });
    });

    it('should create multiple tasks and filter by status', () => {
      const task1Id = `TASK-MULTI-1-${Date.now()}`;
      const task2Id = `TASK-MULTI-2-${Date.now()}`;

      // Create two tasks
      cy.request({
        method: 'POST',
        url: baseUrl,
        body: { ...testTask, identifier: task1Id, status: 'ONGOING' }
      });

      cy.request({
        method: 'POST',
        url: baseUrl,
        body: { ...testTask, identifier: task2Id, status: 'COMPLETED' }
      });

      // Get all and filter
      cy.request({
        method: 'GET',
        url: baseUrl
      }).then((response) => {
        const ongoingTasks = response.body.filter((t: any) => t.status === 'ONGOING');
        const completedTasks = response.body.filter((t: any) => t.status === 'COMPLETED');

        expect(ongoingTasks.length).to.be.gte(1);
        expect(completedTasks.length).to.be.gte(1);
      });

      // Cleanup
      cy.request({ method: 'DELETE', url: `${baseUrl}/${task1Id}`, failOnStatusCode: false });
      cy.request({ method: 'DELETE', url: `${baseUrl}/${task2Id}`, failOnStatusCode: false });
    });
  });
});
