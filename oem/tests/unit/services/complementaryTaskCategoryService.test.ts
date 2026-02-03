import 'reflect-metadata';
import { expect } from 'chai';
import * as sinon from 'sinon';
import ComplementaryTaskCategoryService from '../../../src/services/Services/complementaryTaskCategoryService';
import IComplementaryTaskCategoryRepo from '../../../src/services/IRepos/IComplementaryTaskCategoryRepo';
import IComplementaryTaskCategoryDTO from '../../../src/dto/IComplementaryTaskCategoryDTO';
import { ComplementaryTaskCategory } from '../../../src/domain/complementaryTaskCategories/complementaryTaskCategory';
import { ComplementaryTaskCategoryMap } from '../../../src/mappers/ComplementaryTaskCategoryMap';
import { UniqueEntityID } from '../../../src/core/domain/UniqueEntityID';

describe('ComplementaryTaskCategoryService', () => {
  let service: ComplementaryTaskCategoryService;
  let repoStub: sinon.SinonStubbedInstance<IComplementaryTaskCategoryRepo>;
  let sandbox: sinon.SinonSandbox;

  beforeEach(() => {
    sandbox = sinon.createSandbox();

    // Create a stubbed repository
    repoStub = {
      findByDomainId: sandbox.stub(),
      findByIdentifier: sandbox.stub(),
      save: sandbox.stub(),
      getAll: sandbox.stub(),
      delete: sandbox.stub(),
      exists: sandbox.stub(),
      findById: sandbox.stub()
    } as any;

    service = new ComplementaryTaskCategoryService(repoStub);
  });

  afterEach(() => {
    sandbox.restore();
  });

  describe('getComplementaryTaskCategory', () => {

    it('should return a complementary task category when found', async () => {
      // Arrange
      const categoryIdentifier = 'CAT-001';
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryIdentifier,
        name: 'Cleaning',
        description: 'General cleaning tasks',
        duration: 30
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryIdentifier,
        name: 'Cleaning',
        description: 'General cleaning tasks',
        duration: 30
      }, new UniqueEntityID('cat-123')).getValue();

      repoStub.findByIdentifier.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(categoryDTO);

      // Act
      const result = await service.getComplementaryTaskCategory(categoryIdentifier);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(categoryDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(categoryIdentifier)).to.be.true;
    });

    it('should return failure when category is not found', async () => {
      // Arrange
      const categoryIdentifier = 'NON-EXISTENT';
      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.getComplementaryTaskCategory(categoryIdentifier);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task category not found');
      expect(repoStub.findByIdentifier.calledOnceWith(categoryIdentifier)).to.be.true;
    });

    it('should throw error when repository throws', async () => {
      // Arrange
      const categoryIdentifier = 'CAT-ERR';
      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.getComplementaryTaskCategory(categoryIdentifier);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('createComplementaryTaskCategory', () => {

    it('should create a new complementary task category successfully', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-CREATE-001',
        name: 'Maintenance',
        description: 'Equipment maintenance tasks',
        duration: 60
      };

      const category = ComplementaryTaskCategory.create(categoryDTO).getValue();

      const savedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-CREATE-001',
        name: 'Maintenance',
        description: 'Equipment maintenance tasks',
        duration: 60
      };

      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(savedCategoryDTO);

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(savedCategoryDTO);
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should fail when creating category with empty name', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-ERR-NAME',
        name: '',
        description: 'Some description',
        duration: 30
      };

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Name cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when creating category with empty description', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-ERR-DESC',
        name: 'Valid Name',
        description: '',
        duration: 30
      };

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Description cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when creating category with zero duration', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-ERR-ZERO',
        name: 'Valid Name',
        description: 'Valid Description',
        duration: 0
      };

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be greater than zero.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when creating category with negative duration', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-ERR-NEG',
        name: 'Valid Name',
        description: 'Valid Description',
        duration: -10
      };

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be a non-negative number.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when creating category with null name', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-ERR-NULL',
        name: null as any,
        description: 'Valid Description',
        duration: 30
      };

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('name');
      expect(repoStub.save.called).to.be.false;
    });

    it('should create category with decimal duration', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-DECIMAL',
        name: 'Quick Task',
        description: 'Short duration task',
        duration: 15.5
      };

      const category = ComplementaryTaskCategory.create(categoryDTO).getValue();

      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(categoryDTO);

      // Act
      const result = await service.createComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should throw error when repository throws during save', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-SAVE-ERR',
        name: 'Test Category',
        description: 'Test Description',
        duration: 45
      };

      const error = new Error('Database save error');
      repoStub.save.rejects(error);

      // Act & Assert
      try {
        await service.createComplementaryTaskCategory(categoryDTO);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('updateComplementaryTaskCategory', () => {

    it('should update an existing complementary task category successfully', async () => {
      // Arrange
      const categoryId = 'cat-456';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Updated Name',
        description: 'Updated Description',
        duration: 90
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(updatedCategoryDTO);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(updatedCategoryDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(categoryId)).to.be.true;
      expect(repoStub.save.calledOnce).to.be.true;
    });

    it('should return failure when category to update is not found', async () => {
      // Arrange
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'non-existent-cat',
        name: 'Name',
        description: 'Description',
        duration: 30
      };

      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.updateComplementaryTaskCategory(categoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task category not found');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when updating with empty name', async () => {
      // Arrange
      const categoryId = 'cat-789';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: '',
        description: 'Valid Description',
        duration: 30
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Name cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when updating with empty description', async () => {
      // Arrange
      const categoryId = 'cat-111';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Valid Name',
        description: '',
        duration: 30
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Description cannot be empty.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should fail when updating with zero duration', async () => {
      // Arrange
      const categoryId = 'cat-222';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Valid Name',
        description: 'Valid Description',
        duration: 0
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be greater than zero.');
      expect(repoStub.save.called).to.be.false;
    });

    it('should update only name while keeping other fields', async () => {
      // Arrange
      const categoryId = 'cat-333';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'New Name Only',
        description: 'Original Description',
        duration: 30
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(updatedCategoryDTO);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should update only description while keeping other fields', async () => {
      // Arrange
      const categoryId = 'cat-444';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Original Name',
        description: 'New Description Only',
        duration: 30
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(updatedCategoryDTO);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should update only duration while keeping other fields', async () => {
      // Arrange
      const categoryId = 'cat-555';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 120
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Original Name',
        description: 'Original Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.save.resolves(category);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(updatedCategoryDTO);

      // Act
      const result = await service.updateComplementaryTaskCategory(updatedCategoryDTO);

      // Assert
      expect(result.isSuccess).to.be.true;
    });

    it('should throw error when repository throws during update', async () => {
      // Arrange
      const categoryId = 'cat-666';
      const updatedCategoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Test Name',
        description: 'Test Description',
        duration: 45
      };

      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.updateComplementaryTaskCategory(updatedCategoryDTO);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('getComplementaryTaskCategories', () => {

    it('should return all complementary task categories', async () => {
      // Arrange
      const category1 = ComplementaryTaskCategory.create({
        identifier: 'cat-1',
        name: 'Category 1',
        description: 'Description 1',
        duration: 30
      }, new UniqueEntityID('cat-1')).getValue();

      const category2 = ComplementaryTaskCategory.create({
        identifier: 'cat-2',
        name: 'Category 2',
        description: 'Description 2',
        duration: 60
      }, new UniqueEntityID('cat-2')).getValue();

      const categoryDTO1: IComplementaryTaskCategoryDTO = {
        identifier: 'cat-1',
        name: 'Category 1',
        description: 'Description 1',
        duration: 30
      };

      const categoryDTO2: IComplementaryTaskCategoryDTO = {
        identifier: 'cat-2',
        name: 'Category 2',
        description: 'Description 2',
        duration: 60
      };

      repoStub.getAll.resolves([category1, category2]);
      const toDTOStub = sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO');
      toDTOStub.onFirstCall().returns(categoryDTO1);
      toDTOStub.onSecondCall().returns(categoryDTO2);

      // Act
      const result = await service.getComplementaryTaskCategories();

      // Assert
      expect(result.isSuccess).to.be.true;
      const categories = result.getValue();
      expect(categories).to.have.lengthOf(2);
      expect(categories[0]).to.deep.equal(categoryDTO1);
      expect(categories[1]).to.deep.equal(categoryDTO2);
      expect(repoStub.getAll.calledOnce).to.be.true;
    });

    it('should return empty array when no categories exist', async () => {
      // Arrange
      repoStub.getAll.resolves([]);

      // Act
      const result = await service.getComplementaryTaskCategories();

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.be.an('array').that.is.empty;
      expect(repoStub.getAll.calledOnce).to.be.true;
    });

    it('should return multiple categories with different durations', async () => {
      // Arrange
      const category1 = ComplementaryTaskCategory.create({
        identifier: 'cat-1',
        name: 'Quick Task',
        description: 'Short duration',
        duration: 5
      }, new UniqueEntityID('cat-1')).getValue();

      const category2 = ComplementaryTaskCategory.create({
        identifier: 'cat-2',
        name: 'Medium Task',
        description: 'Medium duration',
        duration: 30
      }, new UniqueEntityID('cat-2')).getValue();

      const category3 = ComplementaryTaskCategory.create({
        identifier: 'cat-3',
        name: 'Long Task',
        description: 'Long duration',
        duration: 120
      }, new UniqueEntityID('cat-3')).getValue();

      repoStub.getAll.resolves([category1, category2, category3]);
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').callsFake((cat) => ({
        id: cat.id.toString(),
        name: cat.name.value,
        description: cat.description.description,
        duration: cat.duration.duration
      }));

      // Act
      const result = await service.getComplementaryTaskCategories();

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
        await service.getComplementaryTaskCategories();
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('deleteComplementaryTaskCategory', () => {

    it('should delete an existing complementary task category successfully', async () => {
      // Arrange
      const categoryId = 'cat-to-delete';
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Category to Delete',
        description: 'Will be deleted',
        duration: 45
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Category to Delete',
        description: 'Will be deleted',
        duration: 45
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.delete.resolves();
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(categoryDTO);

      // Act
      const result = await service.deleteComplementaryTaskCategory(categoryId);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue()).to.deep.equal(categoryDTO);
      expect(repoStub.findByIdentifier.calledOnceWith(categoryId)).to.be.true;
      expect(repoStub.delete.calledOnceWith(category)).to.be.true;
    });

    it('should return failure when category to delete is not found', async () => {
      // Arrange
      const categoryId = 'non-existent-cat';
      repoStub.findByIdentifier.resolves(null);

      // Act
      const result = await service.deleteComplementaryTaskCategory(categoryId);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Complementary task category not found');
      expect(repoStub.delete.called).to.be.false;
    });

    it('should delete category with short duration', async () => {
      // Arrange
      const categoryId = 'cat-short';
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Quick Category',
        description: 'Short task',
        duration: 5
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Quick Category',
        description: 'Short task',
        duration: 5
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.delete.resolves();
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(categoryDTO);

      // Act
      const result = await service.deleteComplementaryTaskCategory(categoryId);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(5);
    });

    it('should delete category with long duration', async () => {
      // Arrange
      const categoryId = 'cat-long';
      const categoryDTO: IComplementaryTaskCategoryDTO = {
        identifier: categoryId,
        name: 'Extended Category',
        description: 'Long task',
        duration: 240
      };

      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Extended Category',
        description: 'Long task',
        duration: 240
      }, new UniqueEntityID(categoryId)).getValue();

      repoStub.findByIdentifier.resolves(category);
      repoStub.delete.resolves();
      sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO').returns(categoryDTO);

      // Act
      const result = await service.deleteComplementaryTaskCategory(categoryId);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration).to.equal(240);
    });

    it('should throw error when repository throws during findByIdentifier', async () => {
      // Arrange
      const categoryId = 'cat-123';
      const error = new Error('Database error');
      repoStub.findByIdentifier.rejects(error);

      // Act & Assert
      try {
        await service.deleteComplementaryTaskCategory(categoryId);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

    it('should throw error when repository throws during delete', async () => {
      // Arrange
      const categoryId = 'cat-456';
      const category = ComplementaryTaskCategory.create({
        identifier: categoryId,
        name: 'Test Category',
        description: 'Test Description',
        duration: 30
      }, new UniqueEntityID(categoryId)).getValue();

      const error = new Error('Delete operation failed');
      repoStub.findByIdentifier.resolves(category);
      repoStub.delete.rejects(error);

      // Act & Assert
      try {
        await service.deleteComplementaryTaskCategory(categoryId);
        expect.fail('Should have thrown an error');
      } catch (e) {
        expect(e).to.equal(error);
      }
    });

  });

  describe('integration scenarios', () => {

    it('should create, retrieve, update, and delete a category in sequence', async () => {
      // Arrange - Create
      const createDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-INT-001',
        name: 'Integration Test Category',
        description: 'Integration test description',
        duration: 45
      };

      const category = ComplementaryTaskCategory.create(createDTO, new UniqueEntityID('cat-int')).getValue();

      const createdDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-INT-001',
        name: 'Integration Test Category',
        description: 'Integration test description',
        duration: 45
      };

      repoStub.save.resolves(category);
      repoStub.findByIdentifier.resolves(category);
      repoStub.delete.resolves();

      const toDTOStub = sandbox.stub(ComplementaryTaskCategoryMap, 'toDTO');
      toDTOStub.onFirstCall().returns(createdDTO);

      // Act - Create
      const createResult = await service.createComplementaryTaskCategory(createDTO);

      // Assert - Create
      expect(createResult.isSuccess).to.be.true;

      // Act - Retrieve
      const getResult = await service.getComplementaryTaskCategory('CAT-INT-001');

      // Assert - Retrieve
      expect(getResult.isSuccess).to.be.true;

      // Arrange - Update
      const updateDTO: IComplementaryTaskCategoryDTO = {
        identifier: 'CAT-INT-001',
        name: 'Updated Category',
        description: 'Updated description',
        duration: 60
      };

      toDTOStub.onSecondCall().returns(updateDTO);

      // Act - Update
      const updateResult = await service.updateComplementaryTaskCategory(updateDTO);

      // Assert - Update
      expect(updateResult.isSuccess).to.be.true;

      // Act - Delete
      toDTOStub.onThirdCall().returns(updateDTO);
      const deleteResult = await service.deleteComplementaryTaskCategory('CAT-INT-001');

      // Assert - Delete
      expect(deleteResult.isSuccess).to.be.true;
    });

  });

});
