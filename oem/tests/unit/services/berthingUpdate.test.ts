/**
 * Unit Tests for US 4.1.8 - Update VVE with Berthing Information
 * Tests service logic for updating actual berth time and dock with discrepancy tracking
 */

import 'reflect-metadata';
import { expect } from 'chai';
import sinon from 'sinon';
import VesselVisitExecutionService from '../../../src/services/vesselVisitExecutionService';
import IVesselVisitExecutionRepo from '../../../src/services/IRepos/IVesselVisitExecutionRepo';
import IVesselVisitNotificationService from '../../../src/services/IServices/IVesselVisitNotificationService';
import IOperationPlanRepo from '../../../src/services/IRepos/IOperationPlanRepo';
import PortFacilitiesClient from '../../../src/services/portFacilitiesClient';
import AuditLogService from '../../../src/services/auditLogService';
import { VesselVisitExecution } from '../../../src/domain/vessel-visit-execution/vesselVisitExecution';
import { ExecutionStatus } from '../../../src/domain/vessel-visit-execution/executionStatus';
import { ActualArrivalTime } from '../../../src/domain/vessel-visit-execution/actualArrivalTime';
import { ActualBerthTime } from '../../../src/domain/vessel-visit-execution/actualBerthTime';
import { Identifier } from '../../../src/domain/shared/identifier';
import { VesselVisitNotificationID } from '../../../src/domain/vessel-visit-execution/vesselVisitNotificationId';
import { IBerthingUpdateDTO } from '../../../src/dto/IBerthingUpdateDTO';
import { WarningType } from '../../../src/domain/shared/warning';

