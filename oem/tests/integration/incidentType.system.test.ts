/**
 * Testes funcionais com SUT = sistema (isolamento do exterior)
 * 
 * System/End-to-End tests for IncidentType
 * Testing the complete system with database (in-memory) and external dependencies isolated
 * 
 * Note: These tests require MongoDB. If mongodb-memory-server causes issues,
 * you can skip these tests or configure to use a test MongoDB instance.
 */

import 'reflect-metadata';
import { expect } from 'chai';
import request from 'supertest';
import express, { Application } from 'express';
import { Container } from 'typedi';
import bodyParser from 'body-parser';
import mongoose from 'mongoose';
import incidentTypeRoute from '../../src/api/routes/incidentTypeRoute';
import IncidentTypeController from '../../src/controllers/Controller/incidentTypeController';
import IncidentTypeService from '../../src/services/Services/incidentTypeService';
import IncidentTypeRepo from '../../src/repos/incidentTypeRepo';
import config from '../../config';
import {
  connectInMemoryDatabase,
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../src/loaders/mongooseInMemory';

describe.skip('IncidentType - System Tests (SUT = System with External Isolation)', () => {

  let app: Application;

  before(async function() {
    this.timeout(60000); // Increase timeout for MongoDB setup

    try {
      // Set environment variables BEFORE connecting
      process.env.USE_MEMORY_DB = 'true';
      process.env.SKIP_SEEDING = 'true'; // Don't seed for system tests
      
      // Connect to in-memory database for testing
      await connectInMemoryDatabase();
      
      // Setup Express app
      app = express();
      app.use(bodyParser.json());

      // Setup real dependencies (but with test database)
      const incidentTypeRepo = new IncidentTypeRepo();
      const incidentTypeService = new IncidentTypeService(incidentTypeRepo);
      const incidentTypeController = new IncidentTypeController(incidentTypeService);

      Container.set(config.repos.incidentType.name, incidentTypeRepo);
      Container.set(config.services.incidentType.name, incidentTypeService);
      Container.set(config.controllers.incidentType.name, incidentTypeController);

      // Register routes
      const router = express.Router();
      incidentTypeRoute(router);
      app.use('/api', router);
    } catch (error) {
      console.error('Failed to setup test database:', error);
      throw error;
    }
  });

  after(async function() {
    this.timeout(30000);
    // Cleanup
    try {
      await closeInMemoryDatabase();
      Container.reset();
      delete process.env.USE_MEMORY_DB;
      delete process.env.SKIP_SEEDING;
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  });

  afterEach(async function() {
    this.timeout(5000);
    // Clear database after each test
    await clearInMemoryDatabase();
  });

  describe('Complete CRUD Workflow - System Level', () => {

    it('should perform complete lifecycle: create, read, update, delete', async function() {
      this.timeout(10000);

      // 1. CREATE - Create new incident type
      const createDto = {
        code: 'T-INC001',
        name: 'Equipment Failure',
        description: 'Failures related to port equipment',
        severity: 'Major'
      };

      const createResponse = await request(app)
        .post('/api/incidentTypes')
        .send(createDto)
        .expect(201);

      expect(createResponse.body).to.have.property('code', 'T-INC001');
      expect(createResponse.body).to.have.property('id');
      const incidentTypeId = createResponse.body.id;

      // 2. READ - Retrieve the created incident type
      const getResponse = await request(app)
        .get('/api/incidentTypes/T-INC001')
        .expect(200);

      expect(getResponse.body).to.have.property('code', 'T-INC001');
      expect(getResponse.body).to.have.property('name', 'Equipment Failure');
      expect(getResponse.body).to.have.property('severity', 'Major');

      // 3. UPDATE - Modify the incident type
      const updateDto = {
        code: 'T-INC001',
        name: 'Equipment Failure - Updated',
        description: 'Updated description for equipment failures',
        severity: 'Critical'
      };

      const updateResponse = await request(app)
        .put('/api/incidentTypes')
        .send(updateDto)
        .expect(200);

      expect(updateResponse.body).to.have.property('name', 'Equipment Failure - Updated');
      expect(updateResponse.body).to.have.property('severity', 'Critical');

      // 4. VERIFY UPDATE - Read again to confirm changes persisted
      const verifyResponse = await request(app)
        .get('/api/incidentTypes/T-INC001')
        .expect(200);

      expect(verifyResponse.body).to.have.property('name', 'Equipment Failure - Updated');
      expect(verifyResponse.body).to.have.property('severity', 'Critical');

      // 5. DELETE - Remove the incident type
      await request(app)
        .delete('/api/incidentTypes/T-INC001')
        .expect(200);

      // 6. VERIFY DELETE - Confirm it's gone
      await request(app)
        .get('/api/incidentTypes/T-INC001')
        .expect(404);
    });
  });

  describe('Hierarchical Workflow - System Level', () => {

    it('should create and manage hierarchical incident types', async function() {
      this.timeout(15000);

      // 1. Create root type
      const rootDto = {
        code: 'T-INC002',
        name: 'Environmental Conditions',
        description: 'Weather and environmental related incidents',
        severity: 'Major'
      };

      const rootResponse = await request(app)
        .post('/api/incidentTypes')
        .send(rootDto)
        .expect(201);

      const rootId = rootResponse.body.id;

      // 2. Create first child
      const child1Dto = {
        code: 'T-INC003',
        name: 'Fog',
        description: 'Heavy fog affecting operations',
        severity: 'Major',
        parentTypeId: rootId
      };

      const child1Response = await request(app)
        .post('/api/incidentTypes')
        .send(child1Dto)
        .expect(201);

      expect(child1Response.body).to.have.property('parentTypeId', rootId);

      // 3. Create second child
      const child2Dto = {
        code: 'T-INC004',
        name: 'Strong Winds',
        description: 'High wind speeds affecting crane operations',
        severity: 'Critical',
        parentTypeId: rootId
      };

      await request(app)
        .post('/api/incidentTypes')
        .send(child2Dto)
        .expect(201);

      // 4. Verify child has parent name populated
      const child1GetResponse = await request(app)
        .get('/api/incidentTypes/T-INC003')
        .expect(200);

      expect(child1GetResponse.body).to.have.property('parentTypeName', 'Environmental Conditions');

      // 5. Get all incident types
      const allResponse = await request(app)
        .get('/api/incidentTypes')
        .expect(200);

      expect(allResponse.body).to.have.lengthOf.at.least(3);
    });

    it('should prevent deleting parent with children', async function() {
      this.timeout(15000);

      // 1. Create parent
      const parentDto = {
        code: 'T-INC005',
        name: 'Operational Failures',
        description: 'Equipment and operational failures',
        severity: 'Major'
      };

      const parentResponse = await request(app)
        .post('/api/incidentTypes')
        .send(parentDto)
        .expect(201);

      const parentId = parentResponse.body.id;

      // 2. Create child
      const childDto = {
        code: 'T-INC006',
        name: 'Crane Malfunction',
        description: 'Crane equipment failures',
        severity: 'Critical',
        parentTypeId: parentId
      };

      await request(app)
        .post('/api/incidentTypes')
        .send(childDto)
        .expect(201);

      // 3. Try to delete parent (should fail)
      const deleteResponse = await request(app)
        .delete('/api/incidentTypes/T-INC005')
        .expect(400);

      expect(deleteResponse.body).to.have.property('error');
      expect(deleteResponse.body.error).to.include('children');

      // 4. Verify parent still exists
      await request(app)
        .get('/api/incidentTypes/T-INC005')
        .expect(200);

      // 5. Delete child first
      await request(app)
        .delete('/api/incidentTypes/T-INC006')
        .expect(200);

      // 6. Now delete parent (should succeed)
      await request(app)
        .delete('/api/incidentTypes/T-INC005')
        .expect(200);

      // 7. Verify both are gone
      await request(app)
        .get('/api/incidentTypes/T-INC005')
        .expect(404);

      await request(app)
        .get('/api/incidentTypes/T-INC006')
        .expect(404);
    });

    it('should prevent circular references', async function() {
      this.timeout(10000);

      // 1. Create parent
      const parentDto = {
        code: 'T-INC007',
        name: 'Parent Type',
        description: 'Parent',
        severity: 'Major'
      };

      const parentResponse = await request(app)
        .post('/api/incidentTypes')
        .send(parentDto)
        .expect(201);

      const parentId = parentResponse.body.id;

      // 2. Try to update parent to have itself as parent (should fail)
      const updateDto = {
        code: 'T-INC007',
        name: 'Parent Type',
        description: 'Parent',
        severity: 'Major',
        parentTypeId: parentId
      };

      const updateResponse = await request(app)
        .put('/api/incidentTypes')
        .send(updateDto)
        .expect(400);

      expect(updateResponse.body).to.have.property('error');
      expect(updateResponse.body.error).to.include('cannot be its own parent');
    });
  });

  describe('Validation and Business Rules - System Level', () => {

    it('should enforce unique code constraint', async function() {
      this.timeout(10000);

      // 1. Create first incident type
      const dto = {
        code: 'T-INC008',
        name: 'First Type',
        description: 'First',
        severity: 'Minor'
      };

      await request(app)
        .post('/api/incidentTypes')
        .send(dto)
        .expect(201);

      // 2. Try to create second with same code
      const duplicateDto = {
        code: 'T-INC008',
        name: 'Duplicate Type',
        description: 'Duplicate',
        severity: 'Major'
      };

      const duplicateResponse = await request(app)
        .post('/api/incidentTypes')
        .send(duplicateDto)
        .expect(400);

      expect(duplicateResponse.body).to.have.property('error');
      expect(duplicateResponse.body.error).to.include('already exists');
    });

    it('should enforce code format validation', async function() {
      this.timeout(10000);

      // Test invalid formats
      const invalidCodes = [
        'INC001',      // Missing T- prefix
        'T-INC01',     // Only 2 digits
        'T-INC0001',   // Too many digits
        'T-ABC001',    // Wrong prefix
        'invalid'      // Completely wrong
      ];

      for (const invalidCode of invalidCodes) {
        const dto = {
          code: invalidCode,
          name: 'Test',
          description: 'Test',
          severity: 'Minor'
        };

        const response = await request(app)
          .post('/api/incidentTypes')
          .send(dto)
          .expect(400);

        expect(response.body).to.have.property('error');
      }
    });

    it('should enforce severity validation', async function() {
      this.timeout(10000);

      // Valid severities
      const validSeverities = ['Minor', 'Major', 'Critical'];

      for (let i = 0; i < validSeverities.length; i++) {
        const dto = {
          code: `T-INC${String(9 + i).padStart(3, '0')}`,
          name: `Test ${validSeverities[i]}`,
          description: 'Test',
          severity: validSeverities[i]
        };

        await request(app)
          .post('/api/incidentTypes')
          .send(dto)
          .expect(201);
      }

      // Invalid severity
      const invalidDto = {
        code: 'T-INC012',
        name: 'Invalid Severity',
        description: 'Test',
        severity: 'SuperCritical'
      };

      const invalidResponse = await request(app)
        .post('/api/incidentTypes')
        .send(invalidDto)
        .expect(400);

      expect(invalidResponse.body).to.have.property('error');
    });

    it('should enforce required fields validation', async function() {
      this.timeout(10000);

      // Missing code
      await request(app)
        .post('/api/incidentTypes')
        .send({
          name: 'Test',
          description: 'Test',
          severity: 'Minor'
        })
        .expect(400);

      // Missing name
      await request(app)
        .post('/api/incidentTypes')
        .send({
          code: 'T-INC013',
          description: 'Test',
          severity: 'Minor'
        })
        .expect(400);

      // Missing description
      await request(app)
        .post('/api/incidentTypes')
        .send({
          code: 'T-INC014',
          name: 'Test',
          severity: 'Minor'
        })
        .expect(400);

      // Missing severity
      await request(app)
        .post('/api/incidentTypes')
        .send({
          code: 'T-INC015',
          name: 'Test',
          description: 'Test'
        })
        .expect(400);
    });
  });

  describe('Data Persistence - System Level', () => {

    it('should persist data across multiple requests', async function() {
      this.timeout(10000);

      // Create multiple incident types
      const types = [
        { code: 'T-INC016', name: 'Type 1', description: 'Desc 1', severity: 'Minor' },
        { code: 'T-INC017', name: 'Type 2', description: 'Desc 2', severity: 'Major' },
        { code: 'T-INC018', name: 'Type 3', description: 'Desc 3', severity: 'Critical' }
      ];

      // Create all types
      for (const type of types) {
        await request(app)
          .post('/api/incidentTypes')
          .send(type)
          .expect(201);
      }

      // Verify all are retrievable in separate requests
      for (const type of types) {
        const response = await request(app)
          .get(`/api/incidentTypes/${type.code}`)
          .expect(200);

        expect(response.body).to.have.property('code', type.code);
        expect(response.body).to.have.property('name', type.name);
      }

      // Verify all exist in getAll
      const allResponse = await request(app)
        .get('/api/incidentTypes')
        .expect(200);

      expect(allResponse.body.length).to.be.at.least(3);
    });
  });
});

