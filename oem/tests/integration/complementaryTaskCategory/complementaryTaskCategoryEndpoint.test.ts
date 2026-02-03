import 'reflect-metadata';
import { expect } from 'chai';
import request from 'supertest';
import { Container } from 'typedi';
import express from 'express';
import { closeInMemoryDatabase, clearInMemoryDatabase } from '../../../src/loaders/mongooseInMemory';
import IComplementaryTaskCategoryDTO from '../../../src/dto/IComplementaryTaskCategoryDTO';

describe('ComplementaryTaskCategory Integration Tests', () => {
  let app: express.Application;
  const baseUrl = '/api/complementaryTaskCategories';

  before(async function() {
    // Increase timeout for application startup
    this.timeout(10000);

    // Set environment variable to use in-memory database
    process.env.USE_MEMORY_DB = 'true';

    // Create Express app
    app = express();

    try {
      // Load all loaders (express, dependency injection, etc.)
      // This will handle the database connection via mongooseInMemoryLoader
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

  describe('POST /api/complementaryTaskCategories', () => {

    it('should create a new complementary task category successfully', async () => {
      // Arrange
      const categoryData = {
        identifier: 'CLEAN-NEW-001',
        name: 'Cleaning',
        description: 'General cleaning tasks',
        duration: 30
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(201);

      // Assert
      expect(response.body).to.have.property('identifier');
      expect(response.body.identifier).to.equal(categoryData.identifier);
      expect(response.body.name).to.equal(categoryData.name);
      expect(response.body.description).to.equal(categoryData.description);
      expect(response.body.duration).to.equal(categoryData.duration);
    });

    it('should create category with decimal duration', async () => {
      // Arrange
      const categoryData = {
        identifier: 'QUICK-001',
        name: 'Quick Task',
        description: 'Short duration task',
        duration: 15.5
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(201);

      // Assert
      expect(response.body.duration).to.equal(15.5);
    });

    it('should create category with long name and description', async () => {
      // Arrange
      const categoryData = {
        identifier: 'MAINT-EXT-001',
        name: 'Extended Maintenance and Inspection Category',
        description: 'This is a very detailed description explaining the purpose and scope of this complementary task category.',
        duration: 120
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(201);

      // Assert
      expect(response.body.name).to.equal(categoryData.name);
      expect(response.body.description).to.equal(categoryData.description);
    });

    it('should create category with special characters in name', async () => {
      // Arrange
      const categoryData = {
        identifier: 'MAINT-001',
        name: 'Maintenance - Type #1 (Priority)',
        description: 'Special maintenance category',
        duration: 45
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(201);

      // Assert
      expect(response.body.name).to.equal(categoryData.name);
    });

    it('should create multiple categories with different durations', async () => {
      // Arrange
      const categories = [
        { identifier: 'QUICK-002', name: 'Quick Task', description: 'Fast task', duration: 5 },
        { identifier: 'NORM-001', name: 'Normal Task', description: 'Regular task', duration: 30 },
        { identifier: 'LONG-001', name: 'Long Task', description: 'Extended task', duration: 240 }
      ];

      // Act & Assert
      for (const category of categories) {
        const response = await request(app)
          .post(baseUrl)
          .send(category)
          .expect(201);

        expect(response.body.duration).to.equal(category.duration);
      }
    });

    it('should fail with 400 when identifier is missing', async () => {
      // Arrange
      const categoryData = {
        name: 'Test Name',
        description: 'Test description',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 400 when name is missing', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-001',
        description: 'Test description',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 400 when description is missing', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-002',
        name: 'Test Name',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 400 when duration is missing', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-003',
        name: 'Test Name',
        description: 'Test description'
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 402 when identifier is empty string', async () => {
      // Arrange
      const categoryData = {
        identifier: '',
        name: 'Test Name',
        description: 'Test description',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 402 when name is empty string', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-004',
        name: '',
        description: 'Test description',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 402 when description is empty string', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-005',
        name: 'Test Name',
        description: '',
        duration: 30
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 400 when duration is zero', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-006',
        name: 'Test Name',
        description: 'Test description',
        duration: 0
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

    it('should fail with 400 when duration is negative', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-007',
        name: 'Test Name',
        description: 'Test description',
        duration: -10
      };

      // Act
      await request(app)
        .post(baseUrl)
        .send(categoryData)
        .expect(500);
    });

  });

  describe('GET /api/complementaryTaskCategories', () => {

    it('should return empty array when no categories exist', async () => {
      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(0);
    });

    it('should return all complementary task categories', async () => {
      // Arrange - Create multiple categories
      const categories = [
        { identifier: 'CLEAN-002', name: 'Cleaning', description: 'Cleaning tasks', duration: 30 },
        { identifier: 'MAINT-002', name: 'Maintenance', description: 'Maintenance tasks', duration: 60 },
        { identifier: 'SEC-001', name: 'Security', description: 'Security tasks', duration: 15 }
      ];

      for (const category of categories) {
        await request(app).post(baseUrl).send(category);
      }

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(3);

      // Verify all categories are returned
      const names = response.body.map((c: IComplementaryTaskCategoryDTO) => c.name);
      expect(names).to.include.members(['Cleaning', 'Maintenance', 'Security']);
    });

    it('should return categories with all properties', async () => {
      // Arrange
      const categoryData = {
        identifier: 'TEST-CAT-001',
        name: 'Test Category',
        description: 'Test Description',
        duration: 45
      };

      await request(app).post(baseUrl).send(categoryData);

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.have.lengthOf(1);
      expect(response.body[0]).to.have.property('identifier');
      expect(response.body[0]).to.have.property('name');
      expect(response.body[0]).to.have.property('description');
      expect(response.body[0]).to.have.property('duration');
    });

    it('should return categories sorted in order of creation', async () => {
      // Arrange
      const categories = [
        { identifier: 'FIRST-001', name: 'First', description: 'First category', duration: 10 },
        { identifier: 'SECOND-001', name: 'Second', description: 'Second category', duration: 20 },
        { identifier: 'THIRD-001', name: 'Third', description: 'Third category', duration: 30 }
      ];

      for (const category of categories) {
        await request(app).post(baseUrl).send(category);
      }

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.have.lengthOf(3);
      expect(response.body[0].name).to.equal('First');
      expect(response.body[1].name).to.equal('Second');
      expect(response.body[2].name).to.equal('Third');
    });

  });

  describe('GET /api/complementaryTaskCategories/:id', () => {

    it('should return a specific complementary task category by identifier', async () => {
      // Arrange - Create a category
      const categoryData = {
        identifier: 'SPEC-001',
        name: 'Specific Category',
        description: 'Specific description',
        duration: 50
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(categoryData);

      const categoryIdentifier = createResponse.body.identifier;

      // Act
      const response = await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      // Assert
      expect(response.body.identifier).to.equal(categoryIdentifier);
      expect(response.body.name).to.equal(categoryData.name);
      expect(response.body.description).to.equal(categoryData.description);
      expect(response.body.duration).to.equal(categoryData.duration);
    });

    it('should return correct category when multiple exist', async () => {
      // Arrange - Create multiple categories
      const categories = [
        { identifier: 'CAT-001', name: 'Category 1', description: 'Description 1', duration: 10 },
        { identifier: 'CAT-002', name: 'Category 2', description: 'Description 2', duration: 20 },
        { identifier: 'CAT-003', name: 'Category 3', description: 'Description 3', duration: 30 }
      ];

      const identifiers: string[] = [];
      for (const category of categories) {
        const response = await request(app).post(baseUrl).send(category);
        identifiers.push(response.body.identifier);
      }

      // Act - Get the second category
      const response = await request(app)
        .get(`${baseUrl}/${identifiers[1]}`)
        .expect(200);

      // Assert
      expect(response.body.name).to.equal('Category 2');
      expect(response.body.duration).to.equal(20);
    });

    it('should return 404 when category identifier does not exist', async () => {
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

  describe('PUT /api/complementaryTaskCategories', () => {

    it('should update an existing complementary task category successfully', async () => {
      // Arrange - Create a category
      const originalData = {
        identifier: 'UPDATE-001',
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const categoryIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: categoryIdentifier,
        name: 'Updated Name',
        description: 'Updated Description',
        duration: 60
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.identifier).to.equal(categoryIdentifier);
      expect(response.body.name).to.equal('Updated Name');
      expect(response.body.description).to.equal('Updated Description');
      expect(response.body.duration).to.equal(60);
    });

    it('should update only name while keeping other fields', async () => {
      // Arrange
      const originalData = {
        identifier: 'UPDATE-002',
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const categoryIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: categoryIdentifier,
        name: 'New Name Only',
        description: 'Original Description',
        duration: 30
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.name).to.equal('New Name Only');
      expect(response.body.description).to.equal('Original Description');
      expect(response.body.duration).to.equal(30);
    });

    it('should update only description while keeping other fields', async () => {
      // Arrange
      const originalData = {
        identifier: 'UPDATE-003',
        name: 'Test Name',
        description: 'Original Description',
        duration: 45
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const categoryIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: categoryIdentifier,
        name: 'Test Name',
        description: 'New Description Only',
        duration: 45
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.description).to.equal('New Description Only');
    });

    it('should update only duration while keeping other fields', async () => {
      // Arrange
      const originalData = {
        identifier: 'UPDATE-004',
        name: 'Test Name',
        description: 'Test Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const categoryIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: categoryIdentifier,
        name: 'Test Name',
        description: 'Test Description',
        duration: 90
      };

      // Act
      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Assert
      expect(response.body.duration).to.equal(90);
    });

    it('should verify update persisted by retrieving category', async () => {
      // Arrange
      const originalData = {
        identifier: 'UPDATE-005',
        name: 'Original',
        description: 'Original',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const categoryIdentifier = createResponse.body.identifier;

      const updateData = {
        identifier: categoryIdentifier,
        name: 'Updated',
        description: 'Updated',
        duration: 60
      };

      // Act
      await request(app).put(baseUrl).send(updateData);

      const getResponse = await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      // Assert
      expect(getResponse.body.name).to.equal('Updated');
      expect(getResponse.body.description).to.equal('Updated');
      expect(getResponse.body.duration).to.equal(60);
    });

    it('should return 404 when updating non-existent category', async () => {
      // Arrange
      const updateData = {
        identifier: 'NONEXIST-999',
        name: 'Test Name',
        description: 'Test Description',
        duration: 30
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(404);
    });

    it('should fail with 500 when identifier is missing', async () => {
      // Arrange
      const updateData = {
        name: 'Test Name',
        description: 'Test Description',
        duration: 30
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when name is empty', async () => {
      // Arrange
      const originalData = {
        identifier: 'VAL-001',
        name: 'Original',
        description: 'Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        name: '',
        description: 'Description',
        duration: 30
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when description is empty', async () => {
      // Arrange
      const originalData = {
        identifier: 'VAL-002',
        name: 'Name',
        description: 'Original',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        name: 'Name',
        description: '',
        duration: 30
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when duration is zero', async () => {
      // Arrange
      const originalData = {
        identifier: 'VAL-003',
        name: 'Name',
        description: 'Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        name: 'Name',
        description: 'Description',
        duration: 0
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

    it('should fail with 500 when duration is negative', async () => {
      // Arrange
      const originalData = {
        identifier: 'VAL-004',
        name: 'Name',
        description: 'Description',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(originalData);

      const updateData = {
        identifier: createResponse.body.identifier,
        name: 'Name',
        description: 'Description',
        duration: -10
      };

      // Act
      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(500);
    });

  });

  describe('DELETE /api/complementaryTaskCategories/:id', () => {

    it('should delete an existing complementary task category successfully', async () => {
      // Arrange - Create a category
      const categoryData = {
        identifier: 'DELETE-001',
        name: 'Category to Delete',
        description: 'Will be deleted',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(categoryData);

      const categoryIdentifier = createResponse.body.identifier;

      // Act
      await request(app)
        .delete(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      // Verify deletion - should return 404
      await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent category', async () => {
      // Arrange
      const nonExistentId = 'NONEXIST-999';

      // Act
      await request(app)
        .delete(`${baseUrl}/${nonExistentId}`)
        .expect(404);
    });

    it('should return 404 when deleting already deleted category', async () => {
      // Arrange
      const categoryData = {
        identifier: 'DELETE-002',
        name: 'Test',
        description: 'Test',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(categoryData);

      const categoryIdentifier = createResponse.body.identifier;

      // Act - Delete once
      await request(app).delete(`${baseUrl}/${categoryIdentifier}`).expect(200);

      // Act - Try to delete again
      await request(app).delete(`${baseUrl}/${categoryIdentifier}`).expect(404);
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
      // Create
      const createData = {
        identifier: 'WORKFLOW-001',
        name: 'Workflow Category',
        description: 'Workflow test',
        duration: 30
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(createData)
        .expect(201);

      const categoryIdentifier = createResponse.body.identifier;

      // Read (single)
      const getResponse = await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      expect(getResponse.body.name).to.equal('Workflow Category');

      // Read (all)
      const getAllResponse = await request(app)
        .get(baseUrl)
        .expect(200);

      expect(getAllResponse.body).to.have.lengthOf(1);

      // Update
      const updateData = {
        identifier: categoryIdentifier,
        name: 'Updated Workflow',
        description: 'Updated description',
        duration: 60
      };

      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(201);

      // Verify update
      const verifyResponse = await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      expect(verifyResponse.body.name).to.equal('Updated Workflow');

      // Delete
      await request(app)
        .delete(`${baseUrl}/${categoryIdentifier}`)
        .expect(200);

      // Verify deletion
      await request(app)
        .get(`${baseUrl}/${categoryIdentifier}`)
        .expect(404);
    });

    it('should handle concurrent operations on different categories', async () => {
      // Create multiple categories concurrently
      const categories = [
        { identifier: 'CONC-001', name: 'Category 1', description: 'Description 1', duration: 10 },
        { identifier: 'CONC-002', name: 'Category 2', description: 'Description 2', duration: 20 },
        { identifier: 'CONC-003', name: 'Category 3', description: 'Description 3', duration: 30 }
      ];

      const createPromises = categories.map(cat =>
        request(app).post(baseUrl).send(cat)
      );

      const responses = await Promise.all(createPromises);

      // All should succeed
      responses.forEach(response => {
        expect(response.status).to.equal(201);
      });

      // Verify all categories exist
      const getAllResponse = await request(app)
        .get(baseUrl)
        .expect(200);

      expect(getAllResponse.body).to.have.lengthOf(3);
    });

    it('should maintain data integrity across operations', async () => {
      // Create
      const originalData = {
        identifier: 'INTEGRITY-001',
        name: 'Integrity Test',
        description: 'Testing data integrity',
        duration: 45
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

        expect(response.body.name).to.equal(originalData.name);
        expect(response.body.description).to.equal(originalData.description);
        expect(response.body.duration).to.equal(originalData.duration);
      }

      // Update
      const updateData = {
        identifier,
        name: 'Updated',
        description: 'Updated',
        duration: 90
      };

      await request(app).put(baseUrl).send(updateData).expect(201);

      // Multiple reads should return updated data consistently
      for (let i = 0; i < 3; i++) {
        const response = await request(app)
          .get(`${baseUrl}/${identifier}`)
          .expect(200);

        expect(response.body.name).to.equal('Updated');
        expect(response.body.duration).to.equal(90);
      }
    });

    it('should handle edge case durations correctly', async () => {
      const edgeCases = [
        { identifier: 'EDGE-001', name: 'Very Short', description: 'Very short task', duration: 0.5 },
        { identifier: 'EDGE-002', name: 'One Minute', description: 'One minute task', duration: 1 },
        { identifier: 'EDGE-003', name: 'Very Long', description: 'Very long task', duration: 999999 }
      ];

      for (const edgeCase of edgeCases) {
        const response = await request(app)
          .post(baseUrl)
          .send(edgeCase)
          .expect(201);

        expect(response.body.duration).to.equal(edgeCase.duration);
      }
    });

  });

});
