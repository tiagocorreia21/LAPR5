import 'reflect-metadata';
import { expect } from 'chai';
import * as sinon from 'sinon';
import ComplementaryTaskService from '../../../src/services/Services/complementaryTaskService';
import IComplementaryTaskRepo from '../../../src/services/IRepos/IComplementaryTaskRepo';
import { IComplementaryTaskDTO } from '../../../src/dto/IComplementaryTaskDTO';
import { ComplementaryTask } from '../../../src/domain/complementary_tasks/complementaryTask';
import { ComplementaryTaskMap } from '../../../src/mappers/ComplementaryTaskMap';
import { ComplementaryTaskMode } from '../../../src/domain/complementary_tasks/complementaryTaskMode';
import { ComplementaryTaskStatus } from '../../../src/domain/complementary_tasks/complementaryTaskStatus';
import { ResponsibleTeam } from '../../../src/domain/complementary_tasks/reponsibleTeam';
import { ComplementaryTaskCategoryId } from '../../../src/domain/complementaryTaskCategories/complementaryTaskCategoryId';
import { UniqueEntityID } from '../../../src/core/domain/UniqueEntityID';
import { Identifier } from '../../../src/domain/shared/identifier';

describe('ComplementaryTaskService', () => {
  let service: ComplementaryTaskService;
  let repoStub: sinon.SinonStubbedInstance<IComplementaryTaskRepo>;
  let sandbox: sinon.SinonSandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    // Create a stubbed repository
    repoStub = {
      findById: sandbox.stub(),
      findByIdentifier: sandbox.stub(),
      save: sandbox.stub(),
      getAll: sandbox.stub(),
      delete: sandbox.stub(),
      exists: sandbox.stub(),
      findByDomainId: sandbox.stub()
    } as any;

    service = new ComplementaryTaskService(repoStub);
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('getComplementaryTask', () => {

    it('should return a complementary task when found', async () => {
      // Arrange
      const taskIdentifier = 'TASK-001';
      const taskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Maintenance Team',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Maintenance Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-123')).getValue();

      repoStub.findByIdentifier.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(taskDTO);

      // Act
      const result = await service.getComplementaryTask(taskIdentifier);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(taskDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(taskIdentifier)).to.be.true;
    });

    it('should return failure when task is not found', async () => {
      // Arrange
      const taskIdentifier = 'NON-EXISTENT';
      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.getComplementaryTask(taskIdentifier);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task not found');
      expect(repoStub.findByIdentifier.calledOnceWith(taskIdentifier)).to.be.true;
    });

    it('should throw error when repository throws', async () => {
      // Arrange
      const taskIdentifier = 'TASK-ERR';
      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.getComplementaryTask(taskIdentifier);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('createComplementaryTask', () => {

    it('should create a new complementary task successfully', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-CREATE-001',
        responsibleTeam: 'Security Team',
        categoryId: 'cat-789',
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      const identifier = Identifier.create('TASK-CREATE-001').getValue();
      const team = ResponsibleTeam.create('Security Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-789');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }).getValue();

      const savedTaskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-CREATE-001',
        responsibleTeam: 'Security Team',
        categoryId: 'cat-789',
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(savedTaskDTO);

      // Act
      const result = await service.createComplementaryTask(taskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(savedTaskDTO);
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should fail when creating task with empty responsible team', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-ERR-TEAM',
        responsibleTeam: '',
        categoryId: 'cat-789',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const result = await service.createComplementaryTask(taskDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Responsible Team cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when creating task with null responsible team', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-ERR-NULL',
        responsibleTeam: null as any,
        categoryId: 'cat-789',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      // Act
      const result = await service.createComplementaryTask(taskDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('responsibleTeam');
      expect(repoStub.save.called).to.be.false;
    });

    it('should create task with PARALLEL mode', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-PARALLEL',
        responsibleTeam: 'IT Support',
        categoryId: 'cat-111',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const identifier = Identifier.create('TASK-PARALLEL').getValue();
      const team = ResponsibleTeam.create('IT Support').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-111');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }).getValue();

      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(taskDTO);

      // Act
      const result = await service.createComplementaryTask(taskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should create task with COMPLETED status', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-COMPLETED',
        responsibleTeam: 'Cleaning Team',
        categoryId: 'cat-222',
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      const identifier = Identifier.create('TASK-COMPLETED').getValue();
      const team = ResponsibleTeam.create('Cleaning Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-222');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Completed,
        categoryId
      }).getValue();

      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(taskDTO);

      // Act
      const result = await service.createComplementaryTask(taskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should throw error when repository throws during save', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-ERR-SAVE',
        responsibleTeam: 'Test Team',
        categoryId: 'cat-333',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const error = new Error('Database save error');
      repoStub.save.rejects(error);

      // Act & Assert
      try {
        await service.createComplementaryTask(taskDTO);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('updateComplementaryTask', () => {

    it('should update an existing complementary task successfully', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-001';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Updated Team',
        categoryId: 'cat-new',
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Original Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-old');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-456')).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(updatedTaskDTO);

      // Act
      const result = await service.updateComplementaryTask(updatedTaskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(updatedTaskDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(taskIdentifier)).to.be.true;
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should return failure when task to update is not found', async () => {
      // Arrange
      const taskDTO: IComplementaryTaskDTO = {
        identifier: 'NON-EXISTENT',
        responsibleTeam: 'Team',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.updateComplementaryTask(taskDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task not found');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when updating with empty responsible team', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-ERR';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: '',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Original Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-789')).getValue();

      repoStub.findByIdentifier.resolves(task);

      // Act
      const result = await service.updateComplementaryTask(updatedTaskDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Responsible Team cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should update task mode from PARALLEL to BLOCKING', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-MODE';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Team Alpha',
        categoryId: 'cat-456',
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Team Alpha').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-111')).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(updatedTaskDTO);

      // Act
      const result = await service.updateComplementaryTask(updatedTaskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should update task status from ONGOING to COMPLETED', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-STATUS';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Team Bravo',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'COMPLETED'
      };
      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Team Bravo').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-222')).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(updatedTaskDTO);

      // Act
      const result = await service.updateComplementaryTask(updatedTaskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should update task categoryId', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-CAT';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Team Charlie',
        categoryId: 'cat-new-999',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const identifier = Identifier.create(taskIdentifier).getValue();
      const team = ResponsibleTeam.create('Team Charlie').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-old');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-333')).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.save.resolves(task);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(updatedTaskDTO);

      // Act
      const result = await service.updateComplementaryTask(updatedTaskDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should throw error when repository throws during update', async () => {
      // Arrange
      const taskIdentifier = 'TASK-UPDATE-ERR-DB';
      const updatedTaskDTO: IComplementaryTaskDTO = {
        identifier: taskIdentifier,
        responsibleTeam: 'Team Delta',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.updateComplementaryTask(updatedTaskDTO);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('getComplementaryTasks', () => {

    it('should return all complementary tasks', async () => {
      // Arrange
      const team1 = ResponsibleTeam.create('Team 1').getValue();
      const team2 = ResponsibleTeam.create('Team 2').getValue();
      const categoryId1 = new ComplementaryTaskCategoryId('cat-1');
      const categoryId2 = new ComplementaryTaskCategoryId('cat-2');
      const identifier1 = Identifier.create('TASK-001').getValue();
      const identifier2 = Identifier.create('TASK-002').getValue();


      const task1 = ComplementaryTask.create({
        identifier: identifier1,
        team: team1,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId: categoryId1
      }, new UniqueEntityID('task-1')).getValue();

      const task2 = ComplementaryTask.create({
        identifier: identifier2,
        team: team2,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Completed,
        categoryId: categoryId2
      }, new UniqueEntityID('task-2')).getValue();

      const taskDTO1: IComplementaryTaskDTO = {
        identifier: 'task-1',
        responsibleTeam: 'Team 1',
        categoryId: 'cat-1',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const taskDTO2: IComplementaryTaskDTO = {
        identifier: 'task-2',
        responsibleTeam: 'Team 2',
        categoryId: 'cat-2',
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      repoStub.getAll.resolves([task1, task2]);
      const toDTOStub = sandbox.stub(ComplementaryTaskMap, 'toDTO');
      toDTOStub.onFirstCall().returns(taskDTO1);
      toDTOStub.onSecondCall().returns(taskDTO2);

      // Act
      const result = await service.getComplementaryTasks();

      // Assert
      expect(result.isSuccess).to.be.true;
      const tasks = result.getValue();
      expect(tasks).to.have.lengthOf(2);
      expect(tasks[0]).to.deep.equal(taskDTO1);
      expect(tasks[1]).to.deep.equal(taskDTO2);
      expect(repoStub.getAll.calledOnce).to.be.true;
    });

    it('should return empty array when no tasks exist', async () => {
      // Arrange
      repoStub.getAll.resolves([]);

      // Act
      const result = await service.getComplementaryTasks();

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.be.an('array').that.is.empty;
      expect(repoStub.getAll.calledOnce).to.be.true;
    });

    it('should return multiple tasks with different configurations', async () => {
      // Arrange
      const team1 = ResponsibleTeam.create('Engineering').getValue();
      const team2 = ResponsibleTeam.create('Security').getValue();
      const team3 = ResponsibleTeam.create('Maintenance').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-1');
      const identifier1 = Identifier.create('TASK-001').getValue();
      const identifier2 = Identifier.create('TASK-002').getValue();
      const identifier3 = Identifier.create('TASK-003').getValue();


      const task1 = ComplementaryTask.create({
        identifier: identifier1,
        team: team1,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }).getValue();

      const task2 = ComplementaryTask.create({
        identifier: identifier2,
        team: team2,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }).getValue();

      const task3 = ComplementaryTask.create({
        identifier: identifier3,
        team: team3,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Completed,
        categoryId
      }).getValue();

      repoStub.getAll.resolves([task1, task2, task3]);
      sandbox.stub(ComplementaryTaskMap, 'toDTO').callsFake((task) => ({
        id: task.id.toString(),
        responsibleTeam: task.responsibleTeam.value,
        categoryId: task.categoryId.toString(),
        mode: task.mode === ComplementaryTaskMode.PARALLEL ? 'PARALLEL' : 'BLOCKING',
        status: task.status === ComplementaryTaskStatus.Ongoing ? 'ONGOING' : 'COMPLETED'
      }));

      // Act
      const result = await service.getComplementaryTasks();

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.have.lengthOf(3);
    });

    it('should throw error when repository throws', async () => {
      // Arrange
      const error = new Error('Database connection error');
      repoStub.getAll.rejects(error);

      // Act & Assert
      try {
        await service.getComplementaryTasks();
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('deleteComplementaryTask', () => {

    it('should delete an existing complementary task successfully', async () => {
      // Arrange
      const taskId = 'task-to-delete';
      const taskDTO: IComplementaryTaskDTO = {
        identifier: taskId,
        responsibleTeam: 'Team to Delete',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'COMPLETED'
      };

      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Team to Delete').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Completed,
        categoryId
      }, new UniqueEntityID(taskId)).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.delete.resolves();
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(taskDTO);

      // Act
      const result = await service.deleteComplementaryTask(taskId);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(taskDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(taskId)).to.be.true;
      expect(repoStub.delete.calledOnceWith(task)).to.be.true;
    });

    it('should return failure when task to delete is not found', async () => {
      // Arrange
      const taskId = 'non-existent-task';
      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.deleteComplementaryTask(taskId);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task not found');
      expect(repoStub.delete.called).to.be.false;
    });

    it('should delete task with ONGOING status', async () => {
      // Arrange
      const taskId = 'ongoing-task';
      const taskDTO: IComplementaryTaskDTO = {
        identifier: taskId,
        responsibleTeam: 'Active Team',
        categoryId: 'cat-789',
        mode: 'BLOCKING',
        status: 'ONGOING'
      };

      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Active Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-789');
      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID(taskId)).getValue();

      repoStub.findByIdentifier.resolves(task);
      repoStub.delete.resolves();
      sandbox.stub(ComplementaryTaskMap, 'toDTO').returns(taskDTO);

      // Act
      const result = await service.deleteComplementaryTask(taskId);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().status).to.equal('ONGOING');
    });

    it('should throw error when repository throws during findByIdentifier', async () => {
      // Arrange
      const taskId = 'task-123';
      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.deleteComplementaryTask(taskId);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

    it('should throw error when repository throws during delete', async () => {
      // Arrange
      const taskId = 'task-456';
      const team = ResponsibleTeam.create('Test Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-456');
      const identifier = Identifier.create('TASK-001').getValue();

      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID(taskId)).getValue();

      const error = new Error('Delete operation failed');
      repoStub.findByIdentifier.resolves(task);
      repoStub.delete.rejects(error);

      // Act & Assert
      try {
        await service.deleteComplementaryTask(taskId);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('integration scenarios', () => {

    it('should create, retrieve, update, and delete a task in sequence', async () => {
      // Arrange - Create
      const createDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-INT-001',
        responsibleTeam: 'Integration Test Team',
        categoryId: 'cat-integration',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      const team = ResponsibleTeam.create('Integration Test Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-integration');
      const identifier = Identifier.create('TASK-INT-001').getValue();

      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId
      }, new UniqueEntityID('task-int')).getValue();

      const createdDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-INT-001',
        responsibleTeam: 'Integration Test Team',
        categoryId: 'cat-integration',
        mode: 'PARALLEL',
        status: 'ONGOING'
      };

      repoStub.findByIdentifier.resolves(task);
      repoStub.save.resolves(task);
      repoStub.delete.resolves();

      const toDTOStub = sandbox.stub(ComplementaryTaskMap, 'toDTO');
      toDTOStub.onFirstCall().returns(createdDTO);

      // Act - Create
      const createResult = await service.createComplementaryTask(createDTO);

      // Assert - Create
      expect(createResult.isSuccess).to.be.true;

      // Act - Retrieve
      const getResult = await service.getComplementaryTask('TASK-INT-001');

      // Assert - Retrieve
      expect(getResult.isSuccess).to.be.true;

      // Arrange - Update
      const updateDTO: IComplementaryTaskDTO = {
        identifier: 'TASK-INT-001',
        responsibleTeam: 'Updated Team',
        categoryId: 'cat-integration',
        mode: 'BLOCKING',
        status: 'COMPLETED'
      };

      toDTOStub.onSecondCall().returns(updateDTO);

      // Act - Update
      const updateResult = await service.updateComplementaryTask(updateDTO);

      // Assert - Update
      expect(updateResult.isSuccess).to.be.true;

      // Act - Delete
      toDTOStub.onThirdCall().returns(updateDTO);
      const deleteResult = await service.deleteComplementaryTask('TASK-INT-001');

      // Assert - Delete
      expect(deleteResult.isSuccess).to.be.true;
    });

  });

});
