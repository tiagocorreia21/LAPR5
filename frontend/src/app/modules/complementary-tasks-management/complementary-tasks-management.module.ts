import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import {
  ComplementaryTaskService,
  ComplementaryTask,
  CreateComplementaryTaskRequest,
  UpdateComplementaryTaskRequest,
  ComplementaryTaskStatus,
  ComplementaryTaskMode
} from '../../services/complementary-task.service';
import {
  ComplementaryTaskCategoryService,
  ComplementaryTaskCategory
} from '../../services/complementary-task-category.service';
import { SearchBarComponent, SearchFilter } from '../../components/search-bar/search-bar.component';

/**
 * Complementary Tasks Management Module
 * Handles complementary tasks and categories management
 */

@Component({
  selector: 'app-complementary-tasks-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './complementary-tasks-management.html',
  styleUrls: ['./complementary-tasks-management.scss']
})
export class ComplementaryTasksManagementModule implements OnInit {
  // Tasks
  complementaryTasks: ComplementaryTask[] = [];
  filteredTasks: ComplementaryTask[] = [];

  // Categories
  categories: ComplementaryTaskCategory[] = [];
  filteredCategories: ComplementaryTaskCategory[] = [];

  // UI state
  isLoading = false;
  showCreateTaskForm = false;
  showCreateCategoryForm = false;
  activeTab: 'tasks' | 'categories' = 'tasks';
  editingTaskId: string | null = null;
  editingTaskBackup: ComplementaryTask | null = null;
  editingCategoryId: string | null = null;
  editingCategoryBackup: ComplementaryTaskCategory | null = null;

  // New task form
  newTask: Partial<CreateComplementaryTaskRequest> = {
    identifier: '',
    responsibleTeam: '',
    categoryId: '',
    vesselVisitId: '',
    mode: ComplementaryTaskMode.PARALLEL,
    status: ComplementaryTaskStatus.ONGOING,
    startTime: '',
    endTime: ''
  };

  // New category form
  newCategory: Partial<ComplementaryTaskCategory> = {
    identifier: '',
    name: '',
    description: '',
    duration: 0
  };

  // Enums for templates
  taskStatuses = Object.values(ComplementaryTaskStatus);
  taskModes = Object.values(ComplementaryTaskMode);

