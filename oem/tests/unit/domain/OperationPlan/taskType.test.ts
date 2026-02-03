import 'reflect-metadata';
import { expect } from 'chai';
import { TaskType } from '../../../../src/domain/OperationPlan/taskType';

describe('TaskType Enum', () => {

  describe('enum values', () => {

    it('should have UNLOAD_CONTAINER type', () => {
      expect(TaskType.UNLOAD_CONTAINER).to.equal('UNLOAD_CONTAINER');
    });

    it('should have LOAD_CONTAINER type', () => {
      expect(TaskType.LOAD_CONTAINER).to.equal('LOAD_CONTAINER');
    });

    it('should have MOVE_TO_YARD type', () => {
      expect(TaskType.MOVE_TO_YARD).to.equal('MOVE_TO_YARD');
    });

    it('should have STACK_IN_YARD type', () => {
      expect(TaskType.STACK_IN_YARD).to.equal('STACK_IN_YARD');
    });

    it('should have MOVE_TO_WAREHOUSE type', () => {
      expect(TaskType.MOVE_TO_WAREHOUSE).to.equal('MOVE_TO_WAREHOUSE');
    });

  });

  describe('enum usage', () => {

    it('should allow comparison of enum values', () => {
      const type1 = TaskType.UNLOAD_CONTAINER;
      const type2 = TaskType.UNLOAD_CONTAINER;
      const type3 = TaskType.LOAD_CONTAINER;

      expect(type1).to.equal(type2);
      expect(type1).to.not.equal(type3);
    });

    it('should be usable in switch statements', () => {
      const testTaskType = (taskType: TaskType): string => {
        switch (taskType) {
          case TaskType.UNLOAD_CONTAINER:
            return 'Unloading container';
          case TaskType.LOAD_CONTAINER:
            return 'Loading container';
          case TaskType.MOVE_TO_YARD:
            return 'Moving to yard';
          case TaskType.STACK_IN_YARD:
            return 'Stacking in yard';
          case TaskType.MOVE_TO_WAREHOUSE:
            return 'Moving to warehouse';
          default:
            return 'Unknown task type';
        }
      };

      expect(testTaskType(TaskType.UNLOAD_CONTAINER)).to.equal('Unloading container');
      expect(testTaskType(TaskType.LOAD_CONTAINER)).to.equal('Loading container');
      expect(testTaskType(TaskType.MOVE_TO_YARD)).to.equal('Moving to yard');
      expect(testTaskType(TaskType.STACK_IN_YARD)).to.equal('Stacking in yard');
      expect(testTaskType(TaskType.MOVE_TO_WAREHOUSE)).to.equal('Moving to warehouse');
    });

    it('should be usable in arrays', () => {
      const taskTypes: TaskType[] = [
        TaskType.UNLOAD_CONTAINER,
        TaskType.LOAD_CONTAINER,
        TaskType.MOVE_TO_YARD,
        TaskType.STACK_IN_YARD,
        TaskType.MOVE_TO_WAREHOUSE
      ];

      expect(taskTypes).to.have.lengthOf(5);
      expect(taskTypes).to.include(TaskType.UNLOAD_CONTAINER);
      expect(taskTypes).to.include(TaskType.LOAD_CONTAINER);
      expect(taskTypes).to.include(TaskType.MOVE_TO_YARD);
      expect(taskTypes).to.include(TaskType.STACK_IN_YARD);
      expect(taskTypes).to.include(TaskType.MOVE_TO_WAREHOUSE);
    });

    it('should be usable in objects', () => {
      const taskTypeMapping = {
        [TaskType.UNLOAD_CONTAINER]: 'Unload operation',
        [TaskType.LOAD_CONTAINER]: 'Load operation',
        [TaskType.MOVE_TO_YARD]: 'Yard move operation',
        [TaskType.STACK_IN_YARD]: 'Stacking operation',
        [TaskType.MOVE_TO_WAREHOUSE]: 'Warehouse move operation'
      };

      expect(taskTypeMapping[TaskType.UNLOAD_CONTAINER]).to.equal('Unload operation');
      expect(taskTypeMapping[TaskType.LOAD_CONTAINER]).to.equal('Load operation');
      expect(taskTypeMapping[TaskType.MOVE_TO_YARD]).to.equal('Yard move operation');
      expect(taskTypeMapping[TaskType.STACK_IN_YARD]).to.equal('Stacking operation');
      expect(taskTypeMapping[TaskType.MOVE_TO_WAREHOUSE]).to.equal('Warehouse move operation');
    });

  });

  describe('string conversion', () => {

    it('should convert to string', () => {
      expect(String(TaskType.UNLOAD_CONTAINER)).to.equal('UNLOAD_CONTAINER');
      expect(String(TaskType.LOAD_CONTAINER)).to.equal('LOAD_CONTAINER');
      expect(String(TaskType.MOVE_TO_YARD)).to.equal('MOVE_TO_YARD');
      expect(String(TaskType.STACK_IN_YARD)).to.equal('STACK_IN_YARD');
      expect(String(TaskType.MOVE_TO_WAREHOUSE)).to.equal('MOVE_TO_WAREHOUSE');
    });

    it('should work with Object.values', () => {
      const values = Object.values(TaskType);
      expect(values).to.have.lengthOf(5);
      expect(values).to.include('UNLOAD_CONTAINER');
      expect(values).to.include('LOAD_CONTAINER');
      expect(values).to.include('MOVE_TO_YARD');
      expect(values).to.include('STACK_IN_YARD');
      expect(values).to.include('MOVE_TO_WAREHOUSE');
    });

    it('should work with Object.keys', () => {
      const keys = Object.keys(TaskType);
      expect(keys).to.have.lengthOf(5);
      expect(keys).to.include('UNLOAD_CONTAINER');
      expect(keys).to.include('LOAD_CONTAINER');
      expect(keys).to.include('MOVE_TO_YARD');
      expect(keys).to.include('STACK_IN_YARD');
      expect(keys).to.include('MOVE_TO_WAREHOUSE');
    });

  });

  describe('type checking', () => {

    it('should accept valid enum values', () => {
      const validateTaskType = (taskType: TaskType): boolean => {
        return Object.values(TaskType).includes(taskType);
      };

      expect(validateTaskType(TaskType.UNLOAD_CONTAINER)).to.be.true;
      expect(validateTaskType(TaskType.LOAD_CONTAINER)).to.be.true;
      expect(validateTaskType(TaskType.MOVE_TO_YARD)).to.be.true;
      expect(validateTaskType(TaskType.STACK_IN_YARD)).to.be.true;
      expect(validateTaskType(TaskType.MOVE_TO_WAREHOUSE)).to.be.true;
    });

    it('should be usable in type guards', () => {
      const isContainerOperation = (taskType: TaskType): boolean => {
        return taskType === TaskType.UNLOAD_CONTAINER || taskType === TaskType.LOAD_CONTAINER;
      };

      expect(isContainerOperation(TaskType.UNLOAD_CONTAINER)).to.be.true;
      expect(isContainerOperation(TaskType.LOAD_CONTAINER)).to.be.true;
      expect(isContainerOperation(TaskType.MOVE_TO_YARD)).to.be.false;
      expect(isContainerOperation(TaskType.STACK_IN_YARD)).to.be.false;
      expect(isContainerOperation(TaskType.MOVE_TO_WAREHOUSE)).to.be.false;
    });

    it('should categorize yard operations', () => {
      const isYardOperation = (taskType: TaskType): boolean => {
        return taskType === TaskType.MOVE_TO_YARD || taskType === TaskType.STACK_IN_YARD;
      };

      expect(isYardOperation(TaskType.MOVE_TO_YARD)).to.be.true;
      expect(isYardOperation(TaskType.STACK_IN_YARD)).to.be.true;
      expect(isYardOperation(TaskType.UNLOAD_CONTAINER)).to.be.false;
      expect(isYardOperation(TaskType.LOAD_CONTAINER)).to.be.false;
      expect(isYardOperation(TaskType.MOVE_TO_WAREHOUSE)).to.be.false;
    });

  });

  describe('business logic', () => {

    it('should identify loading/unloading operations', () => {
      const requiresCrane = (taskType: TaskType): boolean => {
        return taskType === TaskType.UNLOAD_CONTAINER || taskType === TaskType.LOAD_CONTAINER;
      };

      expect(requiresCrane(TaskType.UNLOAD_CONTAINER)).to.be.true;
      expect(requiresCrane(TaskType.LOAD_CONTAINER)).to.be.true;
      expect(requiresCrane(TaskType.MOVE_TO_YARD)).to.be.false;
      expect(requiresCrane(TaskType.STACK_IN_YARD)).to.be.false;
      expect(requiresCrane(TaskType.MOVE_TO_WAREHOUSE)).to.be.false;
    });

    it('should identify movement operations', () => {
      const requiresTruck = (taskType: TaskType): boolean => {
        return taskType === TaskType.MOVE_TO_YARD ||
               taskType === TaskType.MOVE_TO_WAREHOUSE;
      };

      expect(requiresTruck(TaskType.MOVE_TO_YARD)).to.be.true;
      expect(requiresTruck(TaskType.MOVE_TO_WAREHOUSE)).to.be.true;
      expect(requiresTruck(TaskType.UNLOAD_CONTAINER)).to.be.false;
      expect(requiresTruck(TaskType.LOAD_CONTAINER)).to.be.false;
      expect(requiresTruck(TaskType.STACK_IN_YARD)).to.be.false;
    });

    it('should filter by operation type', () => {
      const allTaskTypes = Object.values(TaskType);

      const containerOps = allTaskTypes.filter(type =>
        type === TaskType.UNLOAD_CONTAINER || type === TaskType.LOAD_CONTAINER
      );

      const yardOps = allTaskTypes.filter(type =>
        type === TaskType.MOVE_TO_YARD || type === TaskType.STACK_IN_YARD
      );

      const warehouseOps = allTaskTypes.filter(type =>
        type === TaskType.MOVE_TO_WAREHOUSE
      );

      expect(containerOps).to.have.lengthOf(2);
      expect(yardOps).to.have.lengthOf(2);
      expect(warehouseOps).to.have.lengthOf(1);
    });

  });

});
