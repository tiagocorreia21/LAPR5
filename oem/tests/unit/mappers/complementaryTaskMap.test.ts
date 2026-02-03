import 'reflect-metadata';
import { expect } from 'chai';
import { ComplementaryTaskMap } from '../../../src/mappers/ComplementaryTaskMap';
import { ComplementaryTask } from '../../../src/domain/complementary_tasks/complementaryTask';
import { IComplementaryTaskDTO } from '../../../src/dto/IComplementaryTaskDTO';
import { ComplementaryTaskMode } from '../../../src/domain/complementary_tasks/complementaryTaskMode';
import { ComplementaryTaskStatus } from '../../../src/domain/complementary_tasks/complementaryTaskStatus';
import { ResponsibleTeam } from '../../../src/domain/complementary_tasks/reponsibleTeam';
import { ComplementaryTaskCategoryId } from '../../../src/domain/complementaryTaskCategories/complementaryTaskCategoryId';
import { UniqueEntityID } from '../../../src/core/domain/UniqueEntityID';
import { Identifier } from '../../../src/domain/shared/identifier';

describe('ComplementaryTaskMap', () => {
  describe('toDTO', () => {
    it('should map a ComplementaryTask to DTO with PARALLEL mode and ONGOING status', () => {

      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Maintenance Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-123');
      const taskId = new UniqueEntityID('task-456');

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.Ongoing,
          categoryId,
        },
        taskId,
      ).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto).to.exist;
      expect(dto.identifier).to.equal('TASK-001');
      expect(dto.responsibleTeam).to.equal('Maintenance Team');
      expect(dto.categoryId).to.equal('cat-123');
      expect(dto.mode).to.equal('PARALLEL');
      expect(dto.status).to.equal('ONGOING');
    });

    it('should map a ComplementaryTask to DTO with BLOCKING mode', () => {
      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Security Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-789');
      const taskId = new UniqueEntityID('task-abc');

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: ComplementaryTaskMode.BLOCKING,
          status: ComplementaryTaskStatus.Ongoing,
          categoryId,
        },
        taskId,
      ).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto.mode).to.equal('BLOCKING');
    });

    it('should map a ComplementaryTask to DTO with COMPLETED status', () => {
      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Cleaning Team').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-999');
      const taskId = new UniqueEntityID('task-xyz');

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.Completed,
          categoryId,
        },
        taskId,
      ).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto.status).to.equal('COMPLETED');
    });

    it('should map task with special characters in team name', () => {
      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('Team-Alpha #1 (Priority)').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-special');
      const taskId = new UniqueEntityID('task-special');

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.Ongoing,
          categoryId,
        },
        taskId,
      ).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto.responsibleTeam).to.equal('Team-Alpha #1 (Priority)');
    });

    it('should map task with long team name', () => {
      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const longTeamName = 'International Cross-Functional Multidisciplinary Engineering Team';
      const team = ResponsibleTeam.create(longTeamName).getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-long');
      const taskId = new UniqueEntityID('task-long');

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: ComplementaryTaskMode.BLOCKING,
          status: ComplementaryTaskStatus.Completed,
          categoryId,
        },
        taskId,
      ).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto.responsibleTeam).to.equal(longTeamName);
    });

    it('should map task with auto-generated ID', () => {
      // Arrange
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create('IT Support').getValue();
      const categoryId = new ComplementaryTaskCategoryId('cat-auto');

      const task = ComplementaryTask.create({
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      }).getValue();

      // Act
      const dto = ComplementaryTaskMap.toDTO(task);

      // Assert
      expect(dto.identifier).to.exist;
      expect(dto.identifier).to.be.a('string');
      expect(dto.identifier.length).to.be.greaterThan(0);
    });

    it('should map all combinations of mode and status', () => {
      // Arrange & Act & Assert
      const combinations = [
        {
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.Ongoing,
          expectedMode: 'PARALLEL',
          expectedStatus: 'ONGOING',
        },
        {
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.Completed,
          expectedMode: 'PARALLEL',
          expectedStatus: 'COMPLETED',
        },
        {
          mode: ComplementaryTaskMode.BLOCKING,
          status: ComplementaryTaskStatus.Ongoing,
          expectedMode: 'BLOCKING',
          expectedStatus: 'ONGOING',
        },
        {
          mode: ComplementaryTaskMode.BLOCKING,
          status: ComplementaryTaskStatus.Completed,
          expectedMode: 'BLOCKING',
          expectedStatus: 'COMPLETED',
        },
      ];

      combinations.forEach((combo, index) => {
        const identifier = Identifier.create(`TASK-COMBO-${index}`).getValue();
        const team = ResponsibleTeam.create(`Team ${index}`).getValue();
        const categoryId = new ComplementaryTaskCategoryId(`cat-${index}`);
        const taskId = new UniqueEntityID(`task-${index}`);

        const task = ComplementaryTask.create(
          {
            identifier,
            team,
            mode: combo.mode,
            status: combo.status,
            categoryId,
          },
          taskId,
        ).getValue();

        const dto = ComplementaryTaskMap.toDTO(task);

        expect(dto.mode).to.equal(combo.expectedMode);
        expect(dto.status).to.equal(combo.expectedStatus);
      });
    });
  });

  describe('toDomain', () => {
    it('should map a DTO to ComplementaryTask domain object', () => {
      // Arrange
      const rawData = {
        domainId: 'task-123',
        identifier: 'TASK-DOM-001',
        responsibleTeam: 'Engineering Team',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const task = ComplementaryTaskMap.toDomain(rawData);

      // Assert
      expect(task).to.exist;
      expect(task.id.toString()).to.equal('task-123');
      expect(task.identifier.value).to.equal('TASK-DOM-001');
      expect(task.responsibleTeam.value).to.equal('Engineering Team');
      expect(task.categoryId.toValue()).to.equal('cat-456');
      expect(task.mode).to.equal(ComplementaryTaskMode.PARALLEL);
      expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
    });

    it('should map persistence object to domain with BLOCKING mode', () => {
      // Arrange
      const persistenceData = {
        domainId: 'task-789',
        identifier: 'TASK-DOM-002',
        responsibleTeam: 'Security Operations',
        categoryId: 'cat-security',
        mode: 'BLOCKING',
        status: 'ONGOING',
      };

      // Act
      const task = ComplementaryTaskMap.toDomain(persistenceData);

      // Assert
      expect(task).to.exist;
      expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);
    });

    it('should map persistence object to domain with COMPLETED status', () => {
      // Arrange
      const persistenceData = {
        domainId: 'task-completed',
        identifier: 'TASK-DOM-003',
        responsibleTeam: 'Maintenance Team',
        categoryId: 'cat-maint',
        mode: 'PARALLEL',
        status: 'COMPLETED',
      };

      // Act
      const task = ComplementaryTaskMap.toDomain(persistenceData);

      // Assert
      expect(task).to.exist;
      expect(task.status).to.equal(ComplementaryTaskStatus.Completed);
    });

    it('should handle special characters in team name from persistence', () => {
      // Arrange
      const persistenceData = {
        domainId: 'task-special-chars',
        identifier: 'TASK-DOM-004',
        responsibleTeam: 'Team-Beta #2 (High Priority)',
        categoryId: 'cat-special',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const task = ComplementaryTaskMap.toDomain(persistenceData);

      // Assert
      expect(task).to.exist;
      expect(task.responsibleTeam.value).to.equal('Team-Beta #2 (High Priority)');
    });
  });

  it('should return null when domain creation fails with invalid data', () => {
    // Arrange
    const invalidData = {
      domainId: 'task-invalid',
      identifier: 'TASK-INVALID',
      responsibleTeam: '', // Empty team name should fail validation
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const task = ComplementaryTaskMap.toDomain(invalidData);

    // Assert
    expect(task).to.be.null;
  });

  it('should return null when domain creation fails with null team', () => {
    // Arrange
    const invalidData = {
      domainId: 'task-null-team',
      responsibleTeam: null,
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const task = ComplementaryTaskMap.toDomain(invalidData);

    // Assert
    expect(task).to.be.null;
  });

  it('should handle invalid mode by defaulting to BLOCKING', () => {
    // Arrange
    const persistenceData = {
      domainId: 'task-default-mode',
      identifier: 'TASK-INVALID-MODE',
      responsibleTeam: 'Test Team',
      categoryId: 'cat-test',
      mode: 'INVALID_MODE',
      status: 'ONGOING',
    };

    // Act
    const task = ComplementaryTaskMap.toDomain(persistenceData);

    // Assert
    expect(task).to.exist;
    expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);
  });

  it('should handle invalid status by defaulting to ONGOING', () => {
    // Arrange
    const persistenceData = {
      domainId: 'task-default-status',
      identifier: 'TASK-INVALID-STATUS',
      responsibleTeam: 'Test Team',
      categoryId: 'cat-test',
      mode: 'PARALLEL',
      status: 'INVALID_STATUS',
    };

    // Act
    const task = ComplementaryTaskMap.toDomain(persistenceData);

    // Assert
    expect(task).to.exist;
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
  });
});

