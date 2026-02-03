/*
/!**
 * Testes funcionais de caixa opaca com SUT = aplicação
 *
 * Application tests for IncidentType API
 * Testing through HTTP API (Controller + Service + Repository + Domain)
 * Uses in-memory MongoDB for real data persistence
 *!/

import 'reflect-metadata';
import { expect } from 'chai';
import request from 'supertest';
import express, { Application } from 'express';
import { Container } from 'typedi';
import {
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../src/loaders/mongooseInMemory';

describe('IncidentType - Application Tests (SUT = Application)', () => {

  let app: Application;
  const baseUrl = '/api/incidentTypes';

  before(async function() {
    // Increase timeout for application startup - data seeder takes time
    this.timeout(30000);

    // Set environment variables
    process.env.USE_MEMORY_DB = 'true';
    // DON'T skip seeding - complementaryTask tests work with seeding enabled

    // Create Express app
    app = express();

    try {
      // Load all loaders (express, dependency injection, etc.)
      await require('../../src/loaders').default({ expressApp: app });
      console.log('✅ Application loaded successfully');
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
      console.log('🧹 Database cleared');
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

  describe('POST /api/incidentTypes - Create IncidentType', () => {

    it('should create incident type successfully and return 201', async () => {
      // Arrange - Use a unique code that won't collide with seeded data (T-INC001 to T-INC011)
      const dto = {
        code: 'T-INC100',  // Valid format: T-INC###
        name: 'Equipment Failure',
        description: 'Equipment-related incidents',
        severity: 'Major'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect('Content-Type', /json/)
        .expect(201);

      // Assert
      expect(response.body).to.have.property('code', 'T-INC100');
      expect(response.body).to.have.property('name', 'Equipment Failure');
      expect(response.body).to.have.property('severity', 'Major');
    });

    it('should return 400 when code already exists', async () => {
      // Arrange - Create first, then try to duplicate
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC101',
          name: 'First Type',
          description: 'First description',
          severity: 'Major'
        })
        .expect(201);

      const dto = {
        code: 'T-INC101', // Duplicate code
        name: 'Duplicate Type',
        description: 'This should fail',
        severity: 'Major'
      };

      // Act - Try to create with existing code
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(400);

      // Assert
      expect(response.body).to.have.property('error');
    });

    it('should return 400 when required fields are missing', async () => {
      // Arrange
      const dto = {
        code: 'T-INC200'  // Valid format but missing other required fields
        // Missing name, description, severity
      };

      // Act - Expect 400 from validation middleware (celebrate)
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(400);

      // Assert - celebrate returns errors in specific format
      expect(response.body).to.satisfy((body: any) =>
        body.hasOwnProperty('statusCode') || body.hasOwnProperty('errors')
      );
    });

    it('should create incident type with parent and return 201', async () => {
      // Arrange - Create parent first
      const parentResponse = await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC300',
          name: 'Parent Type',
          description: 'Parent description',
          severity: 'Major'
        })
        .expect(201);

      const dto = {
        code: 'T-INC301',
        name: 'Child Type',
        description: 'Child description',
        severity: 'Minor',
        parentTypeId: parentResponse.body.id
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(201);

      // Assert
      expect(response.body).to.have.property('code', 'T-INC301');
      expect(response.body).to.have.property('parentTypeId', parentResponse.body.id);
    });

    it('should return 400 when parent type does not exist', async () => {
      // Arrange
      const dto = {
        code: 'T-INC400',
        name: 'Child Type',
        description: 'Child description',
        severity: 'Minor',
        parentTypeId: '507f1f77bcf86cd799439011' // Non-existent ID
      };

      // Act - Expect 400 as service validation fails
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(400);

      // Assert
      expect(response.body).to.have.property('error');
    });
  });

  describe('PUT /api/incidentTypes - Update IncidentType', () => {

    it('should update incident type successfully and return 200', async () => {
      // Arrange - Create incident type first
      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC500',
          name: 'Original Name',
          description: 'Original description',
          severity: 'Minor'
        })
        .expect(201);

      const updateDto = {
        code: 'T-INC500',
        name: 'Updated Name',
        description: 'Updated description',
        severity: 'Major'
      };

      // Act
      const response = await request(app)
        .put(`${baseUrl}/T-INC500`)
        .send(updateDto)
        .expect(200);

      // Assert
      expect(response.body).to.have.property('name', 'Updated Name');
      expect(response.body).to.have.property('description', 'Updated description');
      expect(response.body).to.have.property('severity', 'Major');
    });

    it('should return 404 when incident type not found', async () => {
      // Arrange
      const updateDto = {
        code: 'T-INC999',  // Valid format but doesn't exist
        name: 'Test',
        description: 'Test',
        severity: 'Major'
      };

      // Act - Controller returns 404 for not found
      const response = await request(app)
        .put(`${baseUrl}/T-INC999`)
        .send(updateDto)
        .expect(404);

      // Assert
      expect(response.body).to.satisfy((body: any) =>
        body.hasOwnProperty('error') || body.hasOwnProperty('errors')
      );
    });

    it('should return 400 when trying to set self as parent', async () => {
      // Arrange
      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC600',
          name: 'Test Type',
          description: 'Test',
          severity: 'Major'
        })
        .expect(201);

      const updateDto = {
        code: 'T-INC600',
        name: 'Test Type',
        description: 'Test',
        severity: 'Major',
        parentTypeId: createResponse.body.id
      };

      // Act
      const response = await request(app)
        .put(`${baseUrl}/T-INC600`)
        .send(updateDto)
        .expect(400);

      // Assert
      expect(response.body).to.have.property('error');
    });
  });

  describe('GET /api/incidentTypes/:code - Get IncidentType by Code', () => {

    it('should retrieve incident type successfully and return 200', async () => {
      // Arrange - Create incident type first since DB is cleared between tests
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC001',
          name: 'Test Type',
          description: 'Test description',
          severity: 'Major'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .get(`${baseUrl}/T-INC001`)
        .expect(200);

      // Assert
      expect(response.body).to.have.property('code', 'T-INC001');
      expect(response.body).to.have.property('name');
      expect(response.body).to.have.property('severity');
    });

    it('should return 404 when incident type not found', async () => {
      // Act
      const response = await request(app)
        .get(`${baseUrl}/T-INC-NONEXISTENT`)
        .expect(404);

      // Assert
      expect(response.body).to.have.property('error');
    });

    it('should retrieve incident type with parent name', async () => {
      // Arrange - Create parent
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC700',
          name: 'Parent Type',
          description: 'Parent description',
          severity: 'Major'
        })
        .expect(201);

      const parentResponse = await request(app)
        .get(`${baseUrl}/T-INC700`)
        .expect(200);

      // Create child
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC701',
          name: 'Child Type',
          description: 'Child description',
          severity: 'Minor',
          parentTypeId: parentResponse.body.id
        })
        .expect(201);

      // Act
      const response = await request(app)
        .get(`${baseUrl}/T-INC701`)
        .expect(200);

      // Assert
      expect(response.body).to.have.property('code', 'T-INC701');
      expect(response.body).to.have.property('parentTypeName', 'Parent Type');
    });
  });

  describe('GET /api/incidentTypes - Get All IncidentTypes', () => {

    it('should retrieve all incident types and return 200', async () => {
      // Arrange
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC001',
          name: 'Type 1',
          description: 'Description 1',
          severity: 'Major'
        })
        .expect(201);

      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-INC002',
          name: 'Type 2',
          description: 'Description 2',
          severity: 'Minor'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(2);
    });

    it('should return empty array when no incident types exist', async () => {
      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(0);
    });
  });

  describe('DELETE /api/incidentTypes/:code - Delete IncidentType', () => {

    it('should delete incident type successfully and return 200', async () => {
      // Arrange
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-TEST-800',
          name: 'Test Type',
          description: 'Test description',
          severity: 'Major'
        })
        .expect(201);

      // Act
      await request(app)
        .delete(`${baseUrl}/T-TEST-800`)
        .expect(200);

      // Verify it's gone
      await request(app)
        .get(`${baseUrl}/T-TEST-800`)
        .expect(404);
    });

    it('should return 400 when trying to delete incident type with children', async () => {
      // Arrange - Create parent
      const parentResponse = await request(app)
        .post(baseUrl)
        .send({
          code: 'T-TEST-900',
          name: 'Parent Type',
          description: 'Parent description',
          severity: 'Major'
        })
        .expect(201);

      // Create child
      await request(app)
        .post(baseUrl)
        .send({
          code: 'T-TEST-901',
          name: 'Child Type',
          description: 'Child description',
          severity: 'Minor',
          parentTypeId: parentResponse.body.id
        })
        .expect(201);

      // Act - Try to delete parent - expect 400 as per API spec
      const response = await request(app)
        .delete(`${baseUrl}/T-TEST-900`)
        .expect(400);

      // Assert
      expect(response.body).to.satisfy((body: any) =>
        body.hasOwnProperty('error') || body.hasOwnProperty('errors')
      );
    });

    it('should return 404 when incident type not found', async () => {
      // Act - API returns 404 for not found
      const response = await request(app)
        .delete(`${baseUrl}/T-INC999`)
        .expect(404);

      // Assert
      expect(response.body).to.satisfy((body: any) =>
        body.hasOwnProperty('error') || body.hasOwnProperty('errors')
      );
    });
  });
});

*/
