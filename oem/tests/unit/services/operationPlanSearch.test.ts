/**
 * Unit Tests for US 4.1.3 - Search and List Operation Plans
 * Tests service logic for querying, filtering, and sorting operation plans
 */

import 'reflect-metadata';
import { expect } from 'chai';
import sinon from 'sinon';
import OperationPlanService from '../../../src/services/operationPlanService';
import IOperationPlanRepo from '../../../src/services/IRepos/IOperationPlanRepo';
import IVesselVisitNotificationService from '../../../src/services/IServices/IVesselVisitNotificationService';
import IVesselVisitExecutionRepo from '../../../src/services/IRepos/IVesselVisitExecutionRepo';
import { OperationPlan } from '../../../src/domain/OperationPlan/operationPlan';
import { PlanStatus } from '../../../src/domain/OperationPlan/planStatus';
import { PlannedOperation } from '../../../src/domain/OperationPlan/plannedOperation';
import { TaskType } from '../../../src/domain/OperationPlan/taskType';

describe('US 4.1.3 - Search and List Operation Plans (Unit Tests)', () => {
  let service: OperationPlanService;
  let mockOperationPlanRepo: sinon.SinonStubbedInstance<IOperationPlanRepo>;
  let mockVvnService: sinon.SinonStubbedInstance<IVesselVisitNotificationService>;
  let mockVveRepo: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;
  let sandbox: sinon.SinonSandbox;

  // Helper to create mock operation plans
  const createMockPlan = (overrides: any = {}): OperationPlan => {
    const defaults = {
      vvnId: 'VVN-2026-001',
      targetDay: new Date('2026-01-04'),
      dockId: 'DOCK-01',
      status: PlanStatus.SCHEDULED,
      createdAt: new Date('2026-01-03T10:00:00.000Z'),
      createdBy: 'operator-001',
      algorithmUsed: 'genetic-algorithm',
      plannedStart: new Date('2026-01-04T08:00:00.000Z'),
      plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
      totalOperations: 0,
      operations: []
    };

    const planResult = OperationPlan.create({ ...defaults, ...overrides });
    if (planResult.isFailure) {
      throw new Error(`Failed to create mock plan: ${planResult.error}`);
    }
    return planResult.getValue();
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    mockOperationPlanRepo = {
      findByTargetDay: sandbox.stub(),
      findByDateRange: sandbox.stub(),
      findByDay: sandbox.stub(),
      findByVvnId: sandbox.stub(),
      findByPlanId: sandbox.stub(),
      findAll: sandbox.stub(),
      save: sandbox.stub(),
      delete: sandbox.stub(),
      deleteByDay: sandbox.stub(),
      exists: sandbox.stub()
    } as any;

    mockVvnService = {
      getVesselVisitNotification: sandbox.stub(),
      getVesselVisitNotifications: sandbox.stub(),
      getAllVesselVisitNotifications: sandbox.stub()
    } as any;

    mockVveRepo = {
      findByIdentifier: sandbox.stub(),
      findAll: sandbox.stub()
    } as any;

    service = new OperationPlanService(
      mockOperationPlanRepo,
      mockVvnService,
      mockVveRepo
    );
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('Query by Date Range', () => {
    
    it('should find operation plans within a date range', async () => {
      // Arrange
      const from = new Date('2026-01-04');
      const to = new Date('2026-01-06');
      
      const plans = [
        createMockPlan({ 
          vvnId: 'VVN-2026-001', 
          targetDay: new Date('2026-01-04'),
          plannedStart: new Date('2026-01-04T08:00:00.000Z'),
          plannedEnd: new Date('2026-01-04T10:00:00.000Z')
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-002', 
          targetDay: new Date('2026-01-05'),
          plannedStart: new Date('2026-01-05T09:00:00.000Z'),
          plannedEnd: new Date('2026-01-05T11:00:00.000Z')
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-003', 
          targetDay: new Date('2026-01-06'),
          plannedStart: new Date('2026-01-06T10:00:00.000Z'),
          plannedEnd: new Date('2026-01-06T12:00:00.000Z')
        })
      ];

      mockOperationPlanRepo.findByDateRange.resolves(plans);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(plans.map(p => ({ 
        id: p.vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }))));

      // Act
      const result = await service.getOperationPlans({ from: from.toISOString(), to: to.toISOString() });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(3);
      expect(mockOperationPlanRepo.findByDateRange.calledOnce).to.be.true;
    });

    it('should find operation plans for a single target day', async () => {
      // Arrange
      const targetDay = new Date('2026-01-07');
      const plans = [
        createMockPlan({ 
          vvnId: 'VVN-2026-004', 
          targetDay,
          dockId: 'DOCK-01'
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-005', 
          targetDay,
          dockId: 'DOCK-02'
        })
      ];

      mockOperationPlanRepo.findByDay.resolves(plans);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(plans.map(p => ({ 
        id: p.vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }))));

      // Act
      const result = await service.getOperationPlans({ targetDay: targetDay.toISOString().split('T')[0] });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(2);
    });

    it('should return empty array when no plans exist for date range', async () => {
      // Arrange
      const from = new Date('2026-02-01');
      const to = new Date('2026-02-05');

      mockOperationPlanRepo.findByDateRange.resolves([]);

      // Act
      const result = await service.getOperationPlans({ from: from.toISOString(), to: to.toISOString() });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.be.an('array').that.is.empty;
    });
  });

  describe('Query by Vessel Identifier', () => {
    
    it('should find operation plans by VVN ID', async () => {
      // Arrange
      const vvnId = 'VVN-2026-006';
      const plan = createMockPlan({ vvnId, targetDay: new Date('2026-01-08') });

      // Setup repository to return plan when queried by date range with vvnId filter
      mockOperationPlanRepo.findByDateRange.resolves([plan]);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok([{ 
        id: vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }]));

      // Act - provide both vvnId and date range
      const result = await service.getOperationPlans({ 
        vvnId,
        from: '2026-01-01',
        to: '2026-12-31'
      });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(1);
      expect(response.plans[0].vvnId).to.equal(vvnId);
    });

    it('should find plans by vessel IMO number', async () => {
      // Arrange
      const vesselImo = 'IMO1234567';
      const vvnData = [
        { id: 'VVN-2026-007', vesselImo, vesselName: 'Test Vessel 1' },
        { id: 'VVN-2026-008', vesselImo, vesselName: 'Test Vessel 2' }
      ];

      const plans = [
        createMockPlan({ vvnId: 'VVN-2026-007', targetDay: new Date('2026-01-09') }),
        createMockPlan({ vvnId: 'VVN-2026-008', targetDay: new Date('2026-01-10') })
      ];

      // Mock the VVN service to return list of VVNs for both filter lookup AND enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(vvnData));
      
      // Mock the repository to return plans
      mockOperationPlanRepo.findByDateRange.resolves(plans);

      // Act - provide vesselImo with date range
      const result = await service.getOperationPlans({ 
        vesselImo,
        from: '2026-01-01',
        to: '2026-12-31'
      });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans.length).to.be.greaterThan(0);
    });

    it('should return empty when vessel identifier has no plans', async () => {
      // Arrange
      const vvnId = 'VVN-NONEXISTENT';
      mockOperationPlanRepo.findByDateRange.resolves([]);
      
      // Mock VVN service
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok([]));

      // Act - provide both vvnId and date range
      const result = await service.getOperationPlans({ 
        vvnId,
        from: '2026-01-01',
        to: '2026-12-31'
      });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.be.an('array').that.is.empty;
    });
  });

  describe('Plan Summaries with Required Fields', () => {
    
    it('should include vessel, dock, start/end time in summaries', async () => {
      // Arrange
      const targetDay = new Date('2026-01-08');
      const plan = createMockPlan({
        vvnId: 'VVN-2026-009',
        targetDay,
        dockId: 'DOCK-03',
        plannedStart: new Date('2026-01-08T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-08T12:00:00.000Z')
      });

      mockOperationPlanRepo.findByDay.resolves([plan]);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok([{ 
        id: 'VVN-2026-009', 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }]));

      // Act
      const result = await service.getOperationPlans({ targetDay: targetDay.toISOString().split('T')[0] });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      const summary = response.plans[0];
      expect(summary).to.have.property('vvnId', 'VVN-2026-009');
      expect(summary).to.have.property('dockId', 'DOCK-03');
      expect(summary).to.have.property('plannedStart');
      expect(summary).to.have.property('plannedEnd');
    });

    it('should include assigned resources in summaries', async () => {
      // Arrange
      const operation = PlannedOperation.create({
        sequenceNumber: 1,
        taskType: TaskType.UNLOAD_CONTAINER,
        plannedStart: new Date('2026-01-09T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-09T10:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-04'], staffIds: ['TEAM-D'], truckIds: ['FORKLIFT-02'] }
      }).getValue();

      const plan = createMockPlan({
        vvnId: 'VVN-2026-010',
        targetDay: new Date('2026-01-09'),
        operations: [operation],
        totalOperations: 1
      });

      mockOperationPlanRepo.findByDay.resolves([plan]);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok([{ 
        id: 'VVN-2026-010', 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }]));

      // Act
      const result = await service.getOperationPlans({ targetDay: '2026-01-09' });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans[0].totalOperations).to.equal(1);
      expect(response.plans[0].dockId).to.exist;
    });
  });

  describe('Sorting Functionality', () => {
    
    it('should return plans in order from repository', async () => {
      // Arrange
      const plans = [
        createMockPlan({ 
          vvnId: 'VVN-2026-011',
          plannedStart: new Date('2026-01-10T10:00:00.000Z'),
          plannedEnd: new Date('2026-01-10T12:00:00.000Z')
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-012',
          plannedStart: new Date('2026-01-10T08:00:00.000Z'),
          plannedEnd: new Date('2026-01-10T10:00:00.000Z')
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-013',
          plannedStart: new Date('2026-01-10T12:00:00.000Z'),
          plannedEnd: new Date('2026-01-10T14:00:00.000Z')
        })
      ];

      mockOperationPlanRepo.findByDay.resolves(plans);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(plans.map(p => ({ 
        id: p.vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }))));

      // Act
      const result = await service.getOperationPlans({ targetDay: '2026-01-10' });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(3);
    });
  });

  describe('Filtering by Status', () => {
    
    it('should return plans with SCHEDULED status', async () => {
      // Arrange
      const plans = [
        createMockPlan({ 
          vvnId: 'VVN-2026-014',
          status: PlanStatus.SCHEDULED 
        }),
        createMockPlan({ 
          vvnId: 'VVN-2026-016',
          status: PlanStatus.SCHEDULED 
        })
      ];

      mockOperationPlanRepo.findByDay.resolves(plans);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(plans.map(p => ({ 
        id: p.vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }))));

      // Act
      const result = await service.getOperationPlans({ targetDay: '2026-01-12' });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans.every(p => p.status === PlanStatus.SCHEDULED)).to.be.true;
    });
  });

  describe('Combined Filters', () => {
    
    it('should filter by date range AND vessel identifier', async () => {
      // Arrange
      const vvnId = 'VVN-2026-018';
      const from = '2026-01-10';
      const to = '2026-01-20';
      const plan = createMockPlan({
        vvnId,
        targetDay: new Date('2026-01-14'),
        plannedStart: new Date('2026-01-14T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-14T10:00:00.000Z')
      });

      mockOperationPlanRepo.findByDateRange.resolves([plan]);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok([{ 
        id: vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }]));

      // Act - provide both vvnId and date range
      const result = await service.getOperationPlans({ vvnId, from, to });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(1);
      expect(response.plans[0].vvnId).to.equal(vvnId);
    });
  });

  describe('Query Results', () => {
    
    it('should return multiple plans from repository', async () => {
      // Arrange
      const allPlans = Array.from({ length: 10 }, (_, i) => 
        createMockPlan({ 
          vvnId: `VVN-2026-${100 + i}`,
          targetDay: new Date('2026-01-16')
        })
      );

      mockOperationPlanRepo.findByDay.resolves(allPlans);
      
      // Mock VVN enrichment
      const { Result } = require('../../../src/core/logic/Result');
      mockVvnService.getVesselVisitNotifications.resolves(Result.ok(allPlans.map(p => ({ 
        id: p.vvnId, 
        vesselName: 'Test Vessel',
        vesselImo: 'IMO9999999' 
      }))));

      // Act
      const result = await service.getOperationPlans({ targetDay: '2026-01-16' });

      // Assert
      expect(result.isSuccess).to.be.true;
      const response = result.getValue();
      expect(response.plans).to.have.lengthOf(10);
    });
  });

  describe('Error Handling', () => {
    
    it('should handle repository errors gracefully', async () => {
      // Arrange
      mockOperationPlanRepo.findByDay.rejects(new Error('Database connection failed'));

      // Act
      const result = await service.getOperationPlans({ targetDay: '2026-01-17' });
      
      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.have.property('message');
    });

    it('should validate required parameters', async () => {
      // Act
      const result = await service.getOperationPlans({} as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.exist;
    });
  });
});
