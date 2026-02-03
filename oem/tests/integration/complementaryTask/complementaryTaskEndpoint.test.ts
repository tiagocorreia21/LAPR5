import 'reflect-metadata';
import { expect } from 'chai';
import request from 'supertest';
import { Container } from 'typedi';
import express from 'express';
import {
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../../src/loaders/mongooseInMemory';
import { IComplementaryTaskDTO } from '../../../src/dto/IComplementaryTaskDTO';

describe('ComplementaryTask Integration Tests', () => {
  let app: express.Application;
  const baseUrl = '/api/complementaryTasks';
  const categoryBaseUrl = '/api/complementaryTaskCategories';

  // Helper function to create a category
  const createCategory = async (categoryData = {
    identifier: 'TEST-CAT-001',
    name: 'Test Category',
    description: 'Test Description',
    duration: 30
  }) => {
    const response = await request(app)
      .post(categoryBaseUrl)
      .send(categoryData)
      .expect(201);
    return response.body.identifier;
  };

  before(async function() {
    // Increase timeout for application startup
    this.timeout(30000);

    // Set environment variable to use in-memory database
    process.env.USE_MEMORY_DB = 'true';

    // Create Express app
    app = express();

    try {
      // Load all loaders (express, dependency injection, etc.)
      await require('../../../src/loaders').default({ expressApp: app });
    } catch (error) {
      console.error('Failed to load application:', error);
      throw error;
    }
  });

  afterEach(async function() {
    // Increase timeout for cleanup operations
    this.timeout(5000);

    try {
      // Clear database after each test
      await clearInMemoryDatabase();
    } catch (error) {
      console.error('Failed to clear database in afterEach:', error);
      throw error;
    }
  });

  after(async function() {
    // Increase timeout for cleanup
    this.timeout(10000);

    try {
      // Close database connection
      await closeInMemoryDatabase();
      Container.reset();
      // Clean up environment variable
      delete process.env.USE_MEMORY_DB;
    } catch (error) {
      console.error('Failed to cleanup:', error);
    }
  });

  describe('POST /api/complementaryTasks', () => {

    it('should create a new complementary task successfully', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-NEW-001',
        responsibleTeam: 'Maintenance Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(201);

      // Assert
      expect(response.body).to.have.property('identifier');
      expect(response.body.responsibleTeam).to.equal('Maintenance Team');
      expect(response.body.categoryId).to.equal(categoryId);
      expect(response.body.mode).to.equal('PARALLEL');
      expect(response.body.status).to.equal('ONGOING');
    });

    it('should create task with BLOCKING mode', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-002',
        responsibleTeam: 'Security Team',
        categoryId: categoryId,
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(201);

      // Assert
      expect(response.body.mode).to.equal('BLOCKING');
    });

    it('should create task with COMPLETED status', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-003',
        responsibleTeam: 'Cleaning Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'COMPLETED'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(201);

      // Assert
      expect(response.body.status).to.equal('COMPLETED');
    });

    it('should create task with special characters in team name', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-004',
        responsibleTeam: 'Team-Alpha #1 (Priority)',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(201);

      // Assert
      expect(response.body.responsibleTeam).to.equal('Team-Alpha #1 (Priority)');
    });

    it('should create task with Unicode characters in team name', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-005',
        responsibleTeam: 'Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(201);

      // Assert
      expect(response.body.responsibleTeam).to.include('Team');
    });

    it('should create multiple tasks with different configurations', async () => {
      // Arrange
      const categoryId = await createCategory();
      const tasks = [
        { identifier: 'TASK-006', responsibleTeam: 'Team 1', categoryId, mode: 'PARALLEL', status: 'ONGOING' },
        { identifier: 'TASK-007', responsibleTeam: 'Team 2', categoryId, mode: 'BLOCKING', status: 'ONGOING' },
        { identifier: 'TASK-008', responsibleTeam: 'Team 3', categoryId, mode: 'PARALLEL', status: 'COMPLETED' }
      ];

      // Act & Assert
      for (const task of tasks) {
        const response = await request(app)
          .post(baseUrl)
          .send(task)
          .expect(201);

        expect(response.body.mode).to.equal(task.mode);
        expect(response.body.status).to.equal(task.status);
      }
    });

    it('should fail with 500 when identifier is missing', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: '',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when responsibleTeam is missing', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-009',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when categoryId is missing', async () => {
      // Arrange
      const taskData = {
        identifier: 'TASK-010',
        responsibleTeam: 'Test Team',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when mode is missing', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-011',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when status is missing', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-012',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when mode is invalid', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-013',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'INVALID_MODE',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when status is invalid', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-014',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'INVALID_STATUS'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when identifier is empty string', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: '',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

    it('should fail with 500 when responsibleTeam is empty string', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-015',
        responsibleTeam: '',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(taskData)
        .expect(500);
    });

  });

  describe('GET /api/complementaryTasks', () => {

    it('should return empty array when no tasks exist', async () => {
      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(0);
    });

    it('should return all complementary tasks', async () => {
      // Arrange - Create category and tasks
      const categoryId = await createCategory();
      const tasks = [
        { identifier: 'TASK-016', responsibleTeam: 'Team 1', categoryId, mode: 'PARALLEL', status: 'ONGOING' },
        { identifier: 'TASK-017', responsibleTeam: 'Team 2', categoryId, mode: 'BLOCKING', status: 'COMPLETED' },
        { identifier: 'TASK-018', responsibleTeam: 'Team 3', categoryId, mode: 'PARALLEL', status: 'ONGOING' }
      ];

      for (const task of tasks) {
        await request(app).post(baseUrl).send(task);
      }

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(3);

      const teamNames = response.body.map((t: IComplementaryTaskDTO) => t.responsibleTeam);
      expect(teamNames).to.include.members(['Team 1', 'Team 2', 'Team 3']);
    });

    it('should return tasks with all properties', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-019',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      await request(app).post(baseUrl).send(taskData);

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.have.lengthOf(1);
      expect(response.body[0]).to.have.property('identifier');
      expect(response.body[0]).to.have.property('responsibleTeam');
      expect(response.body[0]).to.have.property('categoryId');
      expect(response.body[0]).to.have.property('mode');
      expect(response.body[0]).to.have.property('status');
    });

    it('should return tasks with different modes and statuses', async () => {
      // Arrange
      const categoryId = await createCategory();
      const configurations = [
        { mode: 'PARALLEL', status: 'ONGOING' },
        { mode: 'PARALLEL', status: 'COMPLETED' },
        { mode: 'BLOCKING', status: 'ONGOING' },
        { mode: 'BLOCKING', status: 'COMPLETED' }
      ];

      for (let i = 0; i < configurations.length; i++) {
        await request(app).post(baseUrl).send({
          identifier: `TASK-${20+i}`,
          responsibleTeam: `Team ${i}`,
          categoryId,
          ...configurations[i]
        });
      }

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.have.lengthOf(4);
      const modes = response.body.map((t: IComplementaryTaskDTO) => t.mode);
      const statuses = response.body.map((t: IComplementaryTaskDTO) => t.status);

      expect(modes).to.include.members(['PARALLEL', 'BLOCKING']);
      expect(statuses).to.include.members(['ONGOING', 'COMPLETED']);
    });

  });

  describe('GET /api/complementaryTasks/:id', () => {

    it('should return a specific complementary task by identifier', async () => {
      // Arrange - Create task
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-024',
        responsibleTeam: 'Specific Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(taskData);

      const taskIdentifier = createResponse.body.identifier;

      // Act
      const response = await request(app)
        .get(`${baseUrl}/${taskIdentifier}`)
        .expect(200);

      // Assert
      expect(response.body.identifier).to.equal(taskIdentifier);
      expect(response.body.responsibleTeam).to.equal('Specific Team');
      expect(response.body.mode).to.equal('PARALLEL');
      expect(response.body.status).to.equal('ONGOING');
    });

    it('should return correct task when multiple exist', async () => {
      // Arrange - Create multiple tasks
      const categoryId = await createCategory();
      const tasks = [
        { identifier: 'TASK-025', responsibleTeam: 'Task 1', categoryId, mode: 'PARALLEL', status: 'ONGOING' },
        { identifier: 'TASK-026', responsibleTeam: 'Task 2', categoryId, mode: 'BLOCKING', status: 'COMPLETED' },
        { identifier: 'TASK-027', responsibleTeam: 'Task 3', categoryId, mode: 'PARALLEL', status: 'ONGOING' }
      ];

      const identifiers: string[] = [];
      for (const task of tasks) {
        const response = await request(app).post(baseUrl).send(task);
        identifiers.push(response.body.identifier);
      }

      // Act - Get the second task
      const response = await request(app)
        .get(`${baseUrl}/${identifiers[1]}`)
        .expect(200);

      // Assert
      expect(response.body.responsibleTeam).to.equal('Task 2');
      expect(response.body.mode).to.equal('BLOCKING');
      expect(response.body.status).to.equal('COMPLETED');
    });

    it('should return 404 when task identifier does not exist', async () => {
      // Arrange
      const nonExistentId = 'NONEXIST-999';

      // Act
      await request(app)
        .get(`${baseUrl}/${nonExistentId}`)
        .expect(404);
    });

    it('should return 404 for invalid identifier format', async () => {
      // Arrange
      const invalidId = 'invalid-id-format';

      // Act
      await request(app)
        .get(`${baseUrl}/${invalidId}`)
        .expect(404);
    });

  });

  describe('PUT /api/complementaryTasks', () => {

    it('should update an existing complementary task successfully', async () => {
      // Arrange - Create task
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-028',
        responsibleTeam: 'Original Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const taskIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'Updated Team',
        categoryId: categoryId,
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.identifier).to.equal(taskIdentifier);
      expect(response.body.responsibleTeam).to.equal('Updated Team');
      expect(response.body.mode).to.equal('BLOCKING');
      expect(response.body.status).to.equal('COMPLETED');
    });

    it('should update only responsible team', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-029',
        responsibleTeam: 'Original Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const taskIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'New Team Only',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.responsibleTeam).to.equal('New Team Only');
      expect(response.body.mode).to.equal('PARALLEL');
      expect(response.body.status).to.equal('ONGOING');
    });

    it('should update only mode from PARALLEL to BLOCKING', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-030',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const taskIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.mode).to.equal('BLOCKING');
    });

    it('should update only status from ONGOING to COMPLETED', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-031',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const taskIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'COMPLETED'
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.status).to.equal('COMPLETED');
    });

    it('should update categoryId', async () => {
      // Arrange
      const category1 = await createCategory({ identifier: 'CAT-UPDATE-1', name: 'Category 1', description: 'First', duration: 30 });
      const category2 = await createCategory({ identifier: 'CAT-UPDATE-2', name: 'Category 2', description: 'Second', duration: 60 });

      const originalData = {
        identifier: 'TASK-032',
        responsibleTeam: 'Test Team',
        categoryId: category1,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const taskIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'Test Team',
        categoryId: category2,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.categoryId).to.equal(category2);
    });

    it('should return 404 when updating non-existent task', async () => {
      // Arrange
      const categoryId = await createCategory();
      const updateData = {
        identifier: '999999',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(404);
    });

    it('should fail with 500 when id is missing', async () => {
      // Arrange
      const categoryId = await createCategory();
      const updateData = {
        identifier: '',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when responsible team is empty', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-034',
        responsibleTeam: 'Original',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        responsibleTeam: '',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when mode is invalid', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-035',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'INVALID',
        status: 'ONGOING'
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when status is invalid', async () => {
      // Arrange
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-036',
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        responsibleTeam: 'Test Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'INVALID'
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

  });

  describe('DELETE /api/complementaryTasks/:id', () => {

    it('should delete an existing complementary task successfully', async () => {
      // Arrange - Create task
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-037',
        responsibleTeam: 'Task to Delete',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'COMPLETED'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(taskData);

      const taskIdentifier = createResponse.body.identifier;

      // Act
      await request(app)
        .delete(`${baseUrl}/${taskIdentifier}`)
        .expect(200);

      // Verify deletion - should return 404
      await request(app)
        .get(`${baseUrl}/${taskIdentifier}`)
        .expect(404);
    });

    it('should remove task from list after deletion', async () => {
      // Arrange - Create multiple tasks
      const categoryId = await createCategory();
      const tasks = [
        { identifier: 'TASK-038', responsibleTeam: 'Keep 1', categoryId, mode: 'PARALLEL', status: 'ONGOING' },
        { identifier: 'TASK-039', responsibleTeam: 'Delete', categoryId, mode: 'BLOCKING', status: 'ONGOING' },
        { identifier: 'TASK-040', responsibleTeam: 'Keep 2', categoryId, mode: 'PARALLEL', status: 'ONGOING' }
      ];

      const identifiers: string[] = [];
      for (const task of tasks) {
        const response = await request(app).post(baseUrl).send(task);
        identifiers.push(response.body.identifier);
      }

      // Act - Delete the middle task
      await request(app)
        .delete(`${baseUrl}/${identifiers[1]}`)
        .expect(200);

      // Assert - Get all should return 2 tasks
      const getResponse = await request(app)
        .get(baseUrl)
        .expect(200);

      expect(getResponse.body).to.have.lengthOf(2);
      const teamNames = getResponse.body.map((t: IComplementaryTaskDTO) => t.responsibleTeam);
      expect(teamNames).to.include.members(['Keep 1', 'Keep 2']);
      expect(teamNames).to.not.include('Delete');
    });

    it('should return 404 when deleting non-existent task', async () => {
      // Arrange
      const nonExistentId = 'NONEXIST-999';

      // Act
      await request(app)
        .delete(`${baseUrl}/${nonExistentId}`)
        .expect(404);
    });

    it('should return 404 when deleting already deleted task', async () => {
      // Arrange
      const categoryId = await createCategory();
      const taskData = {
        identifier: 'TASK-041',
        responsibleTeam: 'Test',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(taskData);

      const taskIdentifier = createResponse.body.identifier;

      // Act - Delete once
      await request(app).delete(`${baseUrl}/${taskIdentifier}`).expect(200);

      // Act - Try to delete again
      await request(app).delete(`${baseUrl}/${taskIdentifier}`).expect(404);
    });

    it('should handle deletion with invalid identifier format', async () => {
      // Arrange
      const invalidId = 'invalid-format';

      // Act
      await request(app)
        .delete(`${baseUrl}/${invalidId}`)
        .expect(404);
    });

  });

  describe('Integration workflow scenarios', () => {

    it('should support complete CRUD workflow', async () => {
      // Create category
      const categoryId = await createCategory();

      // Create task
      const createData = {
        identifier: 'TASK-042',
        responsibleTeam: 'Workflow Team',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(createData)
        .expect(201);

      const taskIdentifier = createResponse.body.identifier;

      // Read (single)
      const getResponse = await request(app)
        .get(`${baseUrl}/${taskIdentifier}`)
        .expect(200);

      expect(getResponse.body.responsibleTeam).to.equal('Workflow Team');

      // Read (all)
      const getAllResponse = await request(app)
        .get(baseUrl)
        .expect(200);

      expect(getAllResponse.body).to.have.lengthOf(1);

      // Update
      const updateData = {
        identifier: taskIdentifier,
        responsibleTeam: 'Updated Workflow',
        categoryId: categoryId,
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Verify update
      const verifyResponse = await request(app)
        .get(`${baseUrl}/${taskIdentifier}`)
        .expect(200);

      expect(verifyResponse.body.responsibleTeam).to.equal('Updated Workflow');
      expect(verifyResponse.body.mode).to.equal('BLOCKING');

      // Delete
      await request(app)
        .delete(`${baseUrl}/${taskIdentifier}`)
        .expect(200);

      // Verify deletion
      await request(app)
        .get(`${baseUrl}/${taskIdentifier}`)
        .expect(404);
    });

    it('should handle concurrent operations on different tasks', async () => {
      // Create category
      const categoryId = await createCategory();

      // Create multiple tasks concurrently
      const tasks = [
        { identifier: 'TASK-043', responsibleTeam: 'Task 1', categoryId, mode: 'PARALLEL', status: 'ONGOING' },
        { identifier: 'TASK-044', responsibleTeam: 'Task 2', categoryId, mode: 'BLOCKING', status: 'ONGOING' },
        { identifier: 'TASK-045', responsibleTeam: 'Task 3', categoryId, mode: 'PARALLEL', status: 'COMPLETED' }
      ];

      const createPromises = tasks.map(task =>
        request(app).post(baseUrl).send(task)
      );

      const responses = await Promise.all(createPromises);

      // All should succeed
      responses.forEach(response => {
        expect(response.status).to.equal(201);
      });

      // Verify all tasks exist
      const getAllResponse = await request(app)
        .get(baseUrl)
        .expect(200);

      expect(getAllResponse.body).to.have.lengthOf(3);
    });

    it('should maintain data integrity across operations', async () => {
      // Create
      const categoryId = await createCategory();
      const originalData = {
        identifier: 'TASK-046',
        responsibleTeam: 'Integrity Test',
        categoryId: categoryId,
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData)
        .expect(201);

      const identifier = createResponse.body.identifier;

      // Multiple reads should return consistent data
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .get(`${baseUrl}/${identifier}`)
          .expect(200);

        expect(response.body.responsibleTeam).to.equal(originalData.responsibleTeam);
        expect(response.body.mode).to.equal(originalData.mode);
        expect(response.body.status).to.equal(originalData.status);
      }

      // Update
      const updateData = {
        identifier,
        responsibleTeam: 'Updated',
        categoryId: categoryId,
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      await request(app).put(baseUrl).send(updateData).expect(201);

      // Multiple reads should return updated data consistently
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .get(`${baseUrl}/${identifier}`)
          .expect(200);

        expect(response.body.responsibleTeam).to.equal('Updated');
        expect(response.body.mode).to.equal('BLOCKING');
        expect(response.body.status).to.equal('COMPLETED');
      }
    });

  });

});