describe('toPersistence', () => {
  it('should map ComplementaryTask to persistence object with PARALLEL mode and ONGOING status', () => {
    // Arrange
    const identifier = Identifier.create('TASK-PERSIST-001').getValue();
    const team = ResponsibleTeam.create('Facilities Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-facilities');
    const taskId = new UniqueEntityID('task-persist-1');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(persistence).to.exist;
    expect(persistence.domainId).to.equal('task-persist-1');
    expect(persistence.responsibleTeam).to.equal('Facilities Team');
    expect(persistence.categoryId).to.equal('cat-facilities');
    expect(persistence.mode).to.equal('PARALLEL');
    expect(persistence.status).to.equal('ONGOING');
  });

  it('should map task to persistence with BLOCKING mode', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const team = ResponsibleTeam.create('IT Support').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-it');
    const taskId = new UniqueEntityID('task-blocking');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(persistence.mode).to.equal('BLOCKING');
  });

  it('should map task to persistence with COMPLETED status', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const team = ResponsibleTeam.create('Cleaning Services').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-cleaning');
    const taskId = new UniqueEntityID('task-completed');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Completed,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(persistence.status).to.equal('COMPLETED');
  });

  it('should preserve special characters in team name', () => {
    // Arrange
    const identifier = Identifier.create('TASK-PERSIST-004').getValue();
    const team = ResponsibleTeam.create('Team-Gamma #3 (Critical)').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-gamma');
    const taskId = new UniqueEntityID('task-special');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(persistence.responsibleTeam).to.equal('Team-Gamma #3 (Critical)');
  });

  it('should map all combinations of mode and status to persistence', () => {
    // Arrange & Act & Assert
    const combinations = [
      {
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        expectedMode: 'PARALLEL',
        expectedStatus: 'ONGOING',
      },
      {
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Completed,
        expectedMode: 'PARALLEL',
        expectedStatus: 'COMPLETED',
      },
      {
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Ongoing,
        expectedMode: 'BLOCKING',
        expectedStatus: 'ONGOING',
      },
      {
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Completed,
        expectedMode: 'BLOCKING',
        expectedStatus: 'COMPLETED',
      },
    ];

    combinations.forEach((combo, index) => {
      const identifier = Identifier.create('TASK-001').getValue();
      const team = ResponsibleTeam.create(`Persistence Team ${index}`).getValue();
      const categoryId = new ComplementaryTaskCategoryId(`cat-persist-${index}`);
      const taskId = new UniqueEntityID(`task-persist-${index}`);

      const task = ComplementaryTask.create(
        {
          identifier,
          team,
          mode: combo.mode,
          status: combo.status,
          categoryId,
        },
        taskId,
      ).getValue();

      const persistence = ComplementaryTaskMap.toPersistence(task);

      expect(persistence.mode).to.equal(combo.expectedMode);
      expect(persistence.status).to.equal(combo.expectedStatus);
    });
  });

  it('should correctly map domainId to persistence', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const team = ResponsibleTeam.create('Domain ID Test Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-domain-id');
    const customId = new UniqueEntityID('custom-domain-id-123');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      customId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(persistence.domainId).to.equal('custom-domain-id-123');
  });
});

