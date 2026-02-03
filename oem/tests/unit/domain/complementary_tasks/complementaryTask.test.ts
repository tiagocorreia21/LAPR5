import 'reflect-metadata';
import { expect } from 'chai';
import { ComplementaryTask } from '../../../../src/domain/complementary_tasks/complementaryTask';
import { IComplementaryTaskDTO } from '../../../../src/dto/IComplementaryTaskDTO';
import { ComplementaryTaskMode } from '../../../../src/domain/complementary_tasks/complementaryTaskMode';
import { ComplementaryTaskStatus } from '../../../../src/domain/complementary_tasks/complementaryTaskStatus';
import { ComplementaryTaskCategoryId } from '../../../../src/domain/complementaryTaskCategories/complementaryTaskCategoryId';
import { ResponsibleTeam } from '../../../../src/domain/complementary_tasks/reponsibleTeam';
import { UniqueEntityID } from '../../../../src/core/domain/UniqueEntityID';
import { Identifier } from '../../../../src/domain/shared/identifier';

describe('ComplementaryTask Aggregate Root', () => {
  describe('create from DTO', () => {
    describe('successful creation', () => {
      it('should create a valid ComplementaryTask with PARALLEL mode and ONGOING status', () => {
        // Arrange
        const dto: IComplementaryTaskDTO = {
          identifier: 'task-123',
          responsibleTeam: 'Maintenance Team',
          categoryId: 'cat-456',
          mode: 'PARALLEL',
          status: 'ONGOING',
        };

        // Act
        const result = ComplementaryTask.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        const task = result.getValue();
        expect(task.responsibleTeam.value).to.equal('Maintenance Team');
        expect(task.mode).to.equal(ComplementaryTaskMode.PARALLEL);
        expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
        expect(task.categoryId.toValue()).to.equal('cat-456');
      });

      it('should create a valid ComplementaryTask with BLOCKING mode', () => {
        // Arrange
        const dto: IComplementaryTaskDTO = {
          identifier: 'task-123',
          responsibleTeam: 'Security Team',
          categoryId: 'cat-456',
          mode: 'BLOCKING',
          status: 'ONGOING',
        };

        // Act
        const result = ComplementaryTask.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().mode).to.equal(ComplementaryTaskMode.BLOCKING);
      });

      it('should create a valid ComplementaryTask with COMPLETED status', () => {
        // Arrange
        const dto: IComplementaryTaskDTO = {
          identifier: 'task-123',
          responsibleTeam: 'Cleaning Team',
          categoryId: 'cat-456',
          mode: 'PARALLEL',
          status: 'COMPLETED',
        };

        // Act
        const result = ComplementaryTask.create(dto);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Completed);
      });

      it('should create a valid ComplementaryTask with custom UniqueEntityID', () => {
        // Arrange
        const customId = new UniqueEntityID('custom-task-id');
        const dto: IComplementaryTaskDTO = {
          identifier: 'TASK-CUSTOM',
          responsibleTeam: 'IT Support',
          categoryId: 'cat-789',
          mode: 'PARALLEL',
          status: 'ONGOING',
        };

        // Act
        const result = ComplementaryTask.create(dto, customId);

        // Assert
        expect(result.isSuccess).to.be.true;
        expect(result.getValue().id.toValue()).to.equal('custom-task-id');
      });
    });

    it('should default to BLOCKING mode when mode is not PARALLEL', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: 'Team Alpha',
        categoryId: 'cat-456',
        mode: 'INVALID_MODE',
        status: 'ONGOING',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().mode).to.equal(ComplementaryTaskMode.BLOCKING);
    });

    it('should default to ONGOING status when status is not COMPLETED', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: 'Team Bravo',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'INVALID_STATUS',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Ongoing);
    });

    it('should create a ComplementaryTask with special characters in team name', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: 'Team-Alpha #1 (Priority)',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isSuccess).to.be.true;
      expect(result.getValue().responsibleTeam.value).to.equal('Team-Alpha #1 (Priority)');
    });

    it('should create a ComplementaryTask with all combinations of mode and status', () => {
      // Arrange & Act & Assert
      const combinations = [
        {
          mode: 'PARALLEL',
          status: 'ONGOING',
          expectedMode: ComplementaryTaskMode.PARALLEL,
          expectedStatus: ComplementaryTaskStatus.Ongoing,
        },
        {
          mode: 'PARALLEL',
          status: 'COMPLETED',
          expectedMode: ComplementaryTaskMode.PARALLEL,
          expectedStatus: ComplementaryTaskStatus.Completed,
        },
        {
          mode: 'BLOCKING',
          status: 'ONGOING',
          expectedMode: ComplementaryTaskMode.BLOCKING,
          expectedStatus: ComplementaryTaskStatus.Ongoing,
        },
        {
          mode: 'BLOCKING',
          status: 'COMPLETED',
          expectedMode: ComplementaryTaskMode.BLOCKING,
          expectedStatus: ComplementaryTaskStatus.Completed,
        },
      ];

      combinations.forEach((combo, index) => {
        const dto: IComplementaryTaskDTO = {
          identifier: `task-${index}`,
          responsibleTeam: `Team ${index}`,
          categoryId: `cat-${index}`,
          mode: combo.mode,
          status: combo.status,
        };

        const result = ComplementaryTask.create(dto);

        expect(result.isSuccess).to.be.true;
        expect(result.getValue().mode).to.equal(combo.expectedMode);
        expect(result.getValue().status).to.equal(combo.expectedStatus);
      });
    });
  });

  describe('validation failures', () => {
    it('should fail when responsibleTeam is empty string', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: '',
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.equal('Responsible Team cannot be empty.');
    });

    it('should fail when responsibleTeam is null', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: null as any,
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('responsibleTeam');
    });

    it('should fail when responsibleTeam is undefined', () => {
      // Arrange
      const dto: IComplementaryTaskDTO = {
        identifier: 'task-123',
        responsibleTeam: undefined as any,
        categoryId: 'cat-456',
        mode: 'PARALLEL',
        status: 'ONGOING',
      };

      // Act
      const result = ComplementaryTask.create(dto);

      // Assert
      expect(result.isFailure).to.be.true;
      expect(result.error).to.include('responsibleTeam');
    });
  });
});