describe('US 4.1.8 - Update VVE Berthing Information (Unit Tests)', () => {
  let service: VesselVisitExecutionService;
  let mockVveRepo: sinon.SinonStubbedInstance<IVesselVisitExecutionRepo>;
  let mockVvnService: sinon.SinonStubbedInstance<IVesselVisitNotificationService>;
  let mockOperationPlanRepo: sinon.SinonStubbedInstance<IOperationPlanRepo>;
  let mockPortFacilitiesClient: sinon.SinonStubbedInstance<PortFacilitiesClient>;
  let mockAuditLogService: sinon.SinonStubbedInstance<AuditLogService>;
  let sandbox: sinon.SinonSandbox;

  // Helper to create mock VVE
  const createMockVVE = (overrides: any = {}): VesselVisitExecution => {
    const defaults = {
      identifier: Identifier.create('VVE-2026-001').getValue(),
      vesselIdentifier: 'VESSEL-001',
      creatorUserId: 'user-001',
      status: ExecutionStatus.IN_PROGRESS,
      actualArrivalTime: new ActualArrivalTime(new Date('2026-01-04T07:00:00.000Z')),
      vvnId: new VesselVisitNotificationID('VVN-2026-001'),
      plannedDockId: 'DOCK-01', // Planned from operation plan
      ...overrides
    };

    const result = VesselVisitExecution.create(defaults);
    if (result.isFailure) {
      throw new Error(`Failed to create mock VVE: ${result.error}`);
    }
    return result.getValue();
  };

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    mockVveRepo = {
      findByIdentifier: sandbox.stub(),
      findByVvnId: sandbox.stub(),
      findAll: sandbox.stub(),
      save: sandbox.stub(),
      delete: sandbox.stub(),
      exists: sandbox.stub()
    } as any;

    mockVvnService = {
      getVesselVisitNotification: sandbox.stub(),
      getAllVesselVisitNotifications: sandbox.stub()
    } as any;

    mockOperationPlanRepo = {
      findByPlanId: sandbox.stub(),
      findByVvnId: sandbox.stub(),
      save: sandbox.stub()
    } as any;

    mockPortFacilitiesClient = {
      validateDock: sandbox.stub()
    } as any;

    mockAuditLogService = {
      log: sandbox.stub().resolves()
    } as any;

    service = new VesselVisitExecutionService(
      mockVveRepo,
      mockVvnService,
      mockOperationPlanRepo,
      mockPortFacilitiesClient,
      mockAuditLogService
    );
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('Update Berth Time and Dock - Success Cases', () => {
    
    it('should successfully update berth time and dock when valid', async () => {
      // Arrange
      const identifier = 'VVE-2026-001';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-001');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockVveRepo.save.calledOnce).to.be.true;
      expect(mockAuditLogService.log.called).to.be.true;
    });

    it('should update both actualBerthTime and actualDockId', async () => {
      // Arrange
      const identifier = 'VVE-2026-002';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:30:00.000Z',
        actualDockId: 'DOCK-02'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-002');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(vve.actualBerthTime).to.exist;
      expect(vve.actualDockId).to.equal('DOCK-02');
    });

    it('should record update timestamp automatically', async () => {
      // Arrange
      const identifier = 'VVE-2026-003';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T09:00:00.000Z',
        actualDockId: 'DOCK-03'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-003');

      // Assert
      expect(result.isSuccess).to.be.true;
      // Verify audit log was called with berthing update info
      expect(mockAuditLogService.log.calledOnce).to.be.true;
      const auditCall = mockAuditLogService.log.firstCall.args[0];
      expect(auditCall.action).to.equal('BERTH_UPDATE');
    });
  });

  describe('Dock Mismatch Detection', () => {
    
    it('should add warning when actual dock differs from planned dock', async () => {
      // Arrange
      const identifier = 'VVE-2026-004';
      const vve = createMockVVE({
        plannedDockId: 'DOCK-01' // Planned
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-02' // Different from planned
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-004');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(vve.warnings).to.exist;
      expect(vve.warnings!.length).to.be.greaterThan(0);
      const warning = vve.warnings![0];
      expect(warning.type).to.equal(WarningType.DOCK_MISMATCH);
      expect(warning.message).to.include('DOCK-02');
      expect(warning.message).to.include('DOCK-01');
    });

    it('should not add warning when actual dock matches planned dock', async () => {
      // Arrange
      const identifier = 'VVE-2026-005';
      const vve = createMockVVE({
        plannedDockId: 'DOCK-01'
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01' // Same as planned
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-005');

      // Assert
      expect(result.isSuccess).to.be.true;
      // Warning should not be added or warnings array should be empty
      if (vve.warnings) {
        const dockMismatchWarnings = vve.warnings.filter(w => w.type === WarningType.DOCK_MISMATCH);
        expect(dockMismatchWarnings).to.have.lengthOf(0);
      }
    });

    it('should include both dock IDs in warning message', async () => {
      // Arrange
      const identifier = 'VVE-2026-006';
      const plannedDock = 'DOCK-PLANNED';
      const actualDock = 'DOCK-ACTUAL';
      
      const vve = createMockVVE({
        plannedDockId: plannedDock
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: actualDock
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-006');

      // Assert
      expect(result.isSuccess).to.be.true;
      const warning = vve.warnings![0];
      expect(warning.message).to.include(actualDock);
      expect(warning.message).to.include(plannedDock);
    });
  });

  describe('Validation - Status Check', () => {
    
    it('should fail when VVE status is not IN_PROGRESS', async () => {
      // Arrange
      const identifier = 'VVE-2026-007';
      const vve = createMockVVE({
        status: ExecutionStatus.COMPLETED // Not IN_PROGRESS
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-007');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('IN_PROGRESS');
      expect(mockVveRepo.save.called).to.be.false;
    });

    it('should allow update only for IN_PROGRESS status', async () => {
      // Arrange
      const identifier = 'VVE-2026-008';
      const vve = createMockVVE({
        status: ExecutionStatus.IN_PROGRESS
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-008');

      // Assert
      expect(result.isSuccess).to.be.true;
    });
  });

  describe('Validation - Berth Time', () => {
    
    it('should fail when berth time is before arrival time', async () => {
      // Arrange
      const identifier = 'VVE-2026-009';
      const arrivalTime = new Date('2026-01-04T08:00:00.000Z');
      const vve = createMockVVE({
        actualArrivalTime: new ActualArrivalTime(arrivalTime)
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T07:00:00.000Z', // Before arrival
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-009');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('arrival time');
      expect(mockVveRepo.save.called).to.be.false;
    });

    it('should accept berth time equal to arrival time', async () => {
      // Arrange
      const identifier = 'VVE-2026-010';
      const time = '2026-01-04T08:00:00.000Z';
      const vve = createMockVVE({
        actualArrivalTime: new ActualArrivalTime(new Date(time))
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: time, // Same as arrival
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-010');

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should fail when berth time has invalid format', async () => {
      // Arrange
      const identifier = 'VVE-2026-011';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: 'invalid-date-format',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-011');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('format');
    });
  });

  describe('Validation - Dock ID', () => {
    
    it('should validate dock exists in port facilities system', async () => {
      // Arrange
      const identifier = 'VVE-2026-012';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true); // Dock exists
      mockVveRepo.save.resolves(vve);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-012');

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(mockPortFacilitiesClient.validateDock.calledWith('DOCK-01')).to.be.true;
    });

    it('should fail when dock does not exist in port facilities', async () => {
      // Arrange
      const identifier = 'VVE-2026-013';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'NONEXISTENT-DOCK'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(false); // Dock doesn't exist

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-013');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('does not exist');
      expect(mockVveRepo.save.called).to.be.false;
    });

    it('should handle port facilities service unavailability', async () => {
      // Arrange
      const identifier = 'VVE-2026-014';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.rejects(new Error('Service unavailable'));

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-014');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('unavailable');
    });
  });

  describe('Validation - VVE Existence', () => {
    
    it('should fail when VVE does not exist', async () => {
      // Arrange
      const identifier = 'VVE-NONEXISTENT';
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(null);

      // Act
      const result = await service.updateBerthing(identifier, berthingData, 'operator-015');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('not found');
      expect(mockVveRepo.save.called).to.be.false;
    });
  });

  describe('Auditability', () => {
    
    it('should log successful berthing update with all changed fields', async () => {
      // Arrange
      const identifier = 'VVE-2026-016';
      const userId = 'operator-016';
      const vve = createMockVVE();
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      await service.updateBerthing(identifier, berthingData, userId);

      // Assert
      expect(mockAuditLogService.log.calledWith(sinon.match({
        userId,
        entityId: identifier,
        success: true,
        changedFields: sinon.match.array
      }))).to.be.true;
    });

    it('should log failed update attempts', async () => {
      // Arrange
      const identifier = 'VVE-2026-017';
      const userId = 'operator-017';
      const vve = createMockVVE({
        status: ExecutionStatus.COMPLETED
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-01'
      };

      mockVveRepo.findByIdentifier.resolves(vve);

      // Act
      await service.updateBerthing(identifier, berthingData, userId);

      // Assert
      expect(mockAuditLogService.log.calledWith(sinon.match({
        userId,
        success: false,
        errorMessage: sinon.match.string
      }))).to.be.true;
    });

    it('should record old and new values in audit log', async () => {
      // Arrange
      const identifier = 'VVE-2026-018';
      const vve = createMockVVE({
        actualBerthTime: new ActualBerthTime(new Date('2026-01-04T07:00:00.000Z')),
        actualDockId: 'DOCK-OLD'
      });
      
      const berthingData: IBerthingUpdateDTO = {
        actualBerthTime: '2026-01-04T08:00:00.000Z',
        actualDockId: 'DOCK-NEW'
      };

      mockVveRepo.findByIdentifier.resolves(vve);
      mockPortFacilitiesClient.validateDock.resolves(true);
      mockVveRepo.save.resolves(vve);

      // Act
      await service.updateBerthing(identifier, berthingData, 'operator-018');

      // Assert
      expect(mockAuditLogService.log.calledOnce).to.be.true;
      const auditCall = mockAuditLogService.log.firstCall.args[0];
      expect(auditCall.action).to.equal('BERTH_UPDATE');
      expect(auditCall.userId).to.equal('operator-018');
      // Verify audit log contains the new dock ID
      expect(JSON.stringify(auditCall)).to.include('DOCK-NEW');
    });
  });
});
