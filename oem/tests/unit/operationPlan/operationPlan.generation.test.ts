/**
 * Unit Tests for US 4.1.2 - Generate Operation Plans
 * Tests domain logic for automatic generation and storage of Operation Plans
 */

import { expect } from 'chai';
import { OperationPlan } from '../../../src/domain/OperationPlan/operationPlan';
import { PlannedOperation } from '../../../src/domain/OperationPlan/plannedOperation';
import { PlanStatus } from '../../../src/domain/OperationPlan/planStatus';
import { TaskType } from '../../../src/domain/OperationPlan/taskType';

describe('US 4.1.2 - Operation Plan Generation (Domain Logic)', () => {
  
  describe('Operation Plan Creation with Metadata', () => {
    it('should create an Operation Plan with required metadata fields', () => {
      // Arrange
      const targetDay = new Date('2026-01-04T00:00:00.000Z');
      const createdBy = 'operator-001';
      const algorithmUsed = 'genetic-algorithm';
      
      const props = {
        vvnId: 'VVN-2026-001',
        targetDay,
        dockId: 'DOCK-01',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy,
        algorithmUsed,
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T12:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.createdBy).to.equal(createdBy);
      expect(plan.algorithmUsed).to.equal(algorithmUsed);
      expect(plan.targetDay).to.deep.equal(targetDay);
      expect(plan.createdAt).to.exist;
    });

    it('should record creation timestamp automatically', () => {
      // Arrange
      const beforeCreation = new Date();
      const props = {
        vvnId: 'VVN-2026-002',
        targetDay: new Date('2026-01-05'),
        dockId: 'DOCK-02',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-002',
        algorithmUsed: 'greedy-algorithm',
        plannedStart: new Date('2026-01-05T09:00:00.000Z'),
        plannedEnd: new Date('2026-01-05T11:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);
      const afterCreation = new Date();

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.createdAt.getTime()).to.be.at.least(beforeCreation.getTime());
      expect(plan.createdAt.getTime()).to.be.at.most(afterCreation.getTime());
    });

    it('should fail to create plan without author (createdBy)', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-003',
        targetDay: new Date('2026-01-06'),
        dockId: 'DOCK-03',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: null as any, // Missing author
        algorithmUsed: 'optimal-algorithm',
        plannedStart: new Date('2026-01-06T10:00:00.000Z'),
        plannedEnd: new Date('2026-01-06T14:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('createdBy');
    });

    it('should fail to create plan without algorithm used', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-004',
        targetDay: new Date('2026-01-07'),
        dockId: 'DOCK-04',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-004',
        algorithmUsed: null as any, // Missing algorithm
        plannedStart: new Date('2026-01-07T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-07T16:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('algorithmUsed');
    });
  });

  describe('Operation Plan with Multiple Operations', () => {
    it('should create plan with sequence of loading/unloading operations', () => {
      // Arrange
      const operation1 = PlannedOperation.create({
        sequenceNumber: 1,
        taskType: TaskType.UNLOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T09:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-01'], staffIds: ['WORKER-TEAM-A'] }
      }).getValue();

      const operation2 = PlannedOperation.create({
        sequenceNumber: 2,
        taskType: TaskType.LOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T09:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-01'], staffIds: ['WORKER-TEAM-B'] }
      }).getValue();

      const props = {
        vvnId: 'VVN-2026-005',
        targetDay: new Date('2026-01-04'),
        dockId: 'DOCK-01',
        status: PlanStatus.SCHEDULED,
        createdAt: new Date(),
        createdBy: 'operator-005',
        algorithmUsed: 'sequential-optimizer',
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        totalOperations: 2,
        operations: [operation1, operation2]
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.operations).to.have.lengthOf(2);
      expect(plan.totalOperations).to.equal(2);
      expect(plan.operations[0].taskType).to.equal(TaskType.UNLOAD_CONTAINER);
      expect(plan.operations[1].taskType).to.equal(TaskType.LOAD_CONTAINER);
    });

    it('should include assigned resources for each operation', () => {
      // Arrange
      const operation = PlannedOperation.create({
        sequenceNumber: 1,
        taskType: TaskType.UNLOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-02'], staffIds: ['WORKER-TEAM-C'], truckIds: ['FORKLIFT-05'] }
      }).getValue();

      const props = {
        vvnId: 'VVN-2026-006',
        targetDay: new Date('2026-01-04'),
        dockId: 'DOCK-02',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-006',
        algorithmUsed: 'resource-aware-algorithm',
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        totalOperations: 1,
        operations: [operation]
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.operations[0].assignedResources.craneIds).to.include('CRANE-02');
      expect(plan.operations[0].assignedResources.staffIds).to.include('WORKER-TEAM-C');
      expect(plan.operations[0].assignedResources.truckIds).to.include('FORKLIFT-05');
    });

    it('should validate planned time windows for operations', () => {
      // Arrange
      const operation = PlannedOperation.create({
        sequenceNumber: 1,
        taskType: TaskType.LOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-03'] }
      }).getValue();

      const props = {
        vvnId: 'VVN-2026-007',
        targetDay: new Date('2026-01-04'),
        dockId: 'DOCK-03',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-007',
        algorithmUsed: 'time-slot-optimizer',
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        totalOperations: 1,
        operations: [operation]
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.plannedStart.getTime()).to.be.lessThan(plan.plannedEnd.getTime());
      expect(plan.operations[0].plannedStart.getTime())
        .to.be.lessThan(plan.operations[0].plannedEnd.getTime());
    });

    it('should fail when planned start is after planned end', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-008',
        targetDay: new Date('2026-01-04'),
        dockId: 'DOCK-04',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-008',
        algorithmUsed: 'test-algorithm',
        plannedStart: new Date('2026-01-04T14:00:00.000Z'), // After end
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),   // Before start
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('start must be before');
    });
  });

  describe('Operation Plan Status Management', () => {
    it('should create plan with DRAFT status initially', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-009',
        targetDay: new Date('2026-01-08'),
        dockId: 'DOCK-05',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-009',
        algorithmUsed: 'draft-algorithm',
        plannedStart: new Date('2026-01-08T07:00:00.000Z'),
        plannedEnd: new Date('2026-01-08T09:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      expect(plan.status).to.equal(PlanStatus.DRAFT);
    });

    it('should allow updating plan status to SCHEDULED', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-010',
        targetDay: new Date('2026-01-09'),
        dockId: 'DOCK-06',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-010',
        algorithmUsed: 'status-test-algorithm',
        plannedStart: new Date('2026-01-09T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-09T10:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();

      // Act
      plan.setStatus(PlanStatus.SCHEDULED);

      // Assert
      expect(plan.status).to.equal(PlanStatus.SCHEDULED);
    });
  });

  describe('Metadata Update', () => {
    it('should allow updating author and algorithm metadata', async () => {
      // Arrange
      const pastDate = new Date(Date.now() - 1000); // 1 second in the past
      const props = {
        vvnId: 'VVN-2026-011',
        targetDay: new Date('2026-01-10'),
        dockId: 'DOCK-07',
        status: PlanStatus.DRAFT,
        createdAt: pastDate,
        createdBy: 'operator-011',
        algorithmUsed: 'initial-algorithm',
        plannedStart: new Date('2026-01-10T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-10T10:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const initialCreatedAt = plan.createdAt.getTime();

      // Small delay to ensure timestamp difference
      await new Promise(resolve => setTimeout(resolve, 10));

      // Act
      plan.updateMetadata('operator-revised', 'optimized-algorithm-v2');

      // Assert
      expect(plan.createdBy).to.equal('operator-revised');
      expect(plan.algorithmUsed).to.equal('optimized-algorithm-v2');
      expect(plan.createdAt.getTime()).to.be.greaterThan(initialCreatedAt);
    });
  });

  describe('Target Day Normalization', () => {
    it('should normalize target day to date-only (remove time component)', () => {
      // Arrange
      const targetDayWithTime = new Date('2026-01-11T15:30:45.123Z');
      const props = {
        vvnId: 'VVN-2026-012',
        targetDay: targetDayWithTime,
        dockId: 'DOCK-08',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-012',
        algorithmUsed: 'date-normalizer',
        plannedStart: new Date('2026-01-11T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-11T10:00:00.000Z'),
        totalOperations: 0,
        operations: []
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isSuccess).to.be.true;
      const plan = result.getValue();
      const targetDay = plan.targetDay;
      expect(targetDay.toISOString().split('T')[0]).to.equal('2026-01-11');
    });
  });

  describe('Unique Sequence Numbers Validation', () => {
    it('should fail when operations have duplicate sequence numbers', () => {
      // Arrange
      const operation1 = PlannedOperation.create({
        sequenceNumber: 1,
        taskType: TaskType.LOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T09:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-01'] }
      }).getValue();

      const operation2 = PlannedOperation.create({
        sequenceNumber: 1, // Duplicate sequence number
        taskType: TaskType.UNLOAD_CONTAINER,
        plannedStart: new Date('2026-01-04T09:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        assignedResources: { craneIds: ['CRANE-02'] }
      }).getValue();

      const props = {
        vvnId: 'VVN-2026-013',
        targetDay: new Date('2026-01-04'),
        dockId: 'DOCK-09',
        status: PlanStatus.DRAFT,
        createdAt: new Date(),
        createdBy: 'operator-013',
        algorithmUsed: 'sequence-validator',
        plannedStart: new Date('2026-01-04T08:00:00.000Z'),
        plannedEnd: new Date('2026-01-04T10:00:00.000Z'),
        totalOperations: 2,
        operations: [operation1, operation2]
      };

      // Act
      const result = OperationPlan.create(props);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('unique sequence numbers');
    });
  });
});