describe('create from Props', () => {
  it('should create a valid ComplementaryTask from props', () => {
    // Arrange
    const identifier = Identifier.create('TASK-PROPS-001').getValue();
    const team = ResponsibleTeam.create('Engineering Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-123');
    const props = {
      identifier,
      team,
      mode: ComplementaryTaskMode.PARALLEL,
      status: ComplementaryTaskStatus.Ongoing,
      categoryId,
    };

    // Act
    const result = ComplementaryTask.create(props);

    // Assert
    expect(result.isSuccess).to.be.true;
    const task = result.getValue();
    expect(task.responsibleTeam).to.equal(team);
    expect(task.mode).to.equal(ComplementaryTaskMode.PARALLEL);
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
    expect(task.categoryId).to.equal(categoryId);
  });

  it('should create a valid ComplementaryTask from props with BLOCKING mode', () => {
    // Arrange
    const team = ResponsibleTeam.create('Security Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-456');
    const identifier = Identifier.create('TASK-PROPS-002').getValue();
    const props = {
      identifier,
      team,
      mode: ComplementaryTaskMode.BLOCKING,
      status: ComplementaryTaskStatus.Completed,
      categoryId,
    };

    // Act
    const result = ComplementaryTask.create(props);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().mode).to.equal(ComplementaryTaskMode.BLOCKING);
    expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Completed);
  });

  it('should create a ComplementaryTask from props with custom ID', () => {
    // Arrange
    const customId = new UniqueEntityID('props-task-id');
    const identifier = Identifier.create('TASK-PROPS-003').getValue();
    const team = ResponsibleTeam.create('Maintenance Team').getValue();
    const categoryId = new ComplementaryTaskCategoryId('cat-789');
    const props = {
      identifier,
      team,
      mode: ComplementaryTaskMode.PARALLEL,
      status: ComplementaryTaskStatus.Ongoing,
      categoryId,
    };

    // Act
    const result = ComplementaryTask.create(props, customId);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().id.toValue()).to.equal('props-task-id');
  });
});