describe('round-trip conversions', () => {
  it('should maintain data integrity through DTO -> Domain -> DTO conversion', () => {
    // Arrange
    const originalDTO: IComplementaryTaskDTO = {
      identifier: 'TASK-ROUNDTRIP-001',
      responsibleTeam: 'Round Trip Team',
      categoryId: 'cat-roundtrip',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const rawData = {
      identifier: originalDTO.identifier,
      responsibleTeam: originalDTO.responsibleTeam,
      categoryId: originalDTO.categoryId,
      mode: originalDTO.mode,
      status: originalDTO.status,
    };
    const domain = ComplementaryTaskMap.toDomain(rawData);
    const resultDTO = ComplementaryTaskMap.toDTO(domain);

    // Assert
    expect(resultDTO.identifier).to.equal(originalDTO.identifier);
    expect(resultDTO.responsibleTeam).to.equal(originalDTO.responsibleTeam);
    expect(resultDTO.categoryId).to.equal(originalDTO.categoryId);
    expect(resultDTO.mode).to.equal(originalDTO.mode);
    expect(resultDTO.status).to.equal(originalDTO.status);
  });

  it('should maintain data integrity through Domain -> Persistence -> Domain conversion', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const team = ResponsibleTeam.create('Persistence Round Trip Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-persist-roundtrip');
    const taskId = new UniqueEntityID('task-persist-roundtrip');

    const originalTask = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.Completed,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const persistence = ComplementaryTaskMap.toPersistence(originalTask);
    const reconstructedTask = ComplementaryTaskMap.toDomain(persistence);

    // Assert
    expect(reconstructedTask).to.exist;
    expect(reconstructedTask.id.toString()).to.equal(originalTask.id.toString());
    expect(reconstructedTask.responsibleTeam.value).to.equal(originalTask.responsibleTeam.value);
    expect(reconstructedTask.categoryId.toValue()).to.equal(originalTask.categoryId.toValue());
    expect(reconstructedTask.mode).to.equal(originalTask.mode);
    expect(reconstructedTask.status).to.equal(originalTask.status);
  });

  it('should handle complete round-trip with all mappers', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const team = ResponsibleTeam.create('Full Round Trip Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-full-roundtrip');
    const taskId = new UniqueEntityID('task-full-roundtrip');

    const originalTask = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act - Domain -> DTO -> Persistence-like -> Domain -> DTO
    const dto1 = ComplementaryTaskMap.toDTO(originalTask);
    const persistence = ComplementaryTaskMap.toPersistence(originalTask);
    const reconstructedTask = ComplementaryTaskMap.toDomain(persistence);
    const dto2 = ComplementaryTaskMap.toDTO(reconstructedTask);

    // Assert
    expect(dto2.responsibleTeam).to.equal(dto1.responsibleTeam);
    expect(dto2.categoryId).to.equal(dto1.categoryId);
    expect(dto2.mode).to.equal(dto1.mode);
    expect(dto2.status).to.equal(dto1.status);
  });
});

