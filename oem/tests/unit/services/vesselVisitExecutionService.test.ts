/*
import 'reflect-metadata';
import { expect } from 'chai';
import * as sinon from 'sinon';
import VesselVisitExecutionService from '../../../src/services/vesselVisitExecutionService';
import IVesselVisitExecutionRepo from '../../../src/services/IRepos/IVesselVisitExecutionRepo';
import { IVesselVisitExecutionDTO } from '../../../src/dto/IVesselVisitExecutionDTO';
import { VesselVisitExecution } from '../../../src/domain/vessel-visit-execution/vesselVisitExecution';
import { UniqueEntityID } from '../../../src/core/domain/UniqueEntityID';
import { Identifier } from '../../../src/domain/shared/identifier';
import { VesselVisitNotificationID } from '../../../src/domain/vessel-visit-execution/vesselVisitNotificationId';
import { ExecutionStatus } from '../../../src/domain/vessel-visit-execution/executionStatus';

describe('VesselVisitExecutionService - Unit Tests', () => {
  let service: VesselVisitExecutionService;
  let repoStub: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;
  let sandbox: sinon.SinonSandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    repoStub = {
      findById: sandbox.stub(),
      findByIdentifier: sandbox.stub(),
      save: sandbox.stub(),
      findAll: sandbox.stub(),
      delete: sandbox.stub(),
      exists: sandbox.stub(),
      findByDomainId: sandbox.stub(),
      findByVvnId: sandbox.stub(),
      findByStatus: sandbox.stub(),
      findByDateRange: sandbox.stub()
    } as any;

    service = new VesselVisitExecutionService(repoStub);
  });

  afterEach(() => {
    sandbox.restore();
  });

  // Helper function to create VVE mock
  const createVVEMock = (identifier: string, vvnId: string, operationPlanId?: string) => {
    const vveIdentifier = Identifier.create(identifier).getValue();
    const vveVvnId = new VesselVisitNotificationID(vvnId);

    return VesselVisitExecution.create({
      identifier: vveIdentifier,
      vvnId: vveVvnId,
      status: ExecutionStatus.IN_PROGRESS,
      operationPlanIdentifier: operationPlanId
    }, new UniqueEntityID()).getValue();
  };

  describe('createVesselVisitExecution', () => {
    it('should create a new VVE successfully', async () => {
      const vveDTO: IVesselVisitExecutionDTO = {
        identifier: 'VVE-2025-001',
        vvnId: 'VVN-2025-001',
        operationPlanIdentifier: 'PLAN-2025-001',
        status: 'PENDING'
      };

      const vveDomain = createVVEMock('VVE-2025-001', 'VVN-2025-001', 'PLAN-2025-001');
      repoStub.save.resolves(vveDomain);
      repoStub.exists.resolves(false);

      const result = await service.createVesselVisitExecution(vveDTO);

      expect(result.isSuccess).to.be.true;
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should fail when identifier is invalid', async () => {
      const vveDTO: IVesselVisitExecutionDTO = {
        identifier: '', // Invalid
        vvnId: 'VVN-2025-001',
        status: 'PENDING'
      };

      const result = await service.createVesselVisitExecution(vveDTO);

      expect(result.isFailure).to.be.true;
      expect(repoStub.save.called).to.be.false;
    });
  });

  describe('getVesselVisitExecution', () => {
    it('should return VVE when found by identifier', async () => {
      const identifier = 'VVE-2025-001';
      const vveDomain = createVVEMock(identifier, 'VVN-2025-001');

      repoStub.findByIdentifier.resolves(vveDomain);

      const result = await service.getVesselVisitExecution(identifier);

      expect(result.isSuccess).to.be.true;
      expect(repoStub.findByIdentifier.calledWith(identifier)).to.be.true;
    });

    it('should return failure when VVE not found', async () => {
      const identifier = 'NONEXISTENT';
      repoStub.findByIdentifier.resolves(null);

      const result = await service.getVesselVisitExecution(identifier);

      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
    });
  });

  describe('updateVesselVisitExecution', () => {
    it('should update VVE successfully', async () => {
      const identifier = 'VVE-2025-001';
      const existingVVE = createVVEMock(identifier, 'VVN-2025-001');

      const updateDTO: IVesselVisitExecutionDTO = {
        identifier,
        vvnId: 'VVN-2025-001',
        status: 'IN_PROGRESS',
        actualArrival: new Date().toISOString()
      };

      repoStub.findByIdentifier.resolves(existingVVE);
      repoStub.save.resolves(existingVVE);

      const result = await service.updateVesselVisitExecution(updateDTO);

      expect(result.isSuccess).to.be.true;
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should fail when VVE does not exist', async () => {
      const identifier = 'NONEXISTENT';
      repoStub.findByIdentifier.resolves(null);

      const updateDTO: IVesselVisitExecutionDTO = {
        identifier,
        vvnId: 'VVN-NONEXISTENT',
        status: 'IN_PROGRESS'
      };

      const result = await service.updateVesselVisitExecution(updateDTO);

      expect(result.isFailure).to.be.true;
      expect(repoStub.save.called).to.be.false;
    });
  });

  describe('deleteVesselVisitExecution', () => {
    it('should delete VVE successfully', async () => {
      const identifier = 'VVE-2025-001';
      const vve = createVVEMock(identifier, 'VVN-2025-001');

      repoStub.findByIdentifier.resolves(vve);
      repoStub.delete.resolves(true);

      const result = await service.deleteVesselVisitExecution(identifier);

      expect(result.isSuccess).to.be.true;
      expect(repoStub.delete.calledOnce).to.be.true;
    });

    it('should fail when VVE does not exist', async () => {
      const identifier = 'NONEXISTENT';
      repoStub.findByIdentifier.resolves(null);

      const result = await service.deleteVesselVisitExecution(identifier);

      expect(result.isFailure).to.be.true;
      expect(repoStub.delete.called).to.be.false;
    });
  });

  describe('getAllVesselVisitExecutions', () => {
    it('should return all VVEs', async () => {
      const vves = [
        createVVEMock('VVE-2025-001', 'VVN-2025-001', 'PLAN-001'),
        createVVEMock('VVE-2025-002', 'VVN-2025-002', 'PLAN-002'),
        createVVEMock('VVE-2025-003', 'VVN-2025-003', 'PLAN-003')
      ];

      repoStub.findAll.resolves(vves);

      const result = await service.getAllVesselVisitExecutions();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(3);
      expect(repoStub.findAll.calledOnce).to.be.true;
    });

    it('should return empty array when no VVEs exist', async () => {
      repoStub.findAll.resolves([]);

      const result = await service.getAllVesselVisitExecutions();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(0);
    });
  });
});

*/