describe('getters', () => {
  let task: ComplementaryTask;

  beforeEach(() => {
    const dto: IComplementaryTaskDTO = {
      identifier: 'test-task-id',
      responsibleTeam: 'Test Team',
      categoryId: 'test-cat-id',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    task = ComplementaryTask.create(dto).getValue();
  });

  it('should return correct id', () => {
    // Act
    const id = task.id;

    // Assert
    expect(id).to.exist;
    expect(id.toValue()).to.be.a('string');
  });

  it('should return correct complementaryTaskId', () => {
    // Act
    const taskId = task.complementaryTaskId;

    // Assert
    expect(taskId).to.exist;
    expect(taskId.toValue()).to.equal(task.id.toValue());
  });

  it('should return correct status', () => {
    // Act
    const status = task.status;

    // Assert
    expect(status).to.equal(ComplementaryTaskStatus.Ongoing);
  });

  it('should return correct mode', () => {
    // Act
    const mode = task.mode;

    // Assert
    expect(mode).to.equal(ComplementaryTaskMode.PARALLEL);
  });

  it('should return correct responsibleTeam', () => {
    // Act
    const team = task.responsibleTeam;

    // Assert
    expect(team.value).to.equal('Test Team');
  });

  it('should return correct categoryId', () => {
    // Act
    const catId = task.categoryId;

    // Assert
    expect(catId.toValue()).to.equal('test-cat-id');
  });
});

describe('updateResponsibleTeam', () => {
  let task: ComplementaryTask;

  beforeEach(() => {
    const dto: IComplementaryTaskDTO = {
      identifier: 'TASK-UPD-TEAM',
      responsibleTeam: 'Original Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    task = ComplementaryTask.create(dto).getValue();
  });

  it('should successfully update responsible team with valid value', () => {
    // Arrange
    const newTeamName = 'Updated Team';

    // Act
    const result = task.updateResponsibleTeam(newTeamName);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.responsibleTeam.value).to.equal(newTeamName);
  });

  it('should update team with special characters', () => {
    // Arrange
    const newTeamName = 'Team-Beta #2 (High Priority)';

    // Act
    const result = task.updateResponsibleTeam(newTeamName);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.responsibleTeam.value).to.equal(newTeamName);
  });

  it('should update team with long name', () => {
    // Arrange
    const newTeamName = 'International Cross-Functional Maintenance Team';

    // Act
    const result = task.updateResponsibleTeam(newTeamName);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.responsibleTeam.value).to.equal(newTeamName);
  });

  it('should fail to update team with empty string', () => {
    // Arrange
    const originalTeam = task.responsibleTeam.value;

    // Act
    const result = task.updateResponsibleTeam('');

    // Assert
    expect(result.isFailure).to.be.true;
    expect(result.error).to.equal('Responsible Team cannot be empty.');
    expect(task.responsibleTeam.value).to.equal(originalTeam);
  });

  it('should fail to update team with null', () => {
    // Arrange
    const originalTeam = task.responsibleTeam.value;

    // Act
    const result = task.updateResponsibleTeam(null as any);

    // Assert
    expect(result.isFailure).to.be.true;
    expect(result.error).to.include('responsibleTeam');
    expect(task.responsibleTeam.value).to.equal(originalTeam);
  });

  it('should fail to update team with undefined', () => {
    // Arrange
    const originalTeam = task.responsibleTeam.value;

    // Act
    const result = task.updateResponsibleTeam(undefined as any);

    // Assert
    expect(result.isFailure).to.be.true;
    expect(result.error).to.include('responsibleTeam');
    expect(task.responsibleTeam.value).to.equal(originalTeam);
  });
});

describe('updateMode', () => {
  let task: ComplementaryTask;

  beforeEach(() => {
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Test Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    task = ComplementaryTask.create(dto).getValue();
  });

  it('should successfully update mode from PARALLEL to BLOCKING', () => {
    // Arrange
    expect(task.mode).to.equal(ComplementaryTaskMode.PARALLEL);

    // Act
    const result = task.updateMode(ComplementaryTaskMode.BLOCKING);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);
  });

  it('should successfully update mode from BLOCKING to PARALLEL', () => {
    // Arrange
    task.updateMode(ComplementaryTaskMode.BLOCKING);
    expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);

    // Act
    const result = task.updateMode(ComplementaryTaskMode.PARALLEL);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.mode).to.equal(ComplementaryTaskMode.PARALLEL);
  });

  it('should successfully set mode to the same value', () => {
    // Arrange
    const currentMode = task.mode;

    // Act
    const result = task.updateMode(currentMode);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.mode).to.equal(currentMode);
  });
});

