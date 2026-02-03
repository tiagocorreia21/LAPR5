import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { ResourceManagementService, Resource } from '../../services/resource-management.service';
import { QualificationManagementService, Qualification } from '../../services/qualification-management.service';
import { LanguageService } from '../../services/language.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Resources Management Module
 * Accessible to: LOGISTICS_OPERATOR
 * Handles physical resources (cranes, forklifts, trucks, containers)
 */

@Component({
  selector: 'app-resources-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './resources-management.html',
  styleUrls: ['./resources-management.scss']
})
export class ResourcesManagementModule implements OnInit {
  resources: Resource[] = [];
  filteredResources: Resource[] = [];
  qualifications: Qualification[] = [];
  isLoading = false;
  isInitialLoad = true;
  showCreateForm = false;
  searchQuery = '';
  editingResourceId: string | null = null;
  expandedQualificationsId: string | null = null;
  editingResourceBackup: Resource | null = null;
  showQualificationsModal = false;
  selectedResourceForQuals: Resource | null = null;

  newResource: Partial<Resource> = {
    description: '',
    resourceType: 'CRANE',
    status: 'AVAILABLE',
    configTime: 0,
    operationalCapacity: '',
    qualifications: []
  };

  resourceTypes = ['CRANE', 'FORKLIFT', 'TRUCK', 'CONTAINER', 'OTHER'];
  resourceStatuses = ['AVAILABLE', 'IN_USE', 'MAINTENANCE', 'DEACTIVATED'];