describe('edge cases', () => {
  it('should handle very long team names in all mappings', () => {
    // Arrange
    const identifier = Identifier.create('TASK-001').getValue();
    const longTeamName = 'A'.repeat(500);
    const team = ResponsibleTeam.create(longTeamName).getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-long');
    const taskId = new UniqueEntityID('task-long');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const dto = ComplementaryTaskMap.toDTO(task);
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    expect(dto.responsibleTeam).to.equal(longTeamName);
    expect(persistence.responsibleTeam).to.equal(longTeamName);
  });

  it('should handle empty string categoryId', () => {
    // Arrange
    const identifier = Identifier.create('TASK-EMPTY-CAT').getValue();
    const team = ResponsibleTeam.create('Test Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('');
    const taskId = new UniqueEntityID('task-empty-cat');

    const task = ComplementaryTask.create(
      {
        identifier,
        team,
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.Ongoing,
        categoryId,
      },
      taskId,
    ).getValue();

    // Act
    const dto = ComplementaryTaskMap.toDTO(task);
    const persistence = ComplementaryTaskMap.toPersistence(task);

    // Assert
    // When empty string is passed to ComplementaryTaskCategoryId, UniqueEntityID generates a new UUID
    expect(dto.categoryId).to.be.a('string');
    expect(dto.categoryId.length).to.be.greaterThan(0);
    expect(persistence.categoryId).to.be.a('string');
    expect(persistence.categoryId.length).to.be.greaterThan(0);
    expect(dto.categoryId).to.equal(persistence.categoryId);
  });
});