describe('updateStatus', () => {
  let task: ComplementaryTask;

  beforeEach(() => {
    const dto: IComplementaryTaskDTO = {
      identifier: 'TASK-UPD-STATUS',
      responsibleTeam: 'Test Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    task = ComplementaryTask.create(dto).getValue();
  });

  it('should successfully update status from ONGOING to COMPLETED', () => {
    // Arrange
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);

    // Act
    const result = task.updateStatus(ComplementaryTaskStatus.Completed);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.status).to.equal(ComplementaryTaskStatus.Completed);
  });

  it('should successfully update status from COMPLETED to ONGOING', () => {
    // Arrange
    task.updateStatus(ComplementaryTaskStatus.Completed);
    expect(task.status).to.equal(ComplementaryTaskStatus.Completed);

    // Act
    const result = task.updateStatus(ComplementaryTaskStatus.Ongoing);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
  });

  it('should successfully set status to the same value', () => {
    // Arrange
    const currentStatus = task.status;

    // Act
    const result = task.updateStatus(currentStatus);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.status).to.equal(currentStatus);
  });
});

describe('updateCategoryId', () => {
  let task: ComplementaryTask;

  beforeEach(() => {
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Test Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    task = ComplementaryTask.create(dto).getValue();
  });

  it('should successfully update categoryId with new value', () => {
    // Arrange
    const newCategoryId = new ComplementaryTaskCategoryId('cat-789');
    expect(task.categoryId.toValue()).to.equal('cat-456');

    // Act
    const result = task.updateCategoryId(newCategoryId);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.categoryId.toValue()).to.equal('cat-789');
  });

  it('should successfully update categoryId with different ID format', () => {
    // Arrange
    const newCategoryId = new ComplementaryTaskCategoryId('new-category-id-123');

    // Act
    const result = task.updateCategoryId(newCategoryId);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.categoryId.toValue()).to.equal('new-category-id-123');
  });

  it('should successfully set categoryId to the same value', () => {
    // Arrange
    const currentCategoryId = new ComplementaryTaskCategoryId('cat-456');

    // Act
    const result = task.updateCategoryId(currentCategoryId);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(task.categoryId.toValue()).to.equal('cat-456');
  });
});

describe('immutability and consistency', () => {
  it('should maintain independent instances after creation', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Team A',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const task1 = ComplementaryTask.create(dto).getValue();
    const task2 = ComplementaryTask.create(dto).getValue();

    // Assert
    expect(task1).to.not.equal(task2);
    expect(task1.responsibleTeam.value).to.equal(task2.responsibleTeam.value);
  });

  it('should not affect other instances when updating one', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'TASK-IMMUT-2',
      responsibleTeam: 'Original Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    const task1 = ComplementaryTask.create(dto).getValue();
    const task2 = ComplementaryTask.create(dto).getValue();

    // Act
    task1.updateResponsibleTeam('Updated Team');
    task1.updateMode(ComplementaryTaskMode.BLOCKING);
    task1.updateStatus(ComplementaryTaskStatus.Completed);

    // Assert
    expect(task1.responsibleTeam.value).to.equal('Updated Team');
    expect(task1.mode).to.equal(ComplementaryTaskMode.BLOCKING);
    expect(task1.status).to.equal(ComplementaryTaskStatus.Completed);

    expect(task2.responsibleTeam.value).to.equal('Original Team');
    expect(task2.mode).to.equal(ComplementaryTaskMode.PARALLEL);
    expect(task2.status).to.equal(ComplementaryTaskStatus.Ongoing);
  });

  it('should maintain consistency after multiple updates', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Original Team',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    const task = ComplementaryTask.create(dto).getValue();

    // Act
    task.updateResponsibleTeam('New Team');
    task.updateMode(ComplementaryTaskMode.BLOCKING);
    task.updateStatus(ComplementaryTaskStatus.Completed);
    const newCategoryId = new ComplementaryTaskCategoryId('cat-999');
    task.updateCategoryId(newCategoryId);

    // Assert
    expect(task.responsibleTeam.value).to.equal('New Team');
    expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);
    expect(task.status).to.equal(ComplementaryTaskStatus.Completed);
    expect(task.categoryId.toValue()).to.equal('cat-999');
  });
});