  // Search filters configuration
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Descrição', type: 'text', placeholder: 'Pesquisar por descrição...' },
    {
      key: 'resourceType',
      label: 'Tipo de Recurso',
      type: 'select',
      options: [
        { value: 'CRANE', label: 'Grua' },
        { value: 'FORKLIFT', label: 'Empilhador' },
        { value: 'TRUCK', label: 'Camião' },
        { value: 'CONTAINER', label: 'Contentor' },
        { value: 'OTHER', label: 'Outro' }
      ]
    },
    {
      key: 'status',
      label: 'Estado',
      type: 'select',
      options: [
        { value: 'AVAILABLE', label: 'Disponível' },
        { value: 'IN_USE', label: 'Em Uso' },
        { value: 'MAINTENANCE', label: 'Manutenção' },
        { value: 'DEACTIVATED', label: 'Desativado' }
      ]
    },
    { key: 'operationalCapacity', label: 'Capacidade Operacional', type: 'text', placeholder: 'Ex: 20 ton' },
    { key: 'configTime', label: 'Tempo de Configuração (min)', type: 'number', placeholder: 'Ex: 30' }
  ];

  constructor(
    public permissionsService: PermissionsService,
    private resourceService: ResourceManagementService,
    private qualificationService: QualificationManagementService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    console.log('🏗️ Resources Management - Current role:', this.permissionsService.getUserRole());
    this.loadQualifications();
    this.loadResources();
  }

  loadQualifications(): void {
    this.qualificationService.getAllQualifications().subscribe({
      next: (qualifications) => {
        this.qualifications = qualifications;
      },
      error: (error) => {
        console.error('Error loading qualifications:', error);
      }
    });
  }

  loadResources(): void {
    this.isLoading = !this.isInitialLoad;
    this.resourceService.getAllResources().subscribe({
      next: (resources) => {
        this.resources = resources;
        this.filteredResources = this.resources;
        this.isLoading = false;
        this.isInitialLoad = false;
      },
      error: (error) => {
        console.error('Error loading resources from DB:', error);
        this.isLoading = false;
        this.isInitialLoad = false;
      }
    });
  }

  createResource(): void {
    this.resourceService.createResource(this.newResource as Resource).subscribe({
      next: () => {
        console.log('✅ Resource created successfully');
        this.showCreateForm = false;
        this.resetForm();
        this.loadResources();
      },
      error: (error) => {
        console.error('❌ Error creating resource:', error);
        alert('Failed to create resource. Please try again.');
      }
    });
  }

  filterResources(): void {
    if (!this.searchQuery.trim()) {
      this.filteredResources = this.resources;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredResources = this.resources.filter((resource: Resource) =>
      resource.description?.toLowerCase().includes(query) ||
      resource.resourceType?.toLowerCase().includes(query) ||
      resource.status?.toLowerCase().includes(query) ||
      resource.operationalCapacity?.toLowerCase().includes(query)
    );
  }

  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.loadResources();
      return;
    }

    // Map filter keys to search parameters
    const params: any = {};

    switch (result.filterKey) {
      case 'name':
        params.description = result.searchValue;
        break;
      case 'resourceType':
        params.type = result.searchValue;
        break;
      case 'status':
        params.status = result.searchValue;
        break;
      case 'operationalCapacity':
        params.description = result.searchValue;
        break;
      case 'configTime':
        params.description = result.searchValue;
        break;
    }

    // Use search API with strict filtering (backend handles exact/partial matching)
    this.resourceService.searchResources(params).subscribe({
      next: (resources) => {
        this.filteredResources = resources;
      },
      error: (error) => {
        console.error('Error searching resources:', error);
        this.filteredResources = [];
      }
    });
  }

  editResource(resource: Resource): void {
    // Create a deep copy for rollback on cancel
    this.editingResourceBackup = JSON.parse(JSON.stringify(resource));
    this.editingResourceId = resource.id || null;
  }

  saveResource(resource: Resource): void {
    if (!resource.id) return;

    this.resourceService.updateResource(resource.id, resource).subscribe({
      next: () => {
        console.log('✅ Resource updated successfully');
        // Exit editing mode by clearing the ID
        this.editingResourceId = null;
        this.editingResourceBackup = null;
        // Update the local array instead of reloading
        const index = this.resources.findIndex(r => r.id === resource.id);
        if (index !== -1) {
          this.resources[index] = { ...resource };
          this.filterResources();
        }
      },
      error: (error) => {
        console.error('❌ Error updating resource:', error);
        alert('Failed to update resource. Please try again.');
      }
    });
  }

  cancelEdit(): void {
    if (this.editingResourceId && this.editingResourceBackup) {
      // Restore the backup to the original resource object
      const resource = this.resources.find(r => r.id === this.editingResourceId);
      if (resource) {
        Object.assign(resource, this.editingResourceBackup);
      }
    }
    this.editingResourceId = null;
    this.editingResourceBackup = null;
  }

  deleteResource(resourceId: string, description: string): void {
    if (confirm(`Are you sure you want to delete ${description}? This action cannot be undone.`)) {
      this.resourceService.deleteResource(resourceId).subscribe({
        next: () => {
          console.log('✅ Resource deleted successfully');
          this.loadResources();
        },
        error: (error) => {
          console.error('❌ Error deleting resource:', error);
          alert('Failed to delete resource. Please try again.');
        }
      });
    }
  }

  resetForm(): void {
    this.newResource = {
      description: '',
      resourceType: 'CRANE',
      status: 'AVAILABLE',
      configTime: 0,
      operationalCapacity: '',
      qualifications: []
    };
  }

  getStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      'AVAILABLE': 'status-available',
      'IN_USE': 'status-in-use',
      'MAINTENANCE': 'status-maintenance',
      'DEACTIVATED': 'status-deactivated'
    };
    return statusMap[status] || '';
  }

  toggleQualificationsPanel(resourceId: string): void {
    this.expandedQualificationsId = this.expandedQualificationsId === resourceId ? null : resourceId;
  }

  addQualificationToResource(resourceId: string, qualificationCode: string): void {
    const resource = this.resources.find(r => r.id === resourceId);
    if (resource) {
      if (!resource.qualifications) {
        resource.qualifications = [];
      }
      if (!resource.qualifications.includes(qualificationCode)) {
        resource.qualifications.push(qualificationCode);
      }
    }
  }

  removeQualificationFromResource(resourceId: string, qualificationCode: string): void {
    console.log('🗑️ Attempting to remove qualification:', { resourceId, qualificationCode });
    console.log('📋 Available resources IDs:', this.resources.map(r => r.id));
    const resource = this.resources.find(r => r.id === resourceId);

    if (!resource) {
      console.error('❌ Resource not found in array:', { resourceId, availableIds: this.resources.map(r => r.id) });
      return;
    }

    if (!resource.qualifications) {
      console.error('❌ Resource has no qualifications array');
      return;
    }

    if (confirm('Are you sure you want to remove this qualification?')) {
      this.resourceService.removeQualification(resourceId, qualificationCode).subscribe({
        next: () => {
          console.log('✅ Qualification removed successfully from API');
          // Remove from array
          if (resource.qualifications && resource.qualifications.includes(qualificationCode)) {
            resource.qualifications = resource.qualifications.filter(q => q !== qualificationCode);
            console.log('✅ Array updated. Remaining qualifications:', resource.qualifications);
          }
        },
        error: (error: any) => {
          console.error('❌ Error removing qualification:', error);
          console.error('Error status:', error?.status);
          console.error('Error message:', error?.error?.message || error?.message);
          alert(`Failed to remove qualification: ${error?.error?.message || error?.message || 'Unknown error'}`);
        }
      });
    }
  }

  openQualificationsModal(resource: Resource): void {
    this.selectedResourceForQuals = resource;
    this.showQualificationsModal = true;
  }

  closeQualificationsModal(): void {
    this.showQualificationsModal = false;
    this.selectedResourceForQuals = null;
  }

  hasQualification(resourceId: string, qualificationCode: string): boolean {
    const resource = this.resources.find(r => r.id === resourceId);
    return resource?.qualifications?.includes(qualificationCode) || false;
  }

  getTypeIcon(type: string): string {
    const iconMap: Record<string, string> = {
      'CRANE': 'fa-anchor',
      'FORKLIFT': 'fa-dolly',
      'TRUCK': 'fa-truck',
      'CONTAINER': 'fa-cube',
      'OTHER': 'fa-cog'
    };
    return iconMap[type] || 'fa-cog';
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
