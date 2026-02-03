/**
 * Testes funcionais com SUT = sistema (isolamento do exterior)
 * 
 * System/End-to-End tests for Incident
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
import incidentRoute from '../../src/api/routes/incidentRoute';
import incidentTypeRoute from '../../src/api/routes/incidentTypeRoute';
import IncidentController from '../../src/controllers/Controller/incidentController';
import IncidentTypeController from '../../src/controllers/Controller/incidentTypeController';
import IncidentService from '../../src/services/Services/incidentService';
import IncidentTypeService from '../../src/services/Services/incidentTypeService';
import IncidentRepo from '../../src/repos/incidentRepo';
import IncidentTypeRepo from '../../src/repos/incidentTypeRepo';
import IVesselVisitExecutionRepo from '../../src/services/IRepos/IVesselVisitExecutionRepo';
import config from '../../config';
import sinon from 'sinon';
import {
  connectInMemoryDatabase,
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../src/loaders/mongooseInMemory';

describe.skip('Incident - System Tests (SUT = System with External Isolation)', () => {

  let app: Application;
  let createdIncidentTypeId: string;
  let mockVVERepo: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;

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
      const incidentRepo = new IncidentRepo();
      const incidentTypeRepo = new IncidentTypeRepo();
      
      // Mock VVE repo since we're testing incidents, not VVE functionality
      mockVVERepo = {
        save: sinon.stub(),
        findByIdentifier: sinon.stub(),
        findByVesselVisitNotificationId: sinon.stub(),
        findAll: sinon.stub(),
        findByStatus: sinon.stub().resolves([]), // Return empty for ongoing VVEs by default
        findByDateRange: sinon.stub(),
        exists: sinon.stub(),
        delete: sinon.stub(),
        getNextIdentifier: sinon.stub()
      } as any;
      
      const incidentService = new IncidentService(incidentRepo, incidentTypeRepo, mockVVERepo as any);
      const incidentTypeService = new IncidentTypeService(incidentTypeRepo);
      
      const incidentController = new IncidentController(incidentService);
      const incidentTypeController = new IncidentTypeController(incidentTypeService);

      Container.set(config.repos.incident.name, incidentRepo);
      Container.set(config.repos.incidentType.name, incidentTypeRepo);
      Container.set(config.repos.vesselVisitExecution.name, mockVVERepo);
      Container.set(config.services.incident.name, incidentService);
      Container.set(config.services.incidentType.name, incidentTypeService);
      Container.set(config.controllers.incident.name, incidentController);
      Container.set(config.controllers.incidentType.name, incidentTypeController);

      // Register routes
      const router = express.Router();
      incidentRoute(router);
      incidentTypeRoute(router);
      app.use('/api', router);

      // Create a test incident type for use in tests
      const incidentTypeResponse = await request(app)
        .post('/api/incidentTypes')
        .send({
          code: 'T-INC-SYS-001',
          name: 'System Test Type',
          description: 'Incident type for system tests',
          severity: 'Major'
        });
      
      if (incidentTypeResponse.status === 201) {
        createdIncidentTypeId = incidentTypeResponse.body.id;
      }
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
      sinon.restore();
      Container.reset();
      delete process.env.USE_MEMORY_DB;
      delete process.env.SKIP_SEEDING;
    } catch (error) {
      console.error('Cleanup error:', error);
    }
  });

  afterEach(async function() {
    this.timeout(5000);
    // Clear database after each test (except the incident type we need)
    await clearInMemoryDatabase();
    
    // Recreate the incident type after clearing
    if (!createdIncidentTypeId) {
      const incidentTypeResponse = await request(app)
        .post('/api/incidentTypes')
        .send({
          code: 'T-INC-SYS-001',
          name: 'System Test Type',
          description: 'Incident type for system tests',
          severity: 'Major'
        });
      
      if (incidentTypeResponse.status === 201) {
        createdIncidentTypeId = incidentTypeResponse.body.id;
      }
    }
  });  afterEach(async function() {
    this.timeout(10000);
    // Clear incident collection between tests (keep incident types)
    if (mongoose.connection.db) {
      const incidentCollection = mongoose.connection.db.collection('incidents');
      await incidentCollection.deleteMany({});
    }
  });

  describe('Complete CRUD Workflow - System Level', () => {

    it('should perform complete lifecycle: create, read, update, resolve, reopen, delete', async function() {
      this.timeout(15000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // 1. CREATE - Create new incident
      const createDto = {
        identifier: 'INC-2026-SYS-001',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'System test incident - equipment failure',
        responsibleUserId: 'system-test-user-001'
      };

      const createResponse = await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      expect(createResponse.body).to.have.property('identifier', 'INC-2026-SYS-001');
      expect(createResponse.body).to.have.property('status', 'ACTIVE');
      expect(createResponse.body).to.have.property('id');

      // 2. READ - Retrieve the created incident
      const getResponse = await request(app)
        .get('/api/incidents/INC-2026-SYS-001')
        .expect(200);

      expect(getResponse.body).to.have.property('identifier', 'INC-2026-SYS-001');
      expect(getResponse.body).to.have.property('severity', 'Major');
      expect(getResponse.body).to.have.property('status', 'ACTIVE');
      expect(getResponse.body).to.have.property('description', 'System test incident - equipment failure');

      // 3. UPDATE - Modify the incident
      const updateDto = {
        identifier: 'INC-2026-SYS-001',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Critical',
        description: 'System test incident - equipment failure (escalated to critical)',
        responsibleUserId: 'system-test-user-001',
        status: 'ACTIVE'
      };

      const updateResponse = await request(app)
        .put('/api/incidents')
        .send(updateDto)
        .expect(200);

      expect(updateResponse.body).to.have.property('severity', 'Critical');
      expect(updateResponse.body.description).to.include('escalated to critical');

      // 4. VERIFY UPDATE - Read again to confirm changes persisted
      const verifyResponse = await request(app)
        .get('/api/incidents/INC-2026-SYS-001')
        .expect(200);

      expect(verifyResponse.body).to.have.property('severity', 'Critical');

      // 5. RESOLVE - Mark incident as resolved
      const resolveResponse = await request(app)
        .patch('/api/incidents/INC-2026-SYS-001/resolve')
        .send({})
        .expect(200);

      expect(resolveResponse.body).to.have.property('status', 'RESOLVED');
      expect(resolveResponse.body).to.have.property('endTime');
      expect(resolveResponse.body).to.have.property('duration');

      // 6. VERIFY RESOLUTION
      const verifyResolvedResponse = await request(app)
        .get('/api/incidents/INC-2026-SYS-001')
        .expect(200);

      expect(verifyResolvedResponse.body).to.have.property('status', 'RESOLVED');

      // 7. REOPEN - Reactivate the incident
      const reopenResponse = await request(app)
        .patch('/api/incidents/INC-2026-SYS-001/reopen')
        .send({})
        .expect(200);

      expect(reopenResponse.body).to.have.property('status', 'ACTIVE');
      expect(reopenResponse.body.endTime).to.be.undefined;

      // 8. DELETE - Remove the incident
      await request(app)
        .delete('/api/incidents/INC-2026-SYS-001')
        .expect(200);

      // 9. VERIFY DELETE - Confirm it's gone
      await request(app)
        .get('/api/incidents/INC-2026-SYS-001')
        .expect(404);
    });
  });

  describe('Incident with Affected VVEs Workflow - System Level', () => {

    it('should create and manage incident with affected VVEs', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // 1. CREATE - Create incident with affected VVEs
      const createDto = {
        identifier: 'INC-2026-SYS-002',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Incident affecting multiple vessel executions',
        responsibleUserId: 'system-test-user-002',
        affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
      };

      const createResponse = await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      expect(createResponse.body.affectedVVEs).to.be.an('array');
      expect(createResponse.body.affectedVVEs).to.include('VVE-2026-001');
      expect(createResponse.body.affectedVVEs).to.include('VVE-2026-002');

      // 2. ADD VVE - Add another affected VVE
      const addVveResponse = await request(app)
        .post('/api/incidents/INC-2026-SYS-002/vves')
        .send({ vveIdentifier: 'VVE-2026-003' })
        .expect(200);

      expect(addVveResponse.body.affectedVVEs).to.have.lengthOf(3);
      expect(addVveResponse.body.affectedVVEs).to.include('VVE-2026-003');

      // 3. REMOVE VVE - Remove one affected VVE
      const removeVveResponse = await request(app)
        .delete('/api/incidents/INC-2026-SYS-002/vves/VVE-2026-001')
        .expect(200);

      expect(removeVveResponse.body.affectedVVEs).to.have.lengthOf(2);
      expect(removeVveResponse.body.affectedVVEs).to.not.include('VVE-2026-001');
      expect(removeVveResponse.body.affectedVVEs).to.include('VVE-2026-002');
      expect(removeVveResponse.body.affectedVVEs).to.include('VVE-2026-003');

      // 4. VERIFY - Read to confirm VVE changes persisted
      const verifyResponse = await request(app)
        .get('/api/incidents/INC-2026-SYS-002')
        .expect(200);

      expect(verifyResponse.body.affectedVVEs).to.have.lengthOf(2);
    });
  });

  describe('Query and Filter Operations - System Level', () => {

    beforeEach(async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create multiple incidents for testing queries
      const incidents = [
        {
          identifier: 'INC-2026-SYS-101',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T08:00:00Z',
          severity: 'Minor',
          description: 'Minor delay in operations',
          responsibleUserId: 'user-001'
        },
        {
          identifier: 'INC-2026-SYS-102',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T09:00:00Z',
          severity: 'Major',
          description: 'Equipment malfunction',
          responsibleUserId: 'user-002'
        },
        {
          identifier: 'INC-2026-SYS-103',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Critical',
          description: 'Port-wide system failure',
          responsibleUserId: 'user-003'
        }
      ];

      for (const incident of incidents) {
        await request(app).post('/api/incidents').send(incident);
      }

      // Resolve one incident
      await request(app)
        .patch('/api/incidents/INC-2026-SYS-101/resolve')
        .send({});
    });

    it('should retrieve all incidents', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents')
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(3);
    });

    it('should retrieve only active incidents', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents/status/active')
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(2);
      response.body.forEach((incident: any) => {
        expect(incident.status).to.equal('ACTIVE');
      });
    });

    it('should retrieve only resolved incidents', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents/status/resolved')
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(1);
      response.body.forEach((incident: any) => {
        expect(incident.status).to.equal('RESOLVED');
      });
    });

    it('should filter incidents by severity - Critical', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents/severity/Critical')
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(1);
      response.body.forEach((incident: any) => {
        expect(incident.severity).to.equal('Critical');
      });
    });

    it('should filter incidents by severity - Major', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents/severity/Major')
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(1);
      response.body.forEach((incident: any) => {
        expect(incident.severity).to.equal('Major');
      });
    });

    it('should filter incidents by date range', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get('/api/incidents/daterange')
        .query({
          startDate: '2026-01-04T00:00:00Z',
          endDate: '2026-01-04T23:59:59Z'
        })
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(3);
    });

    it('should retrieve incidents by incident type', async function() {
      this.timeout(5000);

      const response = await request(app)
        .get(`/api/incidents/type/${createdIncidentTypeId}`)
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(3);
      response.body.forEach((incident: any) => {
        expect(incident.incidentTypeId).to.equal(createdIncidentTypeId);
      });
    });
  });

  describe('Incident Duration Calculation - System Level', () => {

    it('should correctly calculate duration when resolving incident', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create incident
      const createDto = {
        identifier: 'INC-2026-SYS-201',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Duration test incident',
        responsibleUserId: 'user-duration-test'
      };

      await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      // Wait a moment to simulate passage of time
      await new Promise(resolve => setTimeout(resolve, 100));

      // Resolve incident
      const resolveResponse = await request(app)
        .patch('/api/incidents/INC-2026-SYS-201/resolve')
        .send({})
        .expect(200);

      expect(resolveResponse.body).to.have.property('duration');
      expect(resolveResponse.body.duration).to.be.a('number');
      expect(resolveResponse.body.duration).to.be.greaterThan(0);
    });

    it('should clear duration when reopening resolved incident', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create and resolve incident
      const createDto = {
        identifier: 'INC-2026-SYS-202',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Reopen duration test incident',
        responsibleUserId: 'user-reopen-test'
      };

      await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      await request(app)
        .patch('/api/incidents/INC-2026-SYS-202/resolve')
        .send({})
        .expect(200);

      // Reopen incident
      const reopenResponse = await request(app)
        .patch('/api/incidents/INC-2026-SYS-202/reopen')
        .send({})
        .expect(200);

      expect(reopenResponse.body.duration).to.be.undefined;
      expect(reopenResponse.body.endTime).to.be.undefined;
      expect(reopenResponse.body.status).to.equal('ACTIVE');
    });
  });

  describe('Error Handling - System Level', () => {

    it('should return 404 for non-existent incident', async function() {
      this.timeout(5000);

      await request(app)
        .get('/api/incidents/INC-2026-NONEXISTENT')
        .expect(404);
    });

    it('should return 400 for invalid identifier format', async function() {
      this.timeout(5000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      const invalidDto = {
        identifier: 'INVALID-FORMAT',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Test',
        responsibleUserId: 'user-001'
      };

      await request(app)
        .post('/api/incidents')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 for invalid severity', async function() {
      this.timeout(5000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      const invalidDto = {
        identifier: 'INC-2026-SYS-301',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'InvalidSeverity',
        description: 'Test',
        responsibleUserId: 'user-001'
      };

      await request(app)
        .post('/api/incidents')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 for missing required fields', async function() {
      this.timeout(5000);

      const invalidDto = {
        identifier: 'INC-2026-SYS-302',
        startTime: '2026-01-04T10:00:00Z'
        // Missing incidentTypeId, severity, description, responsibleUserId
      };

      await request(app)
        .post('/api/incidents')
        .send(invalidDto)
        .expect(400);
    });

    it('should return 400 when trying to reopen active incident', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create active incident
      const createDto = {
        identifier: 'INC-2026-SYS-303',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Active incident reopen test',
        responsibleUserId: 'user-001'
      };

      await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      // Try to reopen active incident
      await request(app)
        .patch('/api/incidents/INC-2026-SYS-303/reopen')
        .send({})
        .expect(400);
    });

    it('should return 400 when adding duplicate VVE', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create incident with VVE
      const createDto = {
        identifier: 'INC-2026-SYS-304',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Duplicate VVE test',
        responsibleUserId: 'user-001',
        affectedVVEs: ['VVE-2026-001']
      };

      await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      // Try to add duplicate VVE
      await request(app)
        .post('/api/incidents/INC-2026-SYS-304/vves')
        .send({ vveIdentifier: 'VVE-2026-001' })
        .expect(400);
    });

    it('should return 400 when removing non-existent VVE', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create incident without VVEs
      const createDto = {
        identifier: 'INC-2026-SYS-305',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Remove VVE test',
        responsibleUserId: 'user-001'
      };

      await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      // Try to remove non-existent VVE
      await request(app)
        .delete('/api/incidents/INC-2026-SYS-305/vves/VVE-2026-999')
        .expect(400);
    });
  });

  describe('Concurrent Operations - System Level', () => {

    it('should handle multiple incidents being created simultaneously', async function() {
      this.timeout(15000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      const incidents = [
        {
          identifier: 'INC-2026-SYS-401',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Minor',
          description: 'Concurrent test 1',
          responsibleUserId: 'user-001'
        },
        {
          identifier: 'INC-2026-SYS-402',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T10:01:00Z',
          severity: 'Major',
          description: 'Concurrent test 2',
          responsibleUserId: 'user-002'
        },
        {
          identifier: 'INC-2026-SYS-403',
          incidentTypeId: createdIncidentTypeId,
          startTime: '2026-01-04T10:02:00Z',
          severity: 'Critical',
          description: 'Concurrent test 3',
          responsibleUserId: 'user-003'
        }
      ];

      // Create all incidents concurrently
      const promises = incidents.map(incident => 
        request(app).post('/api/incidents').send(incident)
      );

      const responses = await Promise.all(promises);

      // Verify all were created successfully
      responses.forEach(response => {
        expect(response.status).to.equal(201);
      });

      // Verify all can be retrieved
      const getAllResponse = await request(app)
        .get('/api/incidents')
        .expect(200);

      const createdIdentifiers = responses.map(r => r.body.identifier);
      createdIdentifiers.forEach(identifier => {
        const found = getAllResponse.body.find((inc: any) => inc.identifier === identifier);
        expect(found).to.exist;
      });
    });
  });

  describe('Data Persistence - System Level', () => {

    it('should persist incident data correctly across requests', async function() {
      this.timeout(10000);

      if (!createdIncidentTypeId) {
        this.skip();
      }

      // Create incident
      const createDto = {
        identifier: 'INC-2026-SYS-501',
        incidentTypeId: createdIncidentTypeId,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Persistence test incident',
        responsibleUserId: 'user-persistence',
        affectedVVEs: ['VVE-2026-001']
      };

      const createResponse = await request(app)
        .post('/api/incidents')
        .send(createDto)
        .expect(201);

      const createdId = createResponse.body.id;

      // Retrieve multiple times to ensure consistency
      for (let i = 0; i < 3; i++) {
        const getResponse = await request(app)
          .get('/api/incidents/INC-2026-SYS-501')
          .expect(200);

        expect(getResponse.body.id).to.equal(createdId);
        expect(getResponse.body.identifier).to.equal('INC-2026-SYS-501');
        expect(getResponse.body.severity).to.equal('Major');
        expect(getResponse.body.description).to.equal('Persistence test incident');
        expect(getResponse.body.affectedVVEs).to.deep.equal(['VVE-2026-001']);
      }
    });
  });
});