describe('edge cases', () => {
  it('should handle very long team names', () => {
    // Arrange
    const longTeamName = 'A'.repeat(1000);
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: longTeamName,
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const result = ComplementaryTask.create(dto);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().responsibleTeam.value).to.equal(longTeamName);
  });

  it('should handle Unicode characters in team name', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Equipe de Manutenção 维护团队 チーム',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };

    // Act
    const result = ComplementaryTask.create(dto);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().responsibleTeam.value).to.include('维护团队');
  });

  it('should handle case-sensitive mode strings', () => {
    // Arrange
    const modes = ['parallel', 'PARALLEL', 'Parallel', 'PaRaLlEl'];

    modes.forEach((mode, index) => {
      const dto: IComplementaryTaskDTO = {
        identifier: `task-${index}`,
        responsibleTeam: `Team ${index}`,
        categoryId: `cat-${index}`,
        mode: mode,
        status: 'ONGOING',
      };

      const result = ComplementaryTask.create(dto);

      // Only 'PARALLEL' (exact match) should result in PARALLEL mode
      if (mode === 'PARALLEL') {
        expect(result.getValue().mode).to.equal(ComplementaryTaskMode.PARALLEL);
      } else {
        expect(result.getValue().mode).to.equal(ComplementaryTaskMode.BLOCKING);
      }
    });
  });

  it('should handle case-sensitive status strings', () => {
    // Arrange
    const statuses = ['completed', 'COMPLETED', 'Completed', 'CoMpLeTeD'];

    statuses.forEach((status, index) => {
      const dto: IComplementaryTaskDTO = {
        identifier: `task-${index}`,
        responsibleTeam: `Team ${index}`,
        categoryId: `cat-${index}`,
        mode: 'PARALLEL',
        status: status,
      };

      const result = ComplementaryTask.create(dto);

      // Only 'COMPLETED' (exact match) should result in COMPLETED status
      if (status === 'COMPLETED') {
        expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Completed);
      } else {
        expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Ongoing);
      }
    });
  });

  it('should handle empty mode string', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Team Alpha',
      categoryId: 'cat-456',
      mode: '',
      status: 'ONGOING',
    };

    // Act
    const result = ComplementaryTask.create(dto);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().mode).to.equal(ComplementaryTaskMode.BLOCKING);
  });

  it('should handle empty status string', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-123',
      responsibleTeam: 'Team Bravo',
      categoryId: 'cat-456',
      mode: 'PARALLEL',
      status: '',
    };

    // Act
    const result = ComplementaryTask.create(dto);

    // Assert
    expect(result.isSuccess).to.be.true;
    expect(result.getValue().status).to.equal(ComplementaryTaskStatus.Ongoing);
  });
});

describe('workflow scenarios', () => {
  it('should support task completion workflow', () => {
    // Arrange - Create a new ongoing task
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-workflow-1',
      responsibleTeam: 'Maintenance Team',
      categoryId: 'cat-cleaning',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    const task = ComplementaryTask.create(dto).getValue();

    // Act & Assert - Task starts as ongoing
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);

    // Act - Complete the task
    const result = task.updateStatus(ComplementaryTaskStatus.Completed);

    // Assert - Task is now completed
    expect(result.isSuccess).to.be.true;
    expect(task.status).to.equal(ComplementaryTaskStatus.Completed);
  });

  it('should support team reassignment', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-workflow-2',
      responsibleTeam: 'Team Alpha',
      categoryId: 'cat-maintenance',
      mode: 'BLOCKING',
      status: 'ONGOING',
    };
    const task = ComplementaryTask.create(dto).getValue();

    // Act - Reassign to different team
    task.updateResponsibleTeam('Team Bravo');

    // Assert
    expect(task.responsibleTeam.value).to.equal('Team Bravo');
    expect(task.status).to.equal(ComplementaryTaskStatus.Ongoing);
  });

  it('should support mode change during task lifecycle', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-workflow-3',
      responsibleTeam: 'Engineering Team',
      categoryId: 'cat-inspection',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    const task = ComplementaryTask.create(dto).getValue();

    // Act - Change mode to blocking
    task.updateMode(ComplementaryTaskMode.BLOCKING);

    // Assert
    expect(task.mode).to.equal(ComplementaryTaskMode.BLOCKING);
  });

  it('should support category change', () => {
    // Arrange
    const dto: IComplementaryTaskDTO = {
      identifier: 'task-workflow-4',
      responsibleTeam: 'Facilities Team',
      categoryId: 'cat-original',
      mode: 'PARALLEL',
      status: 'ONGOING',
    };
    const task = ComplementaryTask.create(dto).getValue();

    // Act - Change category
    const newCategoryId = new ComplementaryTaskCategoryId('cat-updated');
    task.updateCategoryId(newCategoryId);

    // Assert
    expect(task.categoryId.toValue()).to.equal('cat-updated');
  });
});
