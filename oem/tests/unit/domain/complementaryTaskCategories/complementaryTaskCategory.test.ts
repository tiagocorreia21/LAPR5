import 'reflect-metadata';
import { expect } from 'chai';
import { ComplementaryTaskCategory } from '../../../../src/domain/complementaryTaskCategories/complementaryTaskCategory';
import IComplementaryTaskCategoryDTO from '../../../../src/dto/IComplementaryTaskCategoryDTO';
import { UniqueEntityID } from '../../../../src/core/domain/UniqueEntityID';

describe('ComplementaryTaskCategory Aggregate Root', () => {

  describe('create', () => {

    describe('successful creation', () => {

      it('should create a valid ComplementaryTaskCategory with all required fields', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Cleaning',
          description: 'General cleaning tasks',
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().name.value).to.equal('Cleaning');
        expect(result.getValue().description.description).to.equal('General cleaning tasks');
        expect(result.getValue().duration.duration).to.equal(30);
      });

      it('should create a valid ComplementaryTaskCategory with custom UniqueEntityID', () => {
        // Arrange
        const customId = new UniqueEntityID('custom-id-123');
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: 'custom-id-123',
          name: 'Maintenance',
          description: 'Equipment maintenance tasks',
          duration: 60
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto, customId);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().id.toValue()).to.equal('custom-id-123');
      });

      it('should fail to create a ComplementaryTaskCategory with empty identifier', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '',
          name: 'Security',
          description: 'Security-related tasks',
          duration: 15
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isSuccess).to.be.false;
        expect(result.isFailure).to.be.true;
      });

      it('should create a ComplementaryTaskCategory with decimal duration', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '456',
          name: 'Quick Check',
          description: 'Quick inspection',
          duration: 5.5
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().duration.duration).to.equal(5.5);
      });

      it('should create a ComplementaryTaskCategory with long description', () => {
        // Arrange
        const longDescription = 'This is a very long description that contains a lot of details about the complementary task category. '.repeat(10);
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: 'DET-789',
          name: 'Detailed Task',
          description: longDescription,
          duration: 120
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().description.description).to.equal(longDescription);
      });

      it('should create a ComplementaryTaskCategory with special characters in name', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '999',
          name: 'Task-Type #1 (Priority)',
          description: 'Special task type',
          duration: 45
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().name.value).to.equal('Task-Type #1 (Priority)');
      });

    });

    describe('name validation failures', () => {

      it('should fail when name is empty string', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: '',
          description: 'Some description',
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Name cannot be empty.');
      });

      it('should fail when name is null', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: null as any,
          description: 'Some description',
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('name');
      });

      it('should fail when name is undefined', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: undefined as any,
          description: 'Some description',
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('name');
      });

    });

    describe('description validation failures', () => {

      it('should fail when description is empty string', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: '',
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Description cannot be empty.');
      });

      it('should fail when description is null', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: null as any,
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('description');
      });

      it('should fail when description is undefined', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: undefined as any,
          duration: 30
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('description');
      });

    });

    describe('duration validation failures', () => {

      it('should fail when duration is zero', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: 'Valid Description',
          duration: 0
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be greater than zero.');
      });

      it('should fail when duration is negative', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: 'Valid Description',
          duration: -10
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a non-negative number.');
      });

      it('should fail when duration is null', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: 'Valid Description',
          duration: null as any
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('duration');
      });

      it('should fail when duration is undefined', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: 'Valid Description',
          duration: undefined as any
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.include('duration');
      });

      it('should fail when duration is NaN', () => {
        // Arrange
        const dto: IComplementaryTaskCategoryDTO = {
          identifier: '123',
          name: 'Valid Name',
          description: 'Valid Description',
          duration: NaN
        };

        // Act
        const result = ComplementaryTaskCategory.create(dto);

        // Assert
        expect(result.isFailure).to.be.true;
        expect(result.error).to.equal('Duration must be a valid number.');
      });

    });

  });

  describe('getters', () => {

    let category: ComplementaryTaskCategory;

    beforeEach(() => {
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Test Category',
        description: 'Test Description',
        duration: 45
      };
      category = ComplementaryTaskCategory.create(dto).getValue();
    });

    it('should return correct id', () => {
      // Act
      const id = category.id;

      // Assert
      expect(id).to.exist;
      expect(id.toValue()).to.be.a('string');
    });

    it('should return correct complementaryTaskId', () => {
      // Act
      const taskId = category.complementaryTaskId;

      // Assert
      expect(taskId).to.exist;
      expect(taskId.toValue()).to.equal(category.id.toValue());
    });

    it('should return correct name', () => {
      // Act
      const name = category.name;

      // Assert
      expect(name.value).to.equal('Test Category');
    });

    it('should return correct description', () => {
      // Act
      const description = category.description;

      // Assert
      expect(description.description).to.equal('Test Description');
    });

    it('should return correct duration', () => {
      // Act
      const duration = category.duration;

      // Assert
      expect(duration.duration).to.equal(45);
    });

  });

  describe('updateName', () => {

    let category: ComplementaryTaskCategory;

    beforeEach(() => {
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Original Name',
        description: 'Test Description',
        duration: 45
      };
      category = ComplementaryTaskCategory.create(dto).getValue();
    });

    it('should successfully update name with valid value', () => {
      // Arrange
      const newName = 'Updated Name';

      // Act
      const result = category.updateName(newName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.name.value).to.equal(newName);
    });

    it('should update name with special characters', () => {
      // Arrange
      const newName = 'Updated Name - Type #2 (High Priority)';

      // Act
      const result = category.updateName(newName);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.name.value).to.equal(newName);
    });

    it('should fail to update name with empty string', () => {
      // Arrange
      const originalName = category.name.value;

      // Act
      const result = category.updateName('');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Name cannot be empty.');
      expect(category.name.value).to.equal(originalName);
    });

    it('should fail to update name with null', () => {
      // Arrange
      const originalName = category.name.value;

      // Act
      const result = category.updateName(null as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('name');
      expect(category.name.value).to.equal(originalName);
    });

    it('should fail to update name with undefined', () => {
      // Arrange
      const originalName = category.name.value;

      // Act
      const result = category.updateName(undefined as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('name');
      expect(category.name.value).to.equal(originalName);
    });

  });

  describe('updateDescription', () => {

    let category: ComplementaryTaskCategory;

    beforeEach(() => {
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Test Category',
        description: 'Original Description',
        duration: 45
      };
      category = ComplementaryTaskCategory.create(dto).getValue();
    });

    it('should successfully update description with valid value', () => {
      // Arrange
      const newDescription = 'Updated Description';

      // Act
      const result = category.updateDescription(newDescription);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.description.description).to.equal(newDescription);
    });

    it('should update description with long text', () => {
      // Arrange
      const newDescription = 'This is a very long updated description. '.repeat(20);

      // Act
      const result = category.updateDescription(newDescription);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.description.description).to.equal(newDescription);
    });

    it('should update description with special characters', () => {
      // Arrange
      const newDescription = 'Updated description with special chars: @#$%^&*()';

      // Act
      const result = category.updateDescription(newDescription);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.description.description).to.equal(newDescription);
    });

    it('should fail to update description with empty string', () => {
      // Arrange
      const originalDescription = category.description.description;

      // Act
      const result = category.updateDescription('');

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Description cannot be empty.');
      expect(category.description.description).to.equal(originalDescription);
    });

    it('should fail to update description with null', () => {
      // Arrange
      const originalDescription = category.description.description;

      // Act
      const result = category.updateDescription(null as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('description');
      expect(category.description.description).to.equal(originalDescription);
    });

    it('should fail to update description with undefined', () => {
      // Arrange
      const originalDescription = category.description.description;

      // Act
      const result = category.updateDescription(undefined as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('description');
      expect(category.description.description).to.equal(originalDescription);
    });

  });

  describe('updateDuration', () => {

    let category: ComplementaryTaskCategory;

    beforeEach(() => {
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Test Category',
        description: 'Test Description',
        duration: 45
      };
      category = ComplementaryTaskCategory.create(dto).getValue();
    });

    it('should successfully update duration with valid value', () => {
      // Arrange
      const newDuration = 90;

      // Act
      const result = category.updateDuration(newDuration);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.duration.duration).to.equal(newDuration);
    });

    it('should update duration with decimal value', () => {
      // Arrange
      const newDuration = 67.5;

      // Act
      const result = category.updateDuration(newDuration);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.duration.duration).to.equal(newDuration);
    });

    it('should update duration with value 1', () => {
      // Arrange
      const newDuration = 1;

      // Act
      const result = category.updateDuration(newDuration);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.duration.duration).to.equal(newDuration);
    });

    it('should update duration with very large value', () => {
      // Arrange
      const newDuration = 999999;

      // Act
      const result = category.updateDuration(newDuration);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(category.duration.duration).to.equal(newDuration);
    });

    it('should fail to update duration with zero', () => {
      // Arrange
      const originalDuration = category.duration.duration;

      // Act
      const result = category.updateDuration(0);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be greater than zero.');
      expect(category.duration.duration).to.equal(originalDuration);
    });

    it('should fail to update duration with negative value', () => {
      // Arrange
      const originalDuration = category.duration.duration;

      // Act
      const result = category.updateDuration(-10);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be a non-negative number.');
      expect(category.duration.duration).to.equal(originalDuration);
    });

    it('should fail to update duration with null', () => {
      // Arrange
      const originalDuration = category.duration.duration;

      // Act
      const result = category.updateDuration(null as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('duration');
      expect(category.duration.duration).to.equal(originalDuration);
    });

    it('should fail to update duration with undefined', () => {
      // Arrange
      const originalDuration = category.duration.duration;

      // Act
      const result = category.updateDuration(undefined as any);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('duration');
      expect(category.duration.duration).to.equal(originalDuration);
    });

    it('should fail to update duration with NaN', () => {
      // Arrange
      const originalDuration = category.duration.duration;

      // Act
      const result = category.updateDuration(NaN);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Duration must be a valid number.');
      expect(category.duration.duration).to.equal(originalDuration);
    });

  });

  describe('immutability and consistency', () => {

    it('should maintain independent instances after creation', () => {
      // Arrange
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Category 1',
        description: 'Description 1',
        duration: 30
      };

      // Act
      const category1 = ComplementaryTaskCategory.create(dto).getValue();
      const category2 = ComplementaryTaskCategory.create(dto).getValue();

      // Assert
      expect(category1).to.not.equal(category2);
      expect(category1.name.value).to.equal(category2.name.value);
    });

    it('should not affect other instances when updating one', () => {
      // Arrange
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Original',
        description: 'Description',
        duration: 30
      };
      const category1 = ComplementaryTaskCategory.create(dto).getValue();
      const category2 = ComplementaryTaskCategory.create(dto).getValue();

      // Act
      category1.updateName('Updated Name');

      // Assert
      expect(category1.name.value).to.equal('Updated Name');
      expect(category2.name.value).to.equal('Original');
    });

    it('should maintain consistency after multiple updates', () => {
      // Arrange
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Original',
        description: 'Original Description',
        duration: 30
      };
      const category = ComplementaryTaskCategory.create(dto).getValue();

      // Act
      category.updateName('New Name');
      category.updateDescription('New Description');
      category.updateDuration(60);

      // Assert
      expect(category.name.value).to.equal('New Name');
      expect(category.description.description).to.equal('New Description');
      expect(category.duration.duration).to.equal(60);
    });

  });

  describe('edge cases', () => {

    it('should handle maximum length names (255 characters)', () => {
      // Arrange
      const longName = 'A'.repeat(255);
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: longName,
        description: 'Test Description',
        duration: 30
      };

      // Act
      const result = ComplementaryTaskCategory.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().name.value).to.equal(longName);
    });

    it('should handle Unicode characters in all text fields', () => {
      // Arrange
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Tarea de limpieza 清洁任务 掃除タスク',
        description: 'Descripción detallada 详细描述 詳細な説明',
        duration: 30
      };

      // Act
      const result = ComplementaryTaskCategory.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().name.value).to.include('清洁任务');
      expect(result.getValue().description.description).to.include('详细描述');
    });

    it('should handle very small decimal durations', () => {
      // Arrange
      const dto: IComplementaryTaskCategoryDTO = {
        identifier: 'test-id',
        name: 'Quick Task',
        description: 'Very short task',
        duration: 0.001
      };

      // Act
      const result = ComplementaryTaskCategory.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().duration.duration).to.equal(0.001);
    });

  });

});
