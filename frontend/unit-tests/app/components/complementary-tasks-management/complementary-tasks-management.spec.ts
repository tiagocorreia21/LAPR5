/// <reference types="jasmine" />

import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { FormsModule } from '@angular/forms';
import { of, throwError } from 'rxjs';
import { ComplementaryTasksManagementModule } from '../../../../src/app/modules/complementary-tasks-management/complementary-tasks-management.module';
import {
  ComplementaryTaskService,
  ComplementaryTask,
  ComplementaryTaskMode,
  ComplementaryTaskStatus
} from '../../../../src/app/services/complementary-task.service';
import {
  ComplementaryTaskCategoryService,
  ComplementaryTaskCategory
} from '../../../../src/app/services/complementary-task-category.service';
import { PermissionsService } from '../../../../src/app/services/permissions.service';
import { LanguageService } from '../../../../src/app/services/language.service';

describe('ComplementaryTasksManagementModule Component', () => {
  let component: ComplementaryTasksManagementModule;
  let fixture: ComponentFixture<ComplementaryTasksManagementModule>;
  let taskServiceSpy: jasmine.SpyObj<ComplementaryTaskService>;
  let categoryServiceSpy: jasmine.SpyObj<ComplementaryTaskCategoryService>;
  let permissionsServiceSpy: jasmine.SpyObj<PermissionsService>;
  let languageServiceSpy: jasmine.SpyObj<LanguageService>;

  // Mock data for tasks
  const mockTasks: ComplementaryTask[] = [
    {
      identifier: 'TASK-001',
      responsibleTeam: 'Maintenance Team',
      categoryId: 'CAT-001',
      vesselVisitId: 'VVE-2026-001',
      mode: ComplementaryTaskMode.PARALLEL,
      status: ComplementaryTaskStatus.ONGOING,
      startTime: '2026-01-05T08:00:00Z',
      endTime: '2026-01-05T10:00:00Z'
    },
    {
      identifier: 'TASK-002',
      responsibleTeam: 'Security Team',
      categoryId: 'CAT-002',
      vesselVisitId: 'VVE-2026-001',
      mode: ComplementaryTaskMode.BLOCKING,
      status: ComplementaryTaskStatus.COMPLETED,
      startTime: '2026-01-05T10:00:00Z',
      endTime: '2026-01-05T12:00:00Z'
    },
    {
      identifier: 'TASK-003',
      responsibleTeam: 'Cleaning Team',
      categoryId: 'CAT-001',
      vesselVisitId: 'VVE-2026-002',
      mode: ComplementaryTaskMode.PARALLEL,
      status: ComplementaryTaskStatus.ONGOING,
      startTime: '2026-01-06T09:00:00Z',
      endTime: '2026-01-06T11:00:00Z'
    }
  ];

  // Mock data for categories
  const mockCategories: ComplementaryTaskCategory[] = [
    {
      identifier: 'CAT-001',
      name: 'Maintenance',
      description: 'General maintenance tasks',
      duration: 120
    },
    {
      identifier: 'CAT-002',
      name: 'Security',
      description: 'Security related tasks',
      duration: 60
    }
  ];

  beforeEach(async () => {
    // Create spies for services
    taskServiceSpy = jasmine.createSpyObj('ComplementaryTaskService', [
      'getAllComplementaryTasks',
      'getComplementaryTaskByIdentifier',
      'createComplementaryTask',
      'updateComplementaryTask',
      'deleteComplementaryTask'
    ]);

    categoryServiceSpy = jasmine.createSpyObj('ComplementaryTaskCategoryService', [
      'getAllCategories',
      'getCategoryByIdentifier',
      'createCategory',
      'updateCategory',
      'deleteCategory'
    ]);

    permissionsServiceSpy = jasmine.createSpyObj('PermissionsService', [
      'setUserRole',
      'getUserRole'
    ]);

    languageServiceSpy = jasmine.createSpyObj('LanguageService', [
      'translate',
      'getCurrentLanguage'
    ], {
      currentLanguage$: of('EN')
    });

    // Set default return values
    taskServiceSpy.getAllComplementaryTasks.and.returnValue(of(mockTasks));
    categoryServiceSpy.getAllCategories.and.returnValue(of(mockCategories));
    permissionsServiceSpy.getUserRole.and.returnValue('LOGISTICS_OPERATOR');
    languageServiceSpy.getCurrentLanguage.and.returnValue('EN');
    languageServiceSpy.translate.and.callFake((key: string) => key);

    await TestBed.configureTestingModule({
      imports: [
        ComplementaryTasksManagementModule,
        HttpClientTestingModule,
        FormsModule
      ],
      providers: [
        { provide: ComplementaryTaskService, useValue: taskServiceSpy },
        { provide: ComplementaryTaskCategoryService, useValue: categoryServiceSpy },
        { provide: PermissionsService, useValue: permissionsServiceSpy },
        { provide: LanguageService, useValue: languageServiceSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ComplementaryTasksManagementModule);
    component = fixture.componentInstance;
  });

  // ============================================================================
  // Component Initialization Tests
  // ============================================================================
  describe('Component Initialization', () => {
    it('should create the component', () => {
      expect(component).toBeTruthy();
    });

    it('should load tasks on init', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      expect(taskServiceSpy.getAllComplementaryTasks).toHaveBeenCalled();
      expect(component.complementaryTasks.length).toBe(3);
    }));

    it('should load categories on init', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      expect(categoryServiceSpy.getAllCategories).toHaveBeenCalled();
      expect(component.categories.length).toBe(2);
    }));

    it('should set isLoading to false after loading', fakeAsync(() => {
      fixture.detectChanges();
      tick();
      expect(component.isLoading).toBeFalse();
    }));

    it('should initialize with tasks tab active', () => {
      expect(component.activeTab).toBe('tasks');
    });

    it('should have task modes available', () => {
      expect(component.taskModes).toContain(ComplementaryTaskMode.PARALLEL);
      expect(component.taskModes).toContain(ComplementaryTaskMode.BLOCKING);
    });

    it('should have task statuses available', () => {
      expect(component.taskStatuses).toContain(ComplementaryTaskStatus.ONGOING);
      expect(component.taskStatuses).toContain(ComplementaryTaskStatus.COMPLETED);
    });
  });

  // ============================================================================
  // Data Loading Tests
  // ============================================================================
  describe('Data Loading', () => {
    it('should set isLoading to true when loading tasks', () => {
      component.loadTasks();
      expect(component.isLoading).toBeTrue();
    });

    it('should set isLoading to false after successful task load', fakeAsync(() => {
      component.loadTasks();
      tick();
      expect(component.isLoading).toBeFalse();
    }));

    it('should handle empty task list', fakeAsync(() => {
      taskServiceSpy.getAllComplementaryTasks.and.returnValue(of([]));
      component.loadTasks();
      tick();
      expect(component.complementaryTasks.length).toBe(0);
      expect(component.filteredTasks.length).toBe(0);
    }));

    it('should handle task loading error', fakeAsync(() => {
      taskServiceSpy.getAllComplementaryTasks.and.returnValue(
        throwError(() => new Error('Failed to load tasks'))
      );
      component.loadTasks();
      tick();
      expect(component.isLoading).toBeFalse();
    }));

    it('should handle empty category list', fakeAsync(() => {
      categoryServiceSpy.getAllCategories.and.returnValue(of([]));
      component.loadCategories();
      tick();
      expect(component.categories.length).toBe(0);
      expect(component.filteredCategories.length).toBe(0);
    }));

    it('should handle category loading error', fakeAsync(() => {
      categoryServiceSpy.getAllCategories.and.returnValue(
        throwError(() => new Error('Failed to load categories'))
      );
      component.loadCategories();
      tick();
      expect(component.isLoading).toBeFalse();
    }));
  });

  // ============================================================================
  // Task CRUD Operations Tests
  // ============================================================================
  describe('Task CRUD Operations', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    describe('Create Task', () => {
      it('should not create task with invalid form', () => {
        spyOn(window, 'alert');
        component.newTask = {
          identifier: '',
          responsibleTeam: '',
          categoryId: '',
          vesselVisitId: '',
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.ONGOING,
          startTime: '',
          endTime: ''
        };
        component.createTask();
        expect(taskServiceSpy.createComplementaryTask).not.toHaveBeenCalled();
      });

      it('should create task with valid form', fakeAsync(() => {
        const newTask: ComplementaryTask = {
          identifier: 'TASK-NEW',
          responsibleTeam: 'New Team',
          categoryId: 'CAT-001',
          vesselVisitId: 'VVE-2026-003',
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.ONGOING,
          startTime: '2026-01-07T08:00:00Z',
          endTime: '2026-01-07T10:00:00Z'
        };

        taskServiceSpy.createComplementaryTask.and.returnValue(of(newTask));

        component.newTask = { ...newTask };
        component.showCreateTaskForm = true;
        component.createTask();
        tick();

        expect(taskServiceSpy.createComplementaryTask).toHaveBeenCalled();
        expect(component.showCreateTaskForm).toBeFalse();
      }));

      it('should handle create task error', fakeAsync(() => {
        spyOn(window, 'alert');
        taskServiceSpy.createComplementaryTask.and.returnValue(
          throwError(() => new Error('Creation failed'))
        );

        component.newTask = {
          identifier: 'TASK-FAIL',
          responsibleTeam: 'Team',
          categoryId: 'CAT-001',
          vesselVisitId: 'VVE-001',
          mode: ComplementaryTaskMode.PARALLEL,
          status: ComplementaryTaskStatus.ONGOING,
          startTime: '2026-01-07T08:00:00Z',
          endTime: '2026-01-07T10:00:00Z'
        };
        component.createTask();
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });

    describe('Edit Task', () => {
      it('should start editing task', () => {
        const task = mockTasks[0];
        component.startEditingTask(task);
        expect(component.editingTaskId).toBe(task.identifier);
        expect(component.editingTaskBackup).toEqual(task);
      });

      it('should cancel editing task', fakeAsync(() => {
        const task = mockTasks[0];
        component.startEditingTask(task);
        component.complementaryTasks[0].responsibleTeam = 'Changed Team';
        component.cancelEditingTask();
        tick();
        expect(component.editingTaskId).toBeNull();
        expect(component.editingTaskBackup).toBeNull();
      }));

      it('should save task successfully', fakeAsync(() => {
        const task = mockTasks[0];
        taskServiceSpy.updateComplementaryTask.and.returnValue(of(task));

        component.startEditingTask(task);
        component.saveTask(task);
        tick();

        expect(taskServiceSpy.updateComplementaryTask).toHaveBeenCalledWith(
          task.identifier,
          jasmine.objectContaining({
            responsibleTeam: task.responsibleTeam,
            status: task.status
          })
        );
        expect(component.editingTaskId).toBeNull();
      }));

      it('should handle save task error', fakeAsync(() => {
        spyOn(window, 'alert');
        const task = mockTasks[0];
        taskServiceSpy.updateComplementaryTask.and.returnValue(
          throwError(() => new Error('Update failed'))
        );

        component.startEditingTask(task);
        component.saveTask(task);
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });

    describe('Delete Task', () => {
      it('should not delete task when user cancels', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(false);
        component.deleteTask('TASK-001');
        tick();
        expect(taskServiceSpy.deleteComplementaryTask).not.toHaveBeenCalled();
      }));

      it('should delete task when user confirms', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(true);
        taskServiceSpy.deleteComplementaryTask.and.returnValue(of(void 0));

        component.deleteTask('TASK-001');
        tick();

        expect(taskServiceSpy.deleteComplementaryTask).toHaveBeenCalledWith('TASK-001');
      }));

      it('should handle delete task error', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(true);
        spyOn(window, 'alert');
        taskServiceSpy.deleteComplementaryTask.and.returnValue(
          throwError(() => new Error('Delete failed'))
        );

        component.deleteTask('TASK-001');
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });
  });

  // ============================================================================
  // Category CRUD Operations Tests
  // ============================================================================
  describe('Category CRUD Operations', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    describe('Create Category', () => {
      it('should not create category with invalid form', () => {
        spyOn(window, 'alert');
        component.newCategory = {
          identifier: '',
          name: '',
          description: '',
          duration: 0
        };
        component.createCategory();
        expect(categoryServiceSpy.createCategory).not.toHaveBeenCalled();
      });

      it('should create category with valid form', fakeAsync(() => {
        const newCategory: ComplementaryTaskCategory = {
          identifier: 'CAT-NEW',
          name: 'New Category',
          description: 'New Description',
          duration: 90
        };

        categoryServiceSpy.createCategory.and.returnValue(of(newCategory));

        component.newCategory = { ...newCategory };
        component.showCreateCategoryForm = true;
        component.createCategory();
        tick();

        expect(categoryServiceSpy.createCategory).toHaveBeenCalled();
        expect(component.showCreateCategoryForm).toBeFalse();
      }));

      it('should handle create category error', fakeAsync(() => {
        spyOn(window, 'alert');
        categoryServiceSpy.createCategory.and.returnValue(
          throwError(() => new Error('Creation failed'))
        );

        component.newCategory = {
          identifier: 'CAT-FAIL',
          name: 'Fail Category',
          description: 'Description',
          duration: 60
        };
        component.createCategory();
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });

    describe('Edit Category', () => {
      it('should start editing category', () => {
        const category = mockCategories[0];
        component.startEditingCategory(category);
        expect(component.editingCategoryId).toBe(category.identifier);
        expect(component.editingCategoryBackup).toEqual(category);
      });

      it('should cancel editing category', fakeAsync(() => {
        const category = mockCategories[0];
        component.startEditingCategory(category);
        component.categories[0].name = 'Changed Name';
        component.cancelEditingCategory();
        tick();
        expect(component.editingCategoryId).toBeNull();
        expect(component.editingCategoryBackup).toBeNull();
      }));

      it('should save category successfully', fakeAsync(() => {
        const category = mockCategories[0];
        categoryServiceSpy.updateCategory.and.returnValue(of(category));

        component.startEditingCategory(category);
        component.saveCategory(category);
        tick();

        expect(categoryServiceSpy.updateCategory).toHaveBeenCalledWith(
          category.identifier,
          jasmine.objectContaining({
            name: category.name,
            duration: category.duration
          })
        );
        expect(component.editingCategoryId).toBeNull();
      }));

      it('should handle save category error', fakeAsync(() => {
        spyOn(window, 'alert');
        const category = mockCategories[0];
        categoryServiceSpy.updateCategory.and.returnValue(
          throwError(() => new Error('Update failed'))
        );

        component.startEditingCategory(category);
        component.saveCategory(category);
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });

    describe('Delete Category', () => {
      it('should not delete category when user cancels', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(false);
        component.deleteCategory('CAT-001');
        tick();
        expect(categoryServiceSpy.deleteCategory).not.toHaveBeenCalled();
      }));

      it('should delete category when user confirms', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(true);
        categoryServiceSpy.deleteCategory.and.returnValue(of(void 0));

        component.deleteCategory('CAT-001');
        tick();

        expect(categoryServiceSpy.deleteCategory).toHaveBeenCalledWith('CAT-001');
      }));

      it('should handle delete category error', fakeAsync(() => {
        spyOn(window, 'confirm').and.returnValue(true);
        spyOn(window, 'alert');
        categoryServiceSpy.deleteCategory.and.returnValue(
          throwError(() => new Error('Delete failed'))
        );

        component.deleteCategory('CAT-001');
        tick();

        expect(window.alert).toHaveBeenCalled();
      }));
    });
  });

  // ============================================================================
  // Form Validation Tests
  // ============================================================================
  describe('Form Validation', () => {
    it('should validate task form - all fields required', () => {
      component.newTask = {
        identifier: '',
        responsibleTeam: '',
        categoryId: '',
        vesselVisitId: '',
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.ONGOING,
        startTime: '',
        endTime: ''
      };
      expect(component.validateTaskForm()).toBeFalse();
    });

    it('should validate task form - valid data', () => {
      component.newTask = {
        identifier: 'TASK-001',
        responsibleTeam: 'Team A',
        categoryId: 'CAT-001',
        vesselVisitId: 'VVE-001',
        mode: ComplementaryTaskMode.PARALLEL,
        status: ComplementaryTaskStatus.ONGOING,
        startTime: '2026-01-07T08:00:00Z',
        endTime: '2026-01-07T10:00:00Z'
      };
      expect(component.validateTaskForm()).toBeTrue();
    });

    it('should validate category form - all fields required', () => {
      component.newCategory = {
        identifier: '',
        name: '',
        description: '',
        duration: 0
      };
      expect(component.validateCategoryForm()).toBeFalse();
    });

    it('should validate category form - duration must be positive', () => {
      component.newCategory = {
        identifier: 'CAT-001',
        name: 'Test',
        description: 'Test Description',
        duration: -10
      };
      expect(component.validateCategoryForm()).toBeFalse();
    });

    it('should validate category form - valid data', () => {
      component.newCategory = {
        identifier: 'CAT-001',
        name: 'Test',
        description: 'Test Description',
        duration: 60
      };
      expect(component.validateCategoryForm()).toBeTrue();
    });
  });

  // ============================================================================
  // Form Reset Tests
  // ============================================================================
  describe('Form Reset', () => {
    it('should reset task form', () => {
      component.newTask = {
        identifier: 'TASK-001',
        responsibleTeam: 'Team A',
        categoryId: 'CAT-001',
        vesselVisitId: 'VVE-001',
        mode: ComplementaryTaskMode.BLOCKING,
        status: ComplementaryTaskStatus.COMPLETED,
        startTime: '2026-01-07T08:00:00Z',
        endTime: '2026-01-07T10:00:00Z'
      };

      component.resetTaskForm();

      expect(component.newTask.identifier).toBe('');
      expect(component.newTask.responsibleTeam).toBe('');
      expect(component.newTask.categoryId).toBe('');
      expect(component.newTask.vesselVisitId).toBe('');
      expect(component.newTask.mode).toBe(ComplementaryTaskMode.PARALLEL);
      expect(component.newTask.status).toBe(ComplementaryTaskStatus.ONGOING);
      expect(component.newTask.startTime).toBe('');
      expect(component.newTask.endTime).toBe('');
    });

    it('should reset category form', () => {
      component.newCategory = {
        identifier: 'CAT-001',
        name: 'Test',
        description: 'Test Description',
        duration: 60
      };

      component.resetCategoryForm();

      expect(component.newCategory.identifier).toBe('');
      expect(component.newCategory.name).toBe('');
      expect(component.newCategory.description).toBe('');
      expect(component.newCategory.duration).toBe(0);
    });
  });

  // ============================================================================
  // Task Filtering Tests
  // ============================================================================
  describe('Task Filtering', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    it('should initialize with all tasks in filtered list', () => {
      expect(component.filteredTasks.length).toBe(3);
    });

    it('should have all tasks with required fields', () => {
      component.complementaryTasks.forEach(task => {
        expect(task.identifier).toBeDefined();
        expect(task.responsibleTeam).toBeDefined();
        expect(task.categoryId).toBeDefined();
        expect(task.vesselVisitId).toBeDefined();
        expect(task.mode).toBeDefined();
        expect(task.status).toBeDefined();
        expect(task.startTime).toBeDefined();
        expect(task.endTime).toBeDefined();
      });
    });

    it('should filter tasks by PARALLEL mode', () => {
      const parallelTasks = component.complementaryTasks.filter(
        t => t.mode === ComplementaryTaskMode.PARALLEL
      );
      expect(parallelTasks.length).toBe(2);
    });

    it('should filter tasks by BLOCKING mode', () => {
      const blockingTasks = component.complementaryTasks.filter(
        t => t.mode === ComplementaryTaskMode.BLOCKING
      );
      expect(blockingTasks.length).toBe(1);
    });

    it('should filter tasks by ONGOING status', () => {
      const ongoingTasks = component.complementaryTasks.filter(
        t => t.status === ComplementaryTaskStatus.ONGOING
      );
      expect(ongoingTasks.length).toBe(2);
    });

    it('should filter tasks by COMPLETED status', () => {
      const completedTasks = component.complementaryTasks.filter(
        t => t.status === ComplementaryTaskStatus.COMPLETED
      );
      expect(completedTasks.length).toBe(1);
    });
  });

  // ============================================================================
  // Category Filtering Tests
  // ============================================================================
  describe('Category Filtering', () => {
    beforeEach(fakeAsync(() => {
      fixture.detectChanges();
      tick();
    }));

    it('should initialize with all categories in filtered list', () => {
      expect(component.filteredCategories.length).toBe(2);
    });

    it('should have all categories with required fields', () => {
      component.categories.forEach(category => {
        expect(category.identifier).toBeDefined();
        expect(category.name).toBeDefined();
        expect(category.description).toBeDefined();
        expect(category.duration).toBeDefined();
        expect(typeof category.duration).toBe('number');
      });
    });
  });

  // ============================================================================
  // Tab Navigation Tests
  // ============================================================================
  describe('Tab Navigation', () => {
    it('should start with tasks tab active', () => {
      expect(component.activeTab).toBe('tasks');
    });

    it('should switch to categories tab', () => {
      component.activeTab = 'categories';
      expect(component.activeTab).toBe('categories');
    });

    it('should switch back to tasks tab', () => {
      component.activeTab = 'categories';
      component.activeTab = 'tasks';
      expect(component.activeTab).toBe('tasks');
    });
  });

  // ============================================================================
  // Search Filters Configuration Tests
  // ============================================================================
  describe('Search Filters Configuration', () => {
    it('should have task search filters configured', () => {
      expect(component.taskSearchFilters).toBeDefined();
      expect(component.taskSearchFilters.length).toBeGreaterThan(0);
    });

    it('should have identifier filter for tasks', () => {
      const identifierFilter = component.taskSearchFilters.find(f => f.key === 'identifier');
      expect(identifierFilter).toBeDefined();
      expect(identifierFilter?.type).toBe('text');
    });

    it('should have status filter for tasks', () => {
      const statusFilter = component.taskSearchFilters.find(f => f.key === 'status');
      expect(statusFilter).toBeDefined();
      expect(statusFilter?.type).toBe('select');
      expect(statusFilter?.options).toBeDefined();
    });

    it('should have mode filter for tasks', () => {
      const modeFilter = component.taskSearchFilters.find(f => f.key === 'mode');
      expect(modeFilter).toBeDefined();
      expect(modeFilter?.type).toBe('select');
      expect(modeFilter?.options).toBeDefined();
    });

    it('should have category search filters configured', () => {
      expect(component.categorySearchFilters).toBeDefined();
      expect(component.categorySearchFilters.length).toBeGreaterThan(0);
    });

    it('should have identifier filter for categories', () => {
      const identifierFilter = component.categorySearchFilters.find(f => f.key === 'identifier');
      expect(identifierFilter).toBeDefined();
      expect(identifierFilter?.type).toBe('text');
    });

    it('should have name filter for categories', () => {
      const nameFilter = component.categorySearchFilters.find(f => f.key === 'name');
      expect(nameFilter).toBeDefined();
      expect(nameFilter?.type).toBe('text');
    });
  });
});
