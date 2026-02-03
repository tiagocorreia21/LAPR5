import 'reflect-metadata';
import { expect } from 'chai';
import { OperationPlan } from '../../../../src/domain/OperationPlan/operationPlan';
import { PlannedOperation, AssignedResources } from '../../../../src/domain/OperationPlan/plannedOperation';
import { PlanStatus } from '../../../../src/domain/OperationPlan/planStatus';
import { TaskType } from '../../../../src/domain/OperationPlan/taskType';
import { UniqueEntityID } from '../../../../src/core/domain/UniqueEntityID';

describe('OperationPlan Aggregate Root', () => {

  const createValidPlannedOperation = (sequenceNumber: number): PlannedOperation => {
    const assignedResources: AssignedResources = {
      craneIds: ['CRANE-001'],
      truckIds: ['TRUCK-001']
    };

    return PlannedOperation.create({
      sequenceNumber: sequenceNumber,
      taskType: TaskType.UNLOAD_CONTAINER,
      plannedStart: new Date('2026-01-05T08:00:00Z'),
      plannedEnd: new Date('2026-01-05T09:00:00Z'),
      assignedResources: assignedResources
    }).getValue();
  };

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid OperationPlan with all required fields', () => {
        // Arrange
        const operations = [
          createValidPlannedOperation(1),
          createValidPlannedOperation(2)
        ];

        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 2,
          operations: operations
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.vvnId).to.equal('VVN-2026-001');
        expect(plan.targetDay).to.deep.equal(new Date('2026-01-05'));
        expect(plan.dockId).to.equal('DOCK-A');
        expect(plan.status).to.equal(PlanStatus.DRAFT);
        expect(plan.createdBy).to.equal('user@example.com');
        expect(plan.algorithmUsed).to.equal('GENETIC_ALGORITHM');
        expect(plan.plannedStart).to.deep.equal(new Date('2026-01-05T08:00:00Z'));
        expect(plan.plannedEnd).to.deep.equal(new Date('2026-01-05T18:00:00Z'));
        expect(plan.totalOperations).to.equal(2);
        expect(plan.operations).to.have.lengthOf(2);
      });

      it('should create OperationPlan with default status DRAFT', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-002',
          targetDay: new Date('2026-01-06'),
          dockId: 'DOCK-B',
          status: undefined as any,
          createdAt: undefined as any,
          createdBy: 'admin@example.com',
          algorithmUsed: 'SIMULATED_ANNEALING',
          plannedStart: new Date('2026-01-06T09:00:00Z'),
          plannedEnd: new Date('2026-01-06T17:00:00Z'),
          totalOperations: 0,
          operations: undefined as any
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.status).to.equal(PlanStatus.DRAFT);
        expect(plan.createdAt).to.be.instanceOf(Date);
        expect(plan.operations).to.be.an('array').that.is.empty;
        expect(plan.totalOperations).to.equal(0);
      });

      it('should create OperationPlan with empty operations array', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-003',
          targetDay: new Date('2026-01-07'),
          dockId: 'DOCK-C',
          status: PlanStatus.SCHEDULED,
          createdAt: new Date('2026-01-03T11:00:00Z'),
          createdBy: 'scheduler@example.com',
          algorithmUsed: 'GREEDY',
          plannedStart: new Date('2026-01-07T08:00:00Z'),
          plannedEnd: new Date('2026-01-07T16:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.operations).to.be.an('array').that.is.empty;
        expect(plan.totalOperations).to.equal(0);
      });

      it('should normalize targetDay to date-only', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-004',
          targetDay: new Date('2026-01-08T15:30:45.123Z'),
          dockId: 'DOCK-D',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T12:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'AUTO',
          plannedStart: new Date('2026-01-08T08:00:00Z'),
          plannedEnd: new Date('2026-01-08T16:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.targetDay).to.deep.equal(new Date('2026-01-08'));
      });

      it('should create OperationPlan with same plannedStart and plannedEnd', () => {
        // Arrange
        const sameTime = new Date('2026-01-09T10:00:00Z');
        const props = {
          vvnId: 'VVN-2026-005',
          targetDay: new Date('2026-01-09'),
          dockId: 'DOCK-E',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T13:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: sameTime,
          plannedEnd: sameTime,
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
      });

      it('should create OperationPlan with custom ID', () => {
        // Arrange
        const customId = new UniqueEntityID('custom-plan-id-123');
        const props = {
          vvnId: 'VVN-2026-006',
          targetDay: new Date('2026-01-10'),
          dockId: 'DOCK-F',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T14:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GREEDY',
          plannedStart: new Date('2026-01-10T08:00:00Z'),
          plannedEnd: new Date('2026-01-10T16:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props, customId);

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.planId).to.equal('custom-plan-id-123');
      });

      it('should create OperationPlan with all status types', () => {
        // Arrange
        const statusTypes = [
          PlanStatus.DRAFT,
          PlanStatus.SCHEDULED,
          PlanStatus.SUPERSEDED,
          PlanStatus.CANCELLED
        ];

        statusTypes.forEach((status) => {
          const props = {
            vvnId: 'VVN-2026-007',
            targetDay: new Date('2026-01-11'),
            dockId: 'DOCK-G',
            status: status,
            createdAt: new Date('2026-01-03T15:00:00Z'),
            createdBy: 'user@example.com',
            algorithmUsed: 'AUTO',
            plannedStart: new Date('2026-01-11T08:00:00Z'),
            plannedEnd: new Date('2026-01-11T16:00:00Z'),
            totalOperations: 0,
            operations: []
          };

          // Act
          const result = OperationPlan.create(props);

          // Assert
          expect(result.isSuccess).to.be.true;
          expect(result.getValue().status).to.equal(status);
        });
      });

    });

    describe('validation failures', () => {

      it('should fail when vvnId is null', () => {
        // Arrange
        const props = {
          vvnId: null as any,
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('vvnId');
      });

      it('should fail when targetDay is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: null as any,
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('targetDay');
      });

      it('should fail when dockId is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: null as any,
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('dockId');
      });

      it('should fail when createdBy is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: null as any,
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('createdBy');
      });

      it('should fail when algorithmUsed is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: null as any,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('algorithmUsed');
      });

      it('should fail when plannedStart is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: null as any,
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('plannedStart');
      });

      it('should fail when plannedEnd is null', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: null as any,
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('plannedEnd');
      });

      it('should fail when plannedStart is after plannedEnd', () => {
        // Arrange
        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T18:00:00Z'),
          plannedEnd: new Date('2026-01-05T08:00:00Z'),
          totalOperations: 0,
          operations: []
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Planned start must be before or equal to planned end');
      });

      it('should fail when operations have duplicate sequence numbers', () => {
        // Arrange
        const operations = [
          createValidPlannedOperation(1),
          createValidPlannedOperation(1) // Duplicate sequence number
        ];

        const props = {
          vvnId: 'VVN-2026-001',
          targetDay: new Date('2026-01-05'),
          dockId: 'DOCK-A',
          status: PlanStatus.DRAFT,
          createdAt: new Date('2026-01-03T10:00:00Z'),
          createdBy: 'user@example.com',
          algorithmUsed: 'GENETIC_ALGORITHM',
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T18:00:00Z'),
          totalOperations: 2,
          operations: operations
        };

        // Act
        const result = OperationPlan.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('All operations must have unique sequence numbers');
      });

    });

  });

  describe('addOperation', () => {

    it('should successfully add an operation to the plan', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-008',
        targetDay: new Date('2026-01-12'),
        dockId: 'DOCK-H',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T16:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'GREEDY',
        plannedStart: new Date('2026-01-12T08:00:00Z'),
        plannedEnd: new Date('2026-01-12T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const operation = createValidPlannedOperation(1);

      // Act
      const result = plan.addOperation(operation);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(plan.operations).to.have.lengthOf(1);
      expect(plan.totalOperations).to.equal(1);
      expect(plan.operations[0]).to.equal(operation);
    });

    it('should successfully add multiple operations', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-009',
        targetDay: new Date('2026-01-13'),
        dockId: 'DOCK-I',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T17:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'AUTO',
        plannedStart: new Date('2026-01-13T08:00:00Z'),
        plannedEnd: new Date('2026-01-13T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const operation1 = createValidPlannedOperation(1);
      const operation2 = createValidPlannedOperation(2);
      const operation3 = createValidPlannedOperation(3);

      // Act
      const result1 = plan.addOperation(operation1);
      const result2 = plan.addOperation(operation2);
      const result3 = plan.addOperation(operation3);

      // Assert
      expect(result1.isSuccess).to.be.true;
      expect(result2.isSuccess).to.be.true;
      expect(result3.isSuccess).to.be.true;
      expect(plan.operations).to.have.lengthOf(3);
      expect(plan.totalOperations).to.equal(3);
    });

    it('should fail when adding operation with duplicate sequence number', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-010',
        targetDay: new Date('2026-01-14'),
        dockId: 'DOCK-J',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T18:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'GENETIC_ALGORITHM',
        plannedStart: new Date('2026-01-14T08:00:00Z'),
        plannedEnd: new Date('2026-01-14T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const operation1 = createValidPlannedOperation(1);
      const operation2 = createValidPlannedOperation(1); // Duplicate

      // Act
      const result1 = plan.addOperation(operation1);
      const result2 = plan.addOperation(operation2);

      // Assert
      expect(result1.isSuccess).to.be.true;
      expect(result2.isFailure).to.be.true;
      expect(result2.error).to.equal('Operation with sequence 1 already exists');
      expect(plan.operations).to.have.lengthOf(1);
      expect(plan.totalOperations).to.equal(1);
    });

  });

  describe('setStatus', () => {

    it('should change status from DRAFT to SCHEDULED', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-011',
        targetDay: new Date('2026-01-15'),
        dockId: 'DOCK-K',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T19:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'AUTO',
        plannedStart: new Date('2026-01-15T08:00:00Z'),
        plannedEnd: new Date('2026-01-15T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();

      // Act
      plan.setStatus(PlanStatus.SCHEDULED);

      // Assert
      expect(plan.status).to.equal(PlanStatus.SCHEDULED);
    });

    it('should change status to CANCELLED', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-012',
        targetDay: new Date('2026-01-16'),
        dockId: 'DOCK-L',
        status: PlanStatus.SCHEDULED,
        createdAt: new Date('2026-01-03T20:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'GREEDY',
        plannedStart: new Date('2026-01-16T08:00:00Z'),
        plannedEnd: new Date('2026-01-16T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();

      // Act
      plan.setStatus(PlanStatus.CANCELLED);

      // Assert
      expect(plan.status).to.equal(PlanStatus.CANCELLED);
    });

    it('should change status to SUPERSEDED', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-013',
        targetDay: new Date('2026-01-17'),
        dockId: 'DOCK-M',
        status: PlanStatus.SCHEDULED,
        createdAt: new Date('2026-01-03T21:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'SIMULATED_ANNEALING',
        plannedStart: new Date('2026-01-17T08:00:00Z'),
        plannedEnd: new Date('2026-01-17T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();

      // Act
      plan.setStatus(PlanStatus.SUPERSEDED);

      // Assert
      expect(plan.status).to.equal(PlanStatus.SUPERSEDED);
    });

  });

  describe('updateMetadata', () => {

    it('should update createdBy and algorithmUsed', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-014',
        targetDay: new Date('2026-01-18'),
        dockId: 'DOCK-N',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T22:00:00Z'),
        createdBy: 'olduser@example.com',
        algorithmUsed: 'OLD_ALGORITHM',
        plannedStart: new Date('2026-01-18T08:00:00Z'),
        plannedEnd: new Date('2026-01-18T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const originalCreatedAt = plan.createdAt;

      // Wait a tiny bit to ensure time difference
      const beforeUpdate = new Date();

      // Act
      plan.updateMetadata('newuser@example.com', 'NEW_ALGORITHM');

      // Assert
      expect(plan.createdBy).to.equal('newuser@example.com');
      expect(plan.algorithmUsed).to.equal('NEW_ALGORITHM');
      expect(plan.createdAt.getTime()).to.be.greaterThanOrEqual(beforeUpdate.getTime());
      expect(plan.createdAt).to.not.deep.equal(originalCreatedAt);
    });

    it('should update createdAt to current time', () => {
      // Arrange
      const props = {
        vvnId: 'VVN-2026-015',
        targetDay: new Date('2026-01-19'),
        dockId: 'DOCK-O',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-01T00:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'GREEDY',
        plannedStart: new Date('2026-01-19T08:00:00Z'),
        plannedEnd: new Date('2026-01-19T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props).getValue();
      const now = new Date();

      // Act
      plan.updateMetadata('admin@example.com', 'AUTO');

      // Assert
      expect(plan.createdAt.getTime()).to.be.closeTo(now.getTime(), 1000); // Within 1 second
    });

  });

  describe('getters', () => {

    it('should return correct planId', () => {
      // Arrange
      const customId = new UniqueEntityID('test-plan-123');
      const props = {
        vvnId: 'VVN-2026-016',
        targetDay: new Date('2026-01-20'),
        dockId: 'DOCK-P',
        status: PlanStatus.DRAFT,
        createdAt: new Date('2026-01-03T23:00:00Z'),
        createdBy: 'user@example.com',
        algorithmUsed: 'GENETIC_ALGORITHM',
        plannedStart: new Date('2026-01-20T08:00:00Z'),
        plannedEnd: new Date('2026-01-20T16:00:00Z'),
        totalOperations: 0,
        operations: []
      };

      const plan = OperationPlan.create(props, customId).getValue();

      // Act & Assert
      expect(plan.planId).to.equal('test-plan-123');
      expect(plan.id.toString()).to.equal('test-plan-123');
    });

    it('should return all property values correctly', () => {
      // Arrange
      const operations = [createValidPlannedOperation(1)];
      const props = {
        vvnId: 'VVN-2026-017',
        targetDay: new Date('2026-01-21'),
        dockId: 'DOCK-Q',
        status: PlanStatus.SCHEDULED,
        createdAt: new Date('2026-01-04T00:00:00Z'),
        createdBy: 'scheduler@example.com',
        algorithmUsed: 'SIMULATED_ANNEALING',
        plannedStart: new Date('2026-01-21T07:00:00Z'),
        plannedEnd: new Date('2026-01-21T19:00:00Z'),
        totalOperations: 1,
        operations: operations
      };

      const plan = OperationPlan.create(props).getValue();

      // Act & Assert
      expect(plan.vvnId).to.equal('VVN-2026-017');
      expect(plan.targetDay).to.deep.equal(new Date('2026-01-21'));
      expect(plan.dockId).to.equal('DOCK-Q');
      expect(plan.status).to.equal(PlanStatus.SCHEDULED);
      expect(plan.createdAt).to.deep.equal(new Date('2026-01-04T00:00:00Z'));
      expect(plan.createdBy).to.equal('scheduler@example.com');
      expect(plan.algorithmUsed).to.equal('SIMULATED_ANNEALING');
      expect(plan.plannedStart).to.deep.equal(new Date('2026-01-21T07:00:00Z'));
      expect(plan.plannedEnd).to.deep.equal(new Date('2026-01-21T19:00:00Z'));
      expect(plan.totalOperations).to.equal(1);
      expect(plan.operations).to.deep.equal(operations);
    });

  });

});