  // Search filters configuration for tasks
  taskSearchFilters: SearchFilter[] = [
    { key: 'identifier', label: 'Identifier', type: 'text', placeholder: 'Search by identifier...' },
    { key: 'responsibleTeam', label: 'Team', type: 'text', placeholder: 'Search by team...' },
    { key: 'vesselVisitId', label: 'Vessel Visit', type: 'text', placeholder: 'Search by VVE...' },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'ONGOING', label: 'Ongoing' },
        { value: 'COMPLETED', label: 'Completed' }
      ]
    },
    {
      key: 'mode',
      label: 'Mode',
      type: 'select',
      options: [
        { value: 'PARALLEL', label: 'Parallel' },
        { value: 'BLOCKING', label: 'Blocking' }
      ]
    }
  ];

  // Search filters configuration for categories
  categorySearchFilters: SearchFilter[] = [
    { key: 'identifier', label: 'Identifier', type: 'text', placeholder: 'Search by identifier...' },
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Search by name...' }
  ];

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private taskService: ComplementaryTaskService,
    private categoryService: ComplementaryTaskCategoryService
  ) {}

  ngOnInit(): void {
    console.log('🔄 Initializing Complementary Tasks Management...');
    this.loadCategories();
    this.loadTasks();
  }

  // ========== TASKS MANAGEMENT ==========

  loadTasks(): void {
    console.log('🔄 Loading complementary tasks...');
    this.isLoading = true;
    this.taskService.getAllComplementaryTasks().subscribe({
      next: (tasks) => {
        console.log('✅ Tasks loaded successfully:', tasks);
        this.complementaryTasks = tasks;
        this.filteredTasks = this.complementaryTasks;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading tasks:', error);
        console.error('❌ Error details:', error.message, error.status);
        this.isLoading = false;
      }
    });
  }

  createTask(): void {
    if (!this.validateTaskForm()) {
      alert('Please fill all required fields correctly');
      return;
    }

    const taskRequest: CreateComplementaryTaskRequest = {
      identifier: this.newTask.identifier!,
      responsibleTeam: this.newTask.responsibleTeam!,
      categoryId: this.newTask.categoryId!,
      vesselVisitId: this.newTask.vesselVisitId!,
      mode: this.newTask.mode!,
      status: this.newTask.status!,
      startTime: this.newTask.startTime!,
      endTime: this.newTask.endTime!
    };

    this.taskService.createComplementaryTask(taskRequest).subscribe({
      next: (createdTask) => {
        console.log('✅ Task created successfully:', createdTask);
        this.loadTasks();
        this.resetTaskForm();
        this.showCreateTaskForm = false;
      },
      error: (error) => {
        console.error('❌ Error creating task:', error);
        alert(`Failed to create task: ${error.message || 'Unknown error'}`);
      }
    });
  }

  startEditingTask(task: ComplementaryTask): void {
    this.editingTaskId = task.identifier;
    this.editingTaskBackup = JSON.parse(JSON.stringify(task));
  }

  cancelEditingTask(): void {
    if (this.editingTaskBackup && this.editingTaskId) {
      const index = this.complementaryTasks.findIndex(t => t.identifier === this.editingTaskId);
      if (index !== -1) {
        this.complementaryTasks[index] = this.editingTaskBackup;
        this.filteredTasks = [...this.complementaryTasks];
      }
    }
    this.editingTaskId = null;
    this.editingTaskBackup = null;
  }

  saveTask(task: ComplementaryTask): void {
    const updates: UpdateComplementaryTaskRequest = {
      responsibleTeam: task.responsibleTeam,
      categoryId: task.categoryId,
      vesselVisitId: task.vesselVisitId,
      mode: task.mode,
      status: task.status,
      startTime: task.startTime,
      endTime: task.endTime
    };

    this.taskService.updateComplementaryTask(task.identifier, updates).subscribe({
      next: () => {
        console.log('✅ Task updated successfully');
        this.editingTaskId = null;
        this.editingTaskBackup = null;
        this.loadTasks();
      },
      error: (error) => {
        console.error('❌ Error updating task:', error);
        alert('Failed to update task');
        this.cancelEditingTask();
      }
    });
  }

  deleteTask(identifier: string): void {
    if (!confirm('Are you sure you want to delete this task?')) {
      return;
    }

    this.taskService.deleteComplementaryTask(identifier).subscribe({
      next: () => {
        console.log('✅ Task deleted successfully');
        this.loadTasks();
      },
      error: (error) => {
        console.error('❌ Error deleting task:', error);
        alert('Failed to delete task');
      }
    });
  }

  // ========== CATEGORIES MANAGEMENT ==========

  loadCategories(): void {
    console.log('🔄 Loading complementary task categories...');
    this.isLoading = true;
    this.categoryService.getAllCategories().subscribe({
      next: (categories) => {
        console.log('✅ Categories loaded successfully:', categories);
        console.log('📊 Number of categories:', categories.length);
        this.categories = categories;
        this.filteredCategories = this.categories;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('❌ Error loading categories:', error);
        console.error('❌ Error details:', error.message, error.status);
        console.error('❌ Full error object:', error);
        this.isLoading = false;
      }
    });
  }

  createCategory(): void {
    if (!this.validateCategoryForm()) {
      alert('Please fill all required fields correctly');
      return;
    }

    const categoryRequest = {
      identifier: this.newCategory.identifier!,
      name: this.newCategory.name!,
      description: this.newCategory.description!,
      duration: this.newCategory.duration!
    };

    this.categoryService.createCategory(categoryRequest).subscribe({
      next: (createdCategory) => {
        console.log('✅ Category created successfully:', createdCategory);
        this.loadCategories();
        this.resetCategoryForm();
        this.showCreateCategoryForm = false;
      },
      error: (error) => {
        console.error('❌ Error creating category:', error);
        alert(`Failed to create category: ${error.message || 'Unknown error'}`);
      }
    });
  }

  startEditingCategory(category: ComplementaryTaskCategory): void {
    this.editingCategoryId = category.identifier;
    this.editingCategoryBackup = JSON.parse(JSON.stringify(category));
  }

  cancelEditingCategory(): void {
    if (this.editingCategoryBackup && this.editingCategoryId) {
      const index = this.categories.findIndex(c => c.identifier === this.editingCategoryId);
      if (index !== -1) {
        this.categories[index] = this.editingCategoryBackup;
        this.filteredCategories = [...this.categories];
      }
    }
    this.editingCategoryId = null;
    this.editingCategoryBackup = null;
  }

  saveCategory(category: ComplementaryTaskCategory): void {
    const updates = {
      name: category.name,
      description: category.description,
      duration: category.duration
    };

    this.categoryService.updateCategory(category.identifier, updates).subscribe({
      next: () => {
        console.log('✅ Category updated successfully');
        this.editingCategoryId = null;
        this.editingCategoryBackup = null;
        this.loadCategories();
      },
      error: (error) => {
        console.error('❌ Error updating category:', error);
        alert('Failed to update category');
        this.cancelEditingCategory();
      }
    });
  }

  deleteCategory(identifier: string): void {
    if (!confirm('Are you sure you want to delete this category?')) {
      return;
    }

    this.categoryService.deleteCategory(identifier).subscribe({
      next: () => {
        console.log('✅ Category deleted successfully');
        this.loadCategories();
      },
      error: (error) => {
        console.error('❌ Error deleting category:', error);
        alert('Failed to delete category');
      }
    });
  }

  // ========== HELPER METHODS ==========

  validateTaskForm(): boolean {
    return !!(
      this.newTask.identifier &&
      this.newTask.responsibleTeam &&
      this.newTask.categoryId &&
      this.newTask.vesselVisitId &&
      this.newTask.mode &&
      this.newTask.status &&
      this.newTask.startTime &&
      this.newTask.endTime
    );
  }

  validateCategoryForm(): boolean {
    return !!(
      this.newCategory.identifier &&
      this.newCategory.name &&
      this.newCategory.description &&
      this.newCategory.duration !== undefined &&
      this.newCategory.duration > 0
    );
  }

  resetTaskForm(): void {
    this.newTask = {
      identifier: '',
      responsibleTeam: '',
      categoryId: '',
      vesselVisitId: '',
      mode: ComplementaryTaskMode.PARALLEL,
      status: ComplementaryTaskStatus.ONGOING,
      startTime: '',
      endTime: ''
    };
  }

  resetCategoryForm(): void {
    this.newCategory = {
      identifier: '',
      name: '',
      description: '',
      duration: 0
    };
  }

  onTaskSearchChange(result: any): void {
    if (!result.searchValue) {
      this.filteredTasks = this.complementaryTasks;
      return;
    }

    const value = result.searchValue.toString().toLowerCase();
    this.filteredTasks = this.complementaryTasks.filter((task: ComplementaryTask) => {
      switch (result.filterKey) {
        case 'identifier':
          return task.identifier?.toLowerCase().includes(value);
        case 'responsibleTeam':
          return task.responsibleTeam?.toLowerCase().includes(value);
        case 'vesselVisitId':
          return task.vesselVisitId?.toLowerCase().includes(value);
        case 'status':
          return task.status === result.searchValue;
        case 'mode':
          return task.mode === result.searchValue;
        default:
          return true;
      }
    });
  }

  onCategorySearchChange(result: any): void {
    if (!result.searchValue) {
      this.filteredCategories = this.categories;
      return;
    }

    const value = result.searchValue.toString().toLowerCase();
    this.filteredCategories = this.categories.filter((category: ComplementaryTaskCategory) => {
      switch (result.filterKey) {
        case 'identifier':
          return category.identifier?.toLowerCase().includes(value);
        case 'name':
          return category.name?.toLowerCase().includes(value);
        default:
          return true;
      }
    });
  }

  switchTab(tab: 'tasks' | 'categories'): void {
    this.activeTab = tab;
    this.showCreateTaskForm = false;
    this.showCreateCategoryForm = false;
    this.editingTaskId = null;
    this.editingCategoryId = null;
  }

  getCategoryName(categoryId: string): string {
    const category = this.categories.find(c => c.identifier === categoryId);
    return category ? category.name : categoryId;
  }

  getStatusIcon(status: ComplementaryTaskStatus): string {
    switch (status) {
      case ComplementaryTaskStatus.ONGOING:
        return 'fa-spinner';
      case ComplementaryTaskStatus.COMPLETED:
        return 'fa-check-circle';
      default:
        return 'fa-question-circle';
    }
  }

  getModeIcon(mode: ComplementaryTaskMode): string {
    switch (mode) {
      case ComplementaryTaskMode.PARALLEL:
        return 'fa-stream';
      case ComplementaryTaskMode.BLOCKING:
        return 'fa-lock';
      default:
        return 'fa-question-circle';
    }
  }

  isImpactingOperations(task: ComplementaryTask): boolean {
    return task.status === ComplementaryTaskStatus.ONGOING && task.mode === ComplementaryTaskMode.BLOCKING;
  }

  formatDateTime(dateTimeString: string): string {
    if (!dateTimeString) return '';
    const date = new Date(dateTimeString);
    return date.toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  t(key: string): string {
    // Simple fallback if translation service doesn't have the key
    try {
      return this.languageService.translate(key as any) || key;
    } catch {
      return key;
    }
  }
}
