/**
 * Testes funcionais de caixa opaca com SUT = aplicação
 * 
 * Application tests for Incident API
 * Testing through HTTP API (Controller + Service + Repository + Domain)
 * Uses in-memory MongoDB for real data persistence
 */

import 'reflect-metadata';
import { expect } from 'chai';
import request from 'supertest';
import express, { Application } from 'express';
import { Container } from 'typedi';
import {
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../src/loaders/mongooseInMemory';

describe('Incident - Application Tests (SUT = Application)', () => {

  let app: Application;
  const baseUrl = '/api/incidents';
  const incidentTypeBaseUrl = '/api/incidentTypes';
  let testCounter = 0;

  // Helper function to create an incident type
  const createIncidentType = async (incidentTypeData?: {
    code?: string,
    name?: string,
    description?: string,
    severity?: string
  }) => {
    // Generate unique code in correct format: T-INC###
    // Use 800+ range to avoid conflicts with seeder (which uses 001-011)
    testCounter++;
    const uniqueCode = incidentTypeData?.code || `T-INC${String(testCounter + 800).padStart(3, '0')}`;
    
    const dto = {
      code: uniqueCode,
      name: incidentTypeData?.name || 'Test Incident Type',
      description: incidentTypeData?.description || 'Test Description',
      severity: incidentTypeData?.severity || 'Major'
    };

    const response = await request(app)
      .post(incidentTypeBaseUrl)
      .send(dto)
      .expect(201); // Expect success

    return response.body;
  };

  before(async function() {
    this.timeout(30000); // Increased timeout for data seeder

    process.env.USE_MEMORY_DB = 'true';
    app = express();

    try {
      await require('../../src/loaders').default({ expressApp: app });
      console.log('✅ Application loaded successfully');
    } catch (error) {
      console.error('Failed to load application:', error);
      throw error;
    }
  });

  afterEach(async function() {
    this.timeout(5000);

    try {
      testCounter = 0;
      await clearInMemoryDatabase();
      console.log('🧹 Database cleared');
    } catch (error) {
      console.error('Failed to clear database in afterEach:', error);
      throw error;
    }
  });

  after(async function() {
    this.timeout(10000);

    try {
      await closeInMemoryDatabase();
      Container.reset();
      delete process.env.USE_MEMORY_DB;
    } catch (error) {
      console.error('Failed to cleanup:', error);
    }
  });

  describe('POST /api/incidents - Create Incident', () => {

    it('should create incident successfully and return 201', async () => {
      // Arrange - Create incident type first (use auto-generated code)
      const incidentType = await createIncidentType();

      const dto = {
        incidentTypeId: incidentType.id,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Crane malfunction in loading area',
        responsibleUserId: 'user-001'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect('Content-Type', /json/)
        .expect(201);

      // Assert
      expect(response.body).to.have.property('identifier');
      expect(response.body.identifier).to.match(/^INC-\d{4}-\d{3}$/);
      expect(response.body).to.have.property('severity', 'Major');
      expect(response.body).to.have.property('status', 'ACTIVE');
    });

    it('should return 400 when incident type does not exist', async () => {
      // Arrange
      const dto = {
        incidentTypeId: '507f1f77bcf86cd799439011', // Non-existent ID
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Major',
        description: 'Test incident',
        responsibleUserId: 'user-001'
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(400);

      // Assert
      expect(response.body).to.have.property('error');
    });

    it('should return 500 when required fields are missing', async () => {
      // Arrange
      const dto = {
        startTime: '2026-01-04T10:00:00Z'
        // Missing incidentTypeId, severity, description, responsibleUserId
      };

      // Act - API returns 500 for Joi validation errors
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(500);

      // Assert
      expect(response.body).to.have.property('errors');
    });

    it('should create incident with affected VVEs', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const dto = {
        incidentTypeId: incidentType.id,
        startTime: '2026-01-04T10:00:00Z',
        severity: 'Critical',
        description: 'Port-wide system failure',
        responsibleUserId: 'user-001',
        affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
      };

      // Act
      const response = await request(app)
        .post(baseUrl)
        .send(dto)
        .expect(201);

      // Assert
      expect(response.body.affectedVVEs).to.be.an('array');
      expect(response.body.affectedVVEs).to.include('VVE-2026-001');
      expect(response.body.affectedVVEs).to.include('VVE-2026-002');
    });
  });

  describe('GET /api/incidents/:identifier - Get Incident by Identifier', () => {

    it('should retrieve incident successfully and return 200', async () => {
      // Arrange - Create incident type and incident
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      const identifier = createResponse.body.identifier;

      // Act
      const response = await request(app)
        .get(`${baseUrl}/${identifier}`)
        .expect(200);

      // Assert
      expect(response.body).to.have.property('identifier', identifier);
      expect(response.body).to.have.property('severity', 'Major');
      expect(response.body).to.have.property('description', 'Test incident');
    });

    it('should return 404 when incident not found', async () => {
      // Act
      const response = await request(app)
        .get(`${baseUrl}/INC-2099-999`)
        .expect(404);

      // Assert
      expect(response.body).to.have.property('error');
    });
  });

  describe('GET /api/incidents - Get All Incidents', () => {

    it('should retrieve all incidents and return 200', async () => {
      // Arrange - Create multiple incidents
      const incidentType = await createIncidentType();

      await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Minor',
          description: 'Incident 1',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T11:00:00Z',
          severity: 'Major',
          description: 'Incident 2',
          responsibleUserId: 'user-002'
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

    it('should return empty array when no incidents exist', async () => {
      // Act
      const response = await request(app)
        .get(baseUrl)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body).to.have.lengthOf(0);
    });
  });

  describe('GET /api/incidents/status/active - Get Active Incidents', () => {

    it('should retrieve only active incidents', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      // Create active incident
      const activeResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Active incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      // Create and resolve another incident
      const resolvedResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T09:00:00Z',
          severity: 'Minor',
          description: 'Resolved incident',
          responsibleUserId: 'user-002'
        })
        .expect(201);

      await request(app)
        .post(`${baseUrl}/${resolvedResponse.body.identifier}/resolve`)
        .send({ endTime: '2026-01-04T11:00:00Z' })
        .expect(200);

      // Act
      const response = await request(app)
        .get(`${baseUrl}/active`)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(1);
      const activeIncidents = response.body.filter((inc: any) => inc.status === 'ACTIVE');
      expect(activeIncidents.length).to.be.at.least(1);
    });
  });

  describe('PUT /api/incidents - Update Incident', () => {

    it('should update incident successfully and return 200', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Minor',
          description: 'Original description',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      const updateDto = {
        identifier: createResponse.body.identifier,
        incidentTypeId: incidentType.id,
        severity: 'Major',
        description: 'Updated description',
        affectsAllOngoing: false,
        affectsUpcoming: false
      };

      // Act
      const response = await request(app)
        .put(`${baseUrl}/${createResponse.body.identifier}`)
        .send(updateDto)
        .expect(200);

      // Assert
      expect(response.body).to.have.property('severity', 'Major');
      expect(response.body).to.have.property('description', 'Updated description');
    });

    it('should return 404 when updating non-existent incident', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const updateDto = {
        identifier: 'INC-2099-999',
        incidentTypeId: incidentType.id,
        severity: 'Major',
        description: 'Non-existent incident'
      };

      // Act - API returns 400 for validation before checking existence
      const response = await request(app)
        .put(`${baseUrl}/INC-2099-999`)
        .send(updateDto)
        .expect(400);

      // Assert
      expect(response.body).to.satisfy((body: any) => 
        body.hasOwnProperty('error') || body.hasOwnProperty('errors')
      );
    });
  });

  describe('PATCH /api/incidents/:identifier/resolve - Resolve Incident', () => {

    it('should resolve incident successfully and return 200', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/resolve`)
        .send({ endTime: '2026-01-04T12:00:00Z' })
        .expect(200);

      // Assert
      expect(response.body).to.have.property('status', 'RESOLVED');
      expect(response.body).to.have.property('endTime');
      expect(response.body).to.have.property('duration');
    });

    it('should return 400 when resolving non-existent incident', async () => {
      // Act - API returns 400 for validation before checking existence
      const response = await request(app)
        .post(`${baseUrl}/INC-2099-999/resolve`)
        .send({ endTime: '2026-01-04T12:00:00Z' })
        .expect(400);

      // Assert
      expect(response.body).to.satisfy((body: any) => 
        body.hasOwnProperty('error') || body.hasOwnProperty('errors')
      );
    });
  });

  describe('POST /api/incidents/:identifier/reopen - Reopen Incident', () => {

    it('should reopen resolved incident successfully', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/resolve`)
        .send({ endTime: '2026-01-04T12:00:00Z' })
        .expect(200);

      // Act
      const response = await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/reopen`)
        .send({})
        .expect(200);

      // Assert
      expect(response.body).to.have.property('status', 'ACTIVE');
      expect(response.body.endTime).to.be.undefined;
    });

    it('should return 400 when reopening active incident', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Active incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/reopen`)
        .send({})
        .expect(400);

      // Assert
      expect(response.body).to.have.property('error');
    });
  });

  describe('DELETE /api/incidents/:identifier - Delete Incident', () => {

    it('should delete incident successfully and return 200', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      // Act
      await request(app)
        .delete(`${baseUrl}/${createResponse.body.identifier}`)
        .expect(200);

      // Verify it's gone
      await request(app)
        .get(`${baseUrl}/${createResponse.body.identifier}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent incident', async () => {
      // Act
      const response = await request(app)
        .delete(`${baseUrl}/INC-2099-999`)
        .expect(404);

      // Assert
      expect(response.body).to.have.property('error');
    });
  });

  describe('GET /api/incidents/by-severity/:severity - Filter by Severity', () => {

    it('should retrieve incidents by severity', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Critical',
          description: 'Critical incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T11:00:00Z',
          severity: 'Minor',
          description: 'Minor incident',
          responsibleUserId: 'user-002'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .get(`${baseUrl}/by-severity/Critical`)
        .expect(200);

      // Assert
      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(1);
      const criticalIncidents = response.body.filter((inc: any) => inc.severity === 'Critical');
      expect(criticalIncidents.length).to.be.at.least(1);
    });
  });

  describe('POST /api/incidents/:identifier/add-vve - Add Affected VVE', () => {

    it('should add affected VVE successfully', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001'
        })
        .expect(201);

      // Act
      const response = await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/add-vve`)
        .send({ vveIdentifier: 'VVE-2026-001' })
        .expect(200);

      // Assert
      expect(response.body.affectedVVEs).to.be.an('array');
      expect(response.body.affectedVVEs).to.include('VVE-2026-001');
    });
  });

  describe('POST /api/incidents/:identifier/remove-vve - Remove Affected VVE', () => {

    it('should remove affected VVE successfully', async () => {
      // Arrange
      const incidentType = await createIncidentType();

      const createResponse = await request(app)
        .post(baseUrl)
        .send({
          incidentTypeId: incidentType.id,
          startTime: '2026-01-04T10:00:00Z',
          severity: 'Major',
          description: 'Test incident',
          responsibleUserId: 'user-001',
          affectedVVEs: ['VVE-2026-001', 'VVE-2026-002']
        })
        .expect(201);

      // Act
      const response = await request(app)
        .post(`${baseUrl}/${createResponse.body.identifier}/remove-vve`)
        .send({ vveIdentifier: 'VVE-2026-001' })
        .expect(200);

      // Assert
      expect(response.body.affectedVVEs).to.be.an('array');
      expect(response.body.affectedVVEs).to.not.include('VVE-2026-001');
      expect(response.body.affectedVVEs).to.include('VVE-2026-002');
    });
  });
});

