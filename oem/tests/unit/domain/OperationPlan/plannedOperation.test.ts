import 'reflect-metadata';
import { expect } from 'chai';
import { PlannedOperation, AssignedResources } from '../../../../src/domain/OperationPlan/plannedOperation';
import { TaskType } from '../../../../src/domain/OperationPlan/taskType';

describe('PlannedOperation Value Object', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid PlannedOperation with all required fields', () => {
        // Arrange
        const assignedResources: AssignedResources = {
          craneIds: ['CRANE-001'],
          truckIds: ['TRUCK-001', 'TRUCK-002'],
          staffIds: ['STAFF-001'],
          storageAreaId: 'YARD-A1'
        };

        const props = {
          sequenceNumber: 1,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources,
          notes: 'Test operation'
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const operation = result.getValue();
        expect(operation.sequenceNumber).to.equal(1);
        expect(operation.taskType).to.equal(TaskType.UNLOAD_CONTAINER);
        expect(operation.plannedStart).to.deep.equal(new Date('2026-01-05T08:00:00Z'));
        expect(operation.plannedEnd).to.deep.equal(new Date('2026-01-05T09:00:00Z'));
        expect(operation.assignedResources).to.deep.equal(assignedResources);
        expect(operation.notes).to.equal('Test operation');
      });

      it('should create PlannedOperation without optional notes', () => {
        // Arrange
        const assignedResources: AssignedResources = {
          craneIds: ['CRANE-002']
        };

        const props = {
          sequenceNumber: 2,
          taskType: TaskType.LOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T10:00:00Z'),
          plannedEnd: new Date('2026-01-05T11:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const operation = result.getValue();
        expect(operation.sequenceNumber).to.equal(2);
        expect(operation.notes).to.be.undefined;
      });

      it('should create PlannedOperation with empty assigned resources', () => {
        // Arrange
        const assignedResources: AssignedResources = {};

        const props = {
          sequenceNumber: 3,
          taskType: TaskType.MOVE_TO_YARD,
          plannedStart: new Date('2026-01-05T12:00:00Z'),
          plannedEnd: new Date('2026-01-05T13:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
        const operation = result.getValue();
        expect(operation.assignedResources).to.deep.equal({});
      });

      it('should create PlannedOperation with same start and end time', () => {
        // Arrange
        const assignedResources: AssignedResources = {
          staffIds: ['STAFF-003']
        };

        const sameTime = new Date('2026-01-05T14:00:00Z');
        const props = {
          sequenceNumber: 4,
          taskType: TaskType.STACK_IN_YARD,
          plannedStart: sameTime,
          plannedEnd: sameTime,
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isSuccess).to.be.true;
      });

      it('should create PlannedOperation with all task types', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const taskTypes = [
          TaskType.UNLOAD_CONTAINER,
          TaskType.LOAD_CONTAINER,
          TaskType.MOVE_TO_YARD,
          TaskType.STACK_IN_YARD,
          TaskType.MOVE_TO_WAREHOUSE
        ];

        taskTypes.forEach((taskType, index) => {
          const props = {
            sequenceNumber: index + 1,
            taskType: taskType,
            plannedStart: new Date('2026-01-05T08:00:00Z'),
            plannedEnd: new Date('2026-01-05T09:00:00Z'),
            assignedResources: assignedResources
          };

          // Act
          const result = PlannedOperation.create(props);

          // Assert
          expect(result.isSuccess).to.be.true;
          expect(result.getValue().taskType).to.equal(taskType);
        });
      });

    });

    describe('validation failures', () => {

      it('should fail when sequenceNumber is null', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: null as any,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('sequenceNumber');
      });

      it('should fail when taskType is null', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: 1,
          taskType: null as any,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('taskType');
      });

      it('should fail when plannedStart is null', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: 1,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: null as any,
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('plannedStart');
      });

      it('should fail when plannedEnd is null', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: 1,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: null as any,
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('plannedEnd');
      });

      it('should fail when assignedResources is null', () => {
        // Arrange
        const props = {
          sequenceNumber: 1,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: null as any
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('assignedResources');
      });

      it('should fail when plannedStart is after plannedEnd', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: 1,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T10:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Planned start must be before or equal to planned end');
      });

      it('should fail when sequenceNumber is zero', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: 0,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Sequence number must be positive');
      });

      it('should fail when sequenceNumber is negative', () => {
        // Arrange
        const assignedResources: AssignedResources = {};
        const props = {
          sequenceNumber: -5,
          taskType: TaskType.UNLOAD_CONTAINER,
          plannedStart: new Date('2026-01-05T08:00:00Z'),
          plannedEnd: new Date('2026-01-05T09:00:00Z'),
          assignedResources: assignedResources
        };

        // Act
        const result = PlannedOperation.create(props);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Sequence number must be positive');
      });

    });

  });

  describe('toJSON', () => {

    it('should serialize to JSON correctly', () => {
      // Arrange
      const assignedResources: AssignedResources = {
        craneIds: ['CRANE-001'],
        truckIds: ['TRUCK-001'],
        staffIds: ['STAFF-001', 'STAFF-002'],
        storageAreaId: 'YARD-B1'
      };

      const props = {
        sequenceNumber: 5,
        taskType: TaskType.MOVE_TO_WAREHOUSE,
        plannedStart: new Date('2026-01-05T15:00:00Z'),
        plannedEnd: new Date('2026-01-05T16:00:00Z'),
        assignedResources: assignedResources,
        notes: 'Special handling required'
      };

      const operation = PlannedOperation.create(props).getValue();

      // Act
      const json = operation.toJSON();

      // Assert
      expect(json).to.deep.equal({
        sequenceNumber: 5,
        taskType: TaskType.MOVE_TO_WAREHOUSE,
        plannedStart: '2026-01-05T15:00:00.000Z',
        plannedEnd: '2026-01-05T16:00:00.000Z',
        assignedResources: assignedResources,
        notes: 'Special handling required'
      });
    });

    it('should serialize to JSON without notes', () => {
      // Arrange
      const assignedResources: AssignedResources = {
        craneIds: ['CRANE-002']
      };

      const props = {
        sequenceNumber: 6,
        taskType: TaskType.LOAD_CONTAINER,
        plannedStart: new Date('2026-01-05T17:00:00Z'),
        plannedEnd: new Date('2026-01-05T18:00:00Z'),
        assignedResources: assignedResources
      };

      const operation = PlannedOperation.create(props).getValue();

      // Act
      const json = operation.toJSON();

      // Assert
      expect(json.notes).to.be.undefined;
    });

  });

});

