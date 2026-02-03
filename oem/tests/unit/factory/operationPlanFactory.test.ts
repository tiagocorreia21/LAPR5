import 'reflect-metadata';
import { expect } from 'chai';
import { OperationPlanFactory, ISchedulingVVNResult, ISchedulingResult } from '../../../src/domain/OperationPlan/operationPlanFactory';
import { PlanStatus } from '../../../src/domain/OperationPlan/planStatus';
import { TaskType } from '../../../src/domain/OperationPlan/taskType';

describe('OperationPlanFactory', () => {

  describe('createFromSchedulingResult', () => {

    describe('successful creation', () => {

      it('should create an OperationPlan from valid scheduling result', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-001',
          dockId: 'DOCK-A',
          vesselName: 'TestVessel',
          plannedStart: '2026-01-05T08:00:00Z',
          plannedEnd: '2026-01-05T18:00:00Z',
          operations: [
            {
              sequenceNumber: 1,
              taskType: 'UNLOAD_CONTAINER',
              plannedStart: '2026-01-05T08:00:00Z',
              plannedEnd: '2026-01-05T10:00:00Z',
              assignedCranes: ['CRANE-001'],
              assignedTrucks: ['TRUCK-001'],
              assignedStaff: ['STAFF-001'],
              storageAreaId: 'YARD-A1',
              notes: 'First operation'
            },
            {
              sequenceNumber: 2,
              taskType: 'LOAD_CONTAINER',
              plannedStart: '2026-01-05T10:00:00Z',
              plannedEnd: '2026-01-05T12:00:00Z',
              assignedCranes: ['CRANE-002'],
              assignedTrucks: ['TRUCK-002']
            }
          ]
        };

        const targetDay = new Date('2026-01-05');
        const algorithmUsed = 'GENETIC_ALGORITHM';
        const createdBy = 'user@example.com';

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          targetDay,
          algorithmUsed,
          createdBy
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.vvnId).to.equal('VVN-2026-001');
        expect(plan.dockId).to.equal('DOCK-A');
        expect(plan.targetDay).to.deep.equal(targetDay);
        expect(plan.algorithmUsed).to.equal('GENETIC_ALGORITHM');
        expect(plan.createdBy).to.equal('user@example.com');
        expect(plan.status).to.equal(PlanStatus.DRAFT);
        expect(plan.plannedStart).to.deep.equal(new Date('2026-01-05T08:00:00Z'));
        expect(plan.plannedEnd).to.deep.equal(new Date('2026-01-05T18:00:00Z'));
        expect(plan.operations).to.have.lengthOf(2);
        expect(plan.totalOperations).to.equal(2);
      });

      it('should create OperationPlan with custom status', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-002',
          dockId: 'DOCK-B',
          plannedStart: '2026-01-06T09:00:00Z',
          plannedEnd: '2026-01-06T17:00:00Z',
          operations: []
        };

        const targetDay = new Date('2026-01-06');
        const algorithmUsed = 'SIMULATED_ANNEALING';
        const createdBy = 'admin@example.com';
        const status = PlanStatus.SCHEDULED;

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          targetDay,
          algorithmUsed,
          createdBy,
          status
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.status).to.equal(PlanStatus.SCHEDULED);
      });

      it('should create OperationPlan with empty operations', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-003',
          dockId: 'DOCK-C',
          plannedStart: '2026-01-07T08:00:00Z',
          plannedEnd: '2026-01-07T16:00:00Z',
          operations: []
        };

        const targetDay = new Date('2026-01-07');
        const algorithmUsed = 'GREEDY';
        const createdBy = 'scheduler@example.com';

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          targetDay,
          algorithmUsed,
          createdBy
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.operations).to.be.an('array').that.is.empty;
        expect(plan.totalOperations).to.equal(0);
      });

      it('should map all task type variations correctly', () => {
        // Arrange
        const taskTypeVariations = [
          { input: 'UNLOAD_CONTAINER', expected: TaskType.UNLOAD_CONTAINER },
          { input: 'UNLOAD', expected: TaskType.UNLOAD_CONTAINER },
          { input: 'UNLOADING', expected: TaskType.UNLOAD_CONTAINER },
          { input: 'LOAD_CONTAINER', expected: TaskType.LOAD_CONTAINER },
          { input: 'LOAD', expected: TaskType.LOAD_CONTAINER },
          { input: 'LOADING', expected: TaskType.LOAD_CONTAINER },
          { input: 'MOVE_TO_YARD', expected: TaskType.MOVE_TO_YARD },
          { input: 'YARD_MOVE', expected: TaskType.MOVE_TO_YARD },
          { input: 'STACK_IN_YARD', expected: TaskType.STACK_IN_YARD },
          { input: 'YARD_STACK', expected: TaskType.STACK_IN_YARD },
          { input: 'STACKING', expected: TaskType.STACK_IN_YARD },
          { input: 'MOVE_TO_WAREHOUSE', expected: TaskType.MOVE_TO_WAREHOUSE },
          { input: 'WAREHOUSE_MOVE', expected: TaskType.MOVE_TO_WAREHOUSE }
        ];

        taskTypeVariations.forEach(({ input, expected }) => {
          const schedulingResult: ISchedulingVVNResult = {
            vvnId: 'VVN-2026-004',
            dockId: 'DOCK-D',
            plannedStart: '2026-01-08T08:00:00Z',
            plannedEnd: '2026-01-08T16:00:00Z',
            operations: [
              {
                sequenceNumber: 1,
                taskType: input,
                plannedStart: '2026-01-08T08:00:00Z',
                plannedEnd: '2026-01-08T09:00:00Z'
              }
            ]
          };

          // Act
          const result = OperationPlanFactory.createFromSchedulingResult(
            schedulingResult,
            new Date('2026-01-08'),
            'AUTO',
            'user@example.com'
          );

          // Assert
          expect(result.isSuccess).to.be.true;
          const plan = result.getValue();
          expect(plan.operations[0].taskType).to.equal(expected);
        });
      });

      it('should handle case-insensitive task types', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-005',
          dockId: 'DOCK-E',
          plannedStart: '2026-01-09T08:00:00Z',
          plannedEnd: '2026-01-09T16:00:00Z',
          operations: [
            {
              sequenceNumber: 1,
              taskType: 'unload_container',
              plannedStart: '2026-01-09T08:00:00Z',
              plannedEnd: '2026-01-09T09:00:00Z'
            },
            {
              sequenceNumber: 2,
              taskType: 'Load',
              plannedStart: '2026-01-09T09:00:00Z',
              plannedEnd: '2026-01-09T10:00:00Z'
            }
          ]
        };

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          new Date('2026-01-09'),
          'GENETIC_ALGORITHM',
          'user@example.com'
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.operations[0].taskType).to.equal(TaskType.UNLOAD_CONTAINER);
        expect(plan.operations[1].taskType).to.equal(TaskType.LOAD_CONTAINER);
      });

      it('should handle operations with minimal assigned resources', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-006',
          dockId: 'DOCK-F',
          plannedStart: '2026-01-10T08:00:00Z',
          plannedEnd: '2026-01-10T16:00:00Z',
          operations: [
            {
              sequenceNumber: 1,
              taskType: 'MOVE_TO_YARD',
              plannedStart: '2026-01-10T08:00:00Z',
              plannedEnd: '2026-01-10T09:00:00Z'
            }
          ]
        };

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          new Date('2026-01-10'),
          'GREEDY',
          'user@example.com'
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plan = result.getValue();
        expect(plan.operations[0].assignedResources).to.exist;
        expect(plan.operations[0].assignedResources.craneIds).to.be.undefined;
        expect(plan.operations[0].assignedResources.truckIds).to.be.undefined;
        expect(plan.operations[0].assignedResources.staffIds).to.be.undefined;
        expect(plan.operations[0].assignedResources.storageAreaId).to.be.undefined;
      });

    });

    describe('validation failures', () => {

      it('should fail with invalid task type', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-007',
          dockId: 'DOCK-G',
          plannedStart: '2026-01-11T08:00:00Z',
          plannedEnd: '2026-01-11T16:00:00Z',
          operations: [
            {
              sequenceNumber: 1,
              taskType: 'INVALID_TASK_TYPE',
              plannedStart: '2026-01-11T08:00:00Z',
              plannedEnd: '2026-01-11T09:00:00Z'
            }
          ]
        };

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          new Date('2026-01-11'),
          'AUTO',
          'user@example.com'
        );

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('Invalid task type');
      });

      it('should fail when operation creation fails', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-008',
          dockId: 'DOCK-H',
          plannedStart: '2026-01-12T08:00:00Z',
          plannedEnd: '2026-01-12T16:00:00Z',
          operations: [
            {
              sequenceNumber: -1, // Invalid sequence number
              taskType: 'UNLOAD',
              plannedStart: '2026-01-12T08:00:00Z',
              plannedEnd: '2026-01-12T09:00:00Z'
            }
          ]
        };

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          new Date('2026-01-12'),
          'GENETIC_ALGORITHM',
          'user@example.com'
        );

        // Assert
        expect(result.isFailure).to.be.true;
      });

      it('should fail when operation has invalid time range', () => {
        // Arrange
        const schedulingResult: ISchedulingVVNResult = {
          vvnId: 'VVN-2026-009',
          dockId: 'DOCK-I',
          plannedStart: '2026-01-13T08:00:00Z',
          plannedEnd: '2026-01-13T16:00:00Z',
          operations: [
            {
              sequenceNumber: 1,
              taskType: 'LOAD',
              plannedStart: '2026-01-13T10:00:00Z',
              plannedEnd: '2026-01-13T09:00:00Z' // End before start
            }
          ]
        };

        // Act
        const result = OperationPlanFactory.createFromSchedulingResult(
          schedulingResult,
          new Date('2026-01-13'),
          'SIMULATED_ANNEALING',
          'user@example.com'
        );

        // Assert
        expect(result.isFailure).to.be.true;
      });

    });

  });

  describe('createMultipleFromSchedulingResult', () => {

    describe('successful creation', () => {

      it('should create multiple operation plans from scheduling result', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-14',
          algorithm: 'AUTO',
          algorithmUsed: 'GENETIC_ALGORITHM',
          schedules: [
            {
              vvnId: 'VVN-2026-010',
              dockId: 'DOCK-J',
              plannedStart: '2026-01-14T08:00:00Z',
              plannedEnd: '2026-01-14T12:00:00Z',
              operations: [
                {
                  sequenceNumber: 1,
                  taskType: 'UNLOAD',
                  plannedStart: '2026-01-14T08:00:00Z',
                  plannedEnd: '2026-01-14T10:00:00Z'
                }
              ]
            },
            {
              vvnId: 'VVN-2026-011',
              dockId: 'DOCK-K',
              plannedStart: '2026-01-14T13:00:00Z',
              plannedEnd: '2026-01-14T17:00:00Z',
              operations: [
                {
                  sequenceNumber: 1,
                  taskType: 'LOAD',
                  plannedStart: '2026-01-14T13:00:00Z',
                  plannedEnd: '2026-01-14T15:00:00Z'
                }
              ]
            }
          ]
        };

        const createdBy = 'scheduler@example.com';

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plans = result.getValue();
        expect(plans).to.have.lengthOf(2);
        expect(plans[0].vvnId).to.equal('VVN-2026-010');
        expect(plans[1].vvnId).to.equal('VVN-2026-011');
        expect(plans[0].algorithmUsed).to.equal('GENETIC_ALGORITHM');
        expect(plans[1].algorithmUsed).to.equal('GENETIC_ALGORITHM');
      });

      it('should create multiple plans with custom status', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-15',
          algorithm: 'GREEDY',
          algorithmUsed: 'GREEDY',
          schedules: [
            {
              vvnId: 'VVN-2026-012',
              dockId: 'DOCK-L',
              plannedStart: '2026-01-15T08:00:00Z',
              plannedEnd: '2026-01-15T12:00:00Z',
              operations: []
            },
            {
              vvnId: 'VVN-2026-013',
              dockId: 'DOCK-M',
              plannedStart: '2026-01-15T13:00:00Z',
              plannedEnd: '2026-01-15T17:00:00Z',
              operations: []
            }
          ]
        };

        const createdBy = 'admin@example.com';
        const status = PlanStatus.SCHEDULED;

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy,
          status
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plans = result.getValue();
        expect(plans).to.have.lengthOf(2);
        plans.forEach(plan => {
          expect(plan.status).to.equal(PlanStatus.SCHEDULED);
        });
      });

      it('should create empty array when no schedules provided', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-16',
          algorithm: 'AUTO',
          algorithmUsed: 'SIMULATED_ANNEALING',
          schedules: []
        };

        const createdBy = 'user@example.com';

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plans = result.getValue();
        expect(plans).to.be.an('array').that.is.empty;
      });

      it('should create plans with same target day and algorithm', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-17',
          algorithm: 'AUTO',
          algorithmUsed: 'GENETIC_ALGORITHM',
          schedules: [
            {
              vvnId: 'VVN-2026-014',
              dockId: 'DOCK-N',
              plannedStart: '2026-01-17T08:00:00Z',
              plannedEnd: '2026-01-17T12:00:00Z',
              operations: []
            },
            {
              vvnId: 'VVN-2026-015',
              dockId: 'DOCK-O',
              plannedStart: '2026-01-17T13:00:00Z',
              plannedEnd: '2026-01-17T17:00:00Z',
              operations: []
            },
            {
              vvnId: 'VVN-2026-016',
              dockId: 'DOCK-P',
              plannedStart: '2026-01-17T18:00:00Z',
              plannedEnd: '2026-01-17T22:00:00Z',
              operations: []
            }
          ]
        };

        const createdBy = 'scheduler@example.com';

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy
        );

        // Assert
        expect(result.isSuccess).to.be.true;
        const plans = result.getValue();
        expect(plans).to.have.lengthOf(3);

        const targetDay = new Date('2026-01-17');
        plans.forEach(plan => {
          expect(plan.targetDay).to.deep.equal(targetDay);
          expect(plan.algorithmUsed).to.equal('GENETIC_ALGORITHM');
          expect(plan.createdBy).to.equal('scheduler@example.com');
        });
      });

    });

    describe('validation failures', () => {

      it('should fail when one schedule has invalid data', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-18',
          algorithm: 'GREEDY',
          algorithmUsed: 'GREEDY',
          schedules: [
            {
              vvnId: 'VVN-2026-017',
              dockId: 'DOCK-Q',
              plannedStart: '2026-01-18T08:00:00Z',
              plannedEnd: '2026-01-18T12:00:00Z',
              operations: []
            },
            {
              vvnId: 'VVN-2026-018',
              dockId: 'DOCK-R',
              plannedStart: '2026-01-18T13:00:00Z',
              plannedEnd: '2026-01-18T17:00:00Z',
              operations: [
                {
                  sequenceNumber: 1,
                  taskType: 'INVALID_TYPE',
                  plannedStart: '2026-01-18T13:00:00Z',
                  plannedEnd: '2026-01-18T14:00:00Z'
                }
              ]
            }
          ]
        };

        const createdBy = 'user@example.com';

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy
        );

        // Assert
        expect(result.isFailure).to.be.true;
      });

      it('should fail when schedule has invalid time range', () => {
        // Arrange
        const schedulingResult: ISchedulingResult = {
          success: true,
          targetDay: '2026-01-19',
          algorithm: 'AUTO',
          algorithmUsed: 'SIMULATED_ANNEALING',
          schedules: [
            {
              vvnId: 'VVN-2026-019',
              dockId: 'DOCK-S',
              plannedStart: '2026-01-19T18:00:00Z',
              plannedEnd: '2026-01-19T08:00:00Z', // End before start
              operations: []
            }
          ]
        };

        const createdBy = 'user@example.com';

        // Act
        const result = OperationPlanFactory.createMultipleFromSchedulingResult(
          schedulingResult,
          createdBy
        );

        // Assert
        expect(result.isFailure).to.be.true;
      });

    });

  });

});
