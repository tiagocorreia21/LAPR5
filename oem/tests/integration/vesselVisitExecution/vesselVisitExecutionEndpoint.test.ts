/*
import 'reflect-metadata';
import { expect } from 'chai';
import request = require('supertest');
import { Container } from 'typedi';
import express = require('express');
import sinon from 'sinon';
import {
  closeInMemoryDatabase,
  clearInMemoryDatabase,
} from '../../../src/loaders/mongooseInMemory';
import { Result } from '../../../src/core/logic/Result';
import { IVesselVisitNotificationDTO } from '../../../src/dto/IVesselVisitNotificationDTO';

describe('VesselVisitExecution Integration Tests', () => {
  let app: express.Application;
  let vvnServiceStub: sinon.SinonStub;
  const baseUrl = '/api/vesselVisitExecutions';

  before(async function() {
    this.timeout(10000);
    process.env.USE_MEMORY_DB = 'true';
    app = express();

    try {
      await require('../../../src/loaders').default({ expressApp: app });

      // Mock VVN service to avoid external API calls
      const vvnService = Container.get('VesselVisitNotificationService');
      vvnServiceStub = sinon.stub(vvnService, 'getVesselVisitNotificationById')
        .callsFake(async (id: string) => {
          const mockVVN: IVesselVisitNotificationDTO = {
            id: id,
            vesselName: 'TEST-VESSEL',
            vesselImo: 'IMO1234567',
            entryDate: new Date('2025-12-21T08:00:00Z'),
            exitDate: new Date('2025-12-21T14:00:00Z'),
            assignedDockName: 'BERTH-01',
            assignedDockId: 'DOCK-01',
            status: 'SCHEDULED'
          };
          return Result.ok<IVesselVisitNotificationDTO>(mockVVN);
        });
    } catch (error) {
      console.error('Failed to load application:', error);
      throw error;
    }
  });

  afterEach(async function() {
    this.timeout(5000);
    await clearInMemoryDatabase();
  });

  after(async function() {
    this.timeout(5000);
    if (vvnServiceStub) {
      vvnServiceStub.restore();
    }
    await closeInMemoryDatabase();
    Container.reset();
    delete process.env.USE_MEMORY_DB;
  });

  describe('POST /api/vesselVisitExecutions', () => {
    it('should create a new vessel visit execution successfully', async () => {
      const vveData = {
        vvnId: 'VVN-TEST-001',
        vesselIdentifier: 'VESSEL-001',
        creatorUserId: 'user@test.com',
        status: 'PENDING'
      };

      const response = await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(201);

      expect(response.body).to.have.property('identifier');
      expect(response.body.vvnId).to.equal('VVN-TEST-001');
      expect(response.body.vesselIdentifier).to.equal('VESSEL-001');
      expect(response.body.status).to.equal('PENDING');
    });

    it('should create VVE with auto-generated identifier when not provided', async () => {
      const vveData = {
        vvnId: 'VVN-TEST-002',
        vesselIdentifier: 'VESSEL-002',
        creatorUserId: 'user@test.com'
      };

      const response = await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(201);

      expect(response.body).to.have.property('identifier');
      expect(response.body.identifier).to.match(/^VVE-/);
    });

    it('should create VVE with default creatorUserId when not provided', async () => {
      const vveData = {
        vvnId: 'VVN-TEST-003',
        vesselIdentifier: 'VESSEL-003'
      };

      const response = await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(201);

      expect(response.body).to.have.property('creatorUserId');
    });

    it('should create VVE with all optional fields', async () => {
      const vveData = {
        vvnId: 'VVN-TEST-004',
        vesselIdentifier: 'VESSEL-004',
        creatorUserId: 'user@test.com',
        operationPlanIdentifier: 'OP-001',
        actualArrival: '2025-12-21T08:00:00Z',
        actualBerth: '2025-12-21T09:00:00Z',
        actualUnberth: '2025-12-21T13:00:00Z',
        actualDeparture: '2025-12-21T14:00:00Z',
        status: 'IN_PROGRESS',
        totalTurnaroundTime: 360,
        berthOccupancyTime: 240,
        waitingTimeForBerthing: 60,
        arrivalDelay: 30,
        departureDelay: 15
      };

      const response = await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(201);

      expect(response.body.operationPlanIdentifier).to.equal('OP-001');
      expect(response.body.actualArrival).to.equal('2025-12-21T08:00:00.000Z');
      expect(response.body.status).to.equal('IN_PROGRESS');
      expect(response.body.totalTurnaroundTime).to.equal(360);
    });


    it('should fail to create duplicate VVE with same identifier', async () => {
      const vveData = {
        identifier: 'VVE-DUPLICATE-001',
        vvnId: 'VVN-TEST-006',
        vesselIdentifier: 'VESSEL-006',
        creatorUserId: 'user@test.com'
      };

      await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(201);

      const response = await request(app)
        .post(baseUrl)
        .send(vveData)
        .expect(409);

      expect(response.body).to.have.property('message');
      expect(response.body.message).to.include('already exists');
    });
  });

  describe('GET /api/vesselVisitExecutions', () => {
    beforeEach(async () => {
      const vves = [
        {
          vvnId: 'VVN-GET-001',
          vesselIdentifier: 'VESSEL-GET-001',
          creatorUserId: 'user@test.com',
          status: 'PENDING'
        },
        {
          vvnId: 'VVN-GET-002',
          vesselIdentifier: 'VESSEL-GET-002',
          creatorUserId: 'user@test.com',
          status: 'IN_PROGRESS'
        },
        {
          vvnId: 'VVN-GET-003',
          vesselIdentifier: 'VESSEL-GET-003',
          creatorUserId: 'user@test.com',
          status: 'COMPLETED'
        }
      ];

      for (const vve of vves) {
        await request(app).post(baseUrl).send(vve);
      }
    });

    it('should return all vessel visit executions', async () => {
      const response = await request(app)
        .get(`${baseUrl}/`)
        .expect(200);

      expect(response.body).to.be.an('array');
      expect(response.body.length).to.be.at.least(3);
    });

    it('should filter VVEs by status', async () => {
      const response = await request(app)
        .get(`${baseUrl}/?status=COMPLETED`)
        .expect(200);

      expect(response.body).to.be.an('array');
      const completedVves = response.body.filter((vve: any) => vve.status === 'COMPLETED');
      expect(completedVves.length).to.be.at.least(1);
    });

    it('should filter VVEs by vvnId', async () => {
      const response = await request(app)
        .get(`${baseUrl}/?vvnId=VVN-GET-001`)
        .expect(200);

      expect(response.body).to.be.an('array');
      const matchingVves = response.body.filter((vve: any) => vve.vvnId.includes('VVN-GET-001'));
      expect(matchingVves.length).to.be.at.least(1);
    });
  });

  describe('GET /api/vesselVisitExecutions/:identifier', () => {
    let createdIdentifier: string;

    beforeEach(async () => {
      const vveData = {
        vvnId: 'VVN-GET-SINGLE-001',
        vesselIdentifier: 'VESSEL-GET-SINGLE-001',
        creatorUserId: 'user@test.com',
        status: 'PENDING'
      };

      const response = await request(app).post(baseUrl).send(vveData);
      createdIdentifier = response.body.identifier;
    });

    it('should get vessel visit execution by identifier', async () => {
      const response = await request(app)
        .get(`${baseUrl}/${createdIdentifier}`)
        .expect(200);

      expect(response.body.identifier).to.equal(createdIdentifier);
      expect(response.body.vvnId).to.equal('VVN-GET-SINGLE-001');
    });

    it('should return 404 for non-existent identifier', async () => {
      const response = await request(app)
        .get(`${baseUrl}/VVE-NONEXISTENT-999`)
        .expect(404);

      expect(response.body).to.have.property('message');
    });
  });

  describe('PUT /api/vesselVisitExecutions', () => {
    let createdIdentifier: string;

    beforeEach(async () => {
      const vveData = {
        vvnId: 'VVN-UPDATE-001',
        vesselIdentifier: 'VESSEL-UPDATE-001',
        creatorUserId: 'user@test.com',
        status: 'PENDING'
      };

      const response = await request(app).post(baseUrl).send(vveData);
      createdIdentifier = response.body.identifier;
    });

    it('should update vessel visit execution successfully', async () => {
      const updateData = {
        identifier: createdIdentifier,
        status: 'IN_PROGRESS',
        actualArrival: '2025-12-21T08:30:00Z',
        totalTurnaroundTime: 300
      };

      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(200);

      expect(response.body.identifier).to.equal(createdIdentifier);
      expect(response.body.status).to.equal('IN_PROGRESS');
      expect(response.body.totalTurnaroundTime).to.equal(300);
    });

    it('should update VVE with berth times', async () => {
      const updateData = {
        identifier: createdIdentifier,
        actualBerth: '2025-12-21T09:00:00Z',
        actualUnberth: '2025-12-21T13:00:00Z',
        berthOccupancyTime: 240
      };

      const response = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(200);

      expect(response.body.actualBerth).to.equal('2025-12-21T09:00:00.000Z');
      expect(response.body.actualUnberth).to.equal('2025-12-21T13:00:00.000Z');
      expect(response.body.berthOccupancyTime).to.equal(240);
    });

    it('should fail to update non-existent VVE', async () => {
      const updateData = {
        identifier: 'VVE-NONEXISTENT-999',
        status: 'COMPLETED'
      };

      await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(404);
    });
  });


  describe('DELETE /api/vesselVisitExecutions/:identifier', () => {
    let createdIdentifier: string;

    beforeEach(async () => {
      const vveData = {
        vvnId: 'VVN-DELETE-001',
        vesselIdentifier: 'VESSEL-DELETE-001',
        creatorUserId: 'user@test.com',
        status: 'PENDING'
      };

      const response = await request(app).post(baseUrl).send(vveData);
      createdIdentifier = response.body.identifier;
    });

    it('should delete vessel visit execution successfully', async () => {
      await request(app)
        .delete(`${baseUrl}/${createdIdentifier}`)
        .expect(204);

      await request(app)
        .get(`${baseUrl}/${createdIdentifier}`)
        .expect(404);
    });

    it('should return 404 when deleting non-existent VVE', async () => {
      await request(app)
        .delete(`${baseUrl}/VVE-NONEXISTENT-999`)
        .expect(404);
    });
  });

  describe('Complete CRUD Workflow', () => {
    it('should perform complete lifecycle: create, read, update, delete', async () => {
      // CREATE
      const createData = {
        vvnId: 'VVN-WORKFLOW-001',
        vesselIdentifier: 'VESSEL-WORKFLOW-001',
        creatorUserId: 'user@test.com',
        status: 'PENDING'
      };

      const createResponse = await request(app)
        .post(baseUrl)
        .send(createData)
        .expect(201);

      const identifier = createResponse.body.identifier;
      expect(identifier).to.exist;

      // READ
      const getResponse = await request(app)
        .get(`${baseUrl}/${identifier}`)
        .expect(200);

      expect(getResponse.body.identifier).to.equal(identifier);
      expect(getResponse.body.status).to.equal('PENDING');

      // UPDATE
      const updateData = {
        identifier: identifier,
        status: 'COMPLETED',
        totalTurnaroundTime: 400
      };

      const updateResponse = await request(app)
        .put(baseUrl)
        .send(updateData)
        .expect(200);

      expect(updateResponse.body.status).to.equal('COMPLETED');
      expect(updateResponse.body.totalTurnaroundTime).to.equal(400);

      // DELETE
      await request(app)
        .delete(`${baseUrl}/${identifier}`)
        .expect(204);

      // VERIFY DELETION
      await request(app)
        .get(`${baseUrl}/${identifier}`)
        .expect(404);
    });
  });
});

*/
