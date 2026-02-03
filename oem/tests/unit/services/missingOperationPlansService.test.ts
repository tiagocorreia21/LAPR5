/*
import 'reflect-metadata';
import { expect } from 'chai';
import * as sinon from 'sinon';
import MissingOperationPlansService from '../../../src/services/missingOperationPlansService';
import IVesselVisitExecutionRepo from '../../../src/services/IRepos/IVesselVisitExecutionRepo';
import { VesselVisitExecution } from '../../../src/domain/vessel-visit-execution/vesselVisitExecution';
import { UniqueEntityID } from '../../../src/core/domain/UniqueEntityID';
import { Identifier } from '../../../src/domain/shared/identifier';
import { VesselVisitNotificationID } from '../../../src/domain/vessel-visit-execution/vesselVisitNotificationId';
import { ActualArrivalTime } from '../../../src/domain/vessel-visit-execution/actualArrivalTime';
import { ExecutionStatus } from '../../../src/domain/vessel-visit-execution/executionStatus';
import { IRegeneratePlansRequestDTO } from '../../../src/dto/IMissingOperationPlansDTO';

describe('MissingOperationPlansService - Unit Tests', () => {
  let service: MissingOperationPlansService;
  let vveRepoStub: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;
  let sandbox: sinon.SinonSandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    vveRepoStub = {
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

    service = new MissingOperationPlansService(vveRepoStub);
  });

  afterEach(() => {
    sandbox.restore();
  });

  // Helper function to create VVE mock
  const createVVEMock = (identifier: string, vvnId: string, arrivalDate?: Date, operationPlanId?: string) => {
    const vveIdentifier = Identifier.create(identifier).getValue();
    const vveVvnId = new VesselVisitNotificationID(vvnId);

    const props: any = {
      identifier: vveIdentifier,
      vvnId: vveVvnId,
      vesselIdentifier: 'VESSEL-' + identifier,
      creatorUserId: 'user-001',
      status: ExecutionStatus.IN_PROGRESS,
      operationPlanIdentifier: operationPlanId,
      // Required fields for VesselVisitExecution.create
      vesselIdentifier: `VESSEL-${identifier}`,
      creatorUserId: 'system-seeder'
    };

    if (arrivalDate) {
      props.actualArrivalTime = new ActualArrivalTime(arrivalDate);
    }

    return VesselVisitExecution.create(props, new UniqueEntityID()).getValue();
  };

  describe('getVvnsWithoutPlans', () => {
    it('should return VVNs without operation plans', async () => {
      const vves = [
        createVVEMock('VVE-001', 'VVN-001-NO-PLAN', new Date()),
        createVVEMock('VVE-002', 'VVN-002-NO-PLAN', new Date()),
        createVVEMock('VVE-003', 'VVN-003', new Date(), 'PLAN-003')
      ];

      vveRepoStub.findAll.resolves(vves);

      const result = await service.getVvnsWithoutPlans();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(2);
    });

    it('should return empty array when all VVNs have plans', async () => {
      const vves = [
        createVVEMock('VVE-001', 'VVN-001', new Date(), 'PLAN-001'),
        createVVEMock('VVE-002', 'VVN-002', new Date(), 'PLAN-002')
      ];

      vveRepoStub.findAll.resolves(vves);

      const result = await service.getVvnsWithoutPlans();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(0);
    });

    it('should handle empty database', async () => {
      vveRepoStub.findAll.resolves([]);

      const result = await service.getVvnsWithoutPlans();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(0);
    });

    it('should filter by date when date parameter is provided', async () => {
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

      const vves = [
        createVVEMock('VVE-001', 'VVN-001', today),
        createVVEMock('VVE-002', 'VVN-002', yesterday)
      ];

      vveRepoStub.findAll.resolves(vves);

      const dateStr = today.toISOString().split('T')[0];
      const result = await service.getVvnsWithoutPlans(dateStr);

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(1);
    });
  });

  describe('getVvnsWithoutPlansByDate', () => {
    it('should return VVNs without plans grouped by date', async () => {
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);

      const vves = [
        createVVEMock('VVE-001', 'VVN-001', today),
        createVVEMock('VVE-002', 'VVN-002', today),
        createVVEMock('VVE-003', 'VVN-003', yesterday)
      ];

      vveRepoStub.findAll.resolves(vves);

      const result = await service.getVvnsWithoutPlansByDate();

      expect(result.isSuccess).to.be.true;
      const grouped = result.getValue();
      expect(grouped).to.have.lengthOf(2);
      expect(grouped[0]).to.have.property('date');
      expect(grouped[0]).to.have.property('vvns');
    });

    it('should sort results by date', async () => {
      const date1 = new Date('2025-01-10');
      const date2 = new Date('2025-01-05');

      const vves = [
        createVVEMock('VVE-001', 'VVN-001', date1),
        createVVEMock('VVE-002', 'VVN-002', date2)
      ];

      vveRepoStub.findAll.resolves(vves);

      const result = await service.getVvnsWithoutPlansByDate();

      expect(result.isSuccess).to.be.true;
      const grouped = result.getValue();
      expect(grouped[0].date < grouped[1].date).to.be.true;
    });
  });

  describe('getAvailableAlgorithms', () => {
    it('should return list of available scheduling algorithms', async () => {
      const result = await service.getAvailableAlgorithms();

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.be.an('array');
      expect(result.getValue().length).to.be.greaterThan(0);
    });

    it('should include Genetic Algorithm', async () => {
      const result = await service.getAvailableAlgorithms();

      const algorithms = result.getValue();
      expect(algorithms).to.include('Genetic Algorithm');
    });

    it('should include FIFO algorithm', async () => {
      const result = await service.getAvailableAlgorithms();

      const algorithms = result.getValue();
      expect(algorithms).to.include('FIFO (First In, First Out)');
    });
  });

  describe('regeneratePlansForDate', () => {
    it('should regenerate plans for a specific date successfully', async () => {
      const date = '2025-01-15';
      const requestDTO: IRegeneratePlansRequestDTO = {
        date,
        algorithm: 'Genetic Algorithm',
        author: 'test-user'
      };

      const vves = [
        createVVEMock('VVE-001', 'VVN-001', new Date(date)),
        createVVEMock('VVE-002', 'VVN-002', new Date(date))
      ];

      vveRepoStub.findAll.resolves(vves);
      vveRepoStub.save.resolves(vves[0]);

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.property('success', true);
      expect(result.getValue()).to.have.property('metadata');
      expect(result.getValue().metadata.vvnsCount).to.equal(2);
    });

    it('should fail when date is missing', async () => {
      const requestDTO: IRegeneratePlansRequestDTO = {
        date: '',
        algorithm: 'Genetic Algorithm',
        author: 'test-user'
      };

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Missing required fields');
    });

    it('should fail when algorithm is missing', async () => {
      const requestDTO: IRegeneratePlansRequestDTO = {
        date: '2025-01-15',
        algorithm: '',
        author: 'test-user'
      };

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Missing required fields');
    });

    it('should fail when author is missing', async () => {
      const requestDTO: IRegeneratePlansRequestDTO = {
        date: '2025-01-15',
        algorithm: 'Genetic Algorithm',
        author: ''
      };

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('Missing required fields');
    });

    it('should fail when no VVNs found for the date', async () => {
      const requestDTO: IRegeneratePlansRequestDTO = {
        date: '2025-12-31',
        algorithm: 'Genetic Algorithm',
        author: 'test-user'
      };

      vveRepoStub.findAll.resolves([]);

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('No VVNs found');
    });

    it('should track overwritten plans', async () => {
      const date = '2025-01-15';
      const requestDTO: IRegeneratePlansRequestDTO = {
        date,
        algorithm: 'Priority-Based Scheduling',
        author: 'test-user'
      };

      const vves = [
        createVVEMock('VVE-001', 'VVN-001', new Date(date), 'OLD-PLAN-001'),
        createVVEMock('VVE-002', 'VVN-002', new Date(date))
      ];

      vveRepoStub.findAll.resolves(vves);
      vveRepoStub.save.resolves(vves[0]);

      const result = await service.regeneratePlansForDate(requestDTO);

      expect(result.isSuccess).to.be.true;
      expect(result.getValue().overwrittenPlans).to.equal(1);
    });
  });
});

*/
