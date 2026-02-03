import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { DockService, DockDto } from '../../services/dock.service';
import { ResourceManagementService, Resource } from '../../services/resource-management.service';
import { StorageAreaService, StorageArea } from '../../services/storage-area.service';
import { VesselTypeService } from '../../services/vessel-type.service';
import { VesselTypeDTO } from '../../models/vessel-type.model';
import { LanguageService } from '../../services/language.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Docks Management Module
 * Accessible to: PORT_AUTHORITY
 * Handles dock registration and management with resource assignment
 */

@Component({
  selector: 'app-docks-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './docks-management.html',
  styleUrls: ['./docks-management.scss']
})
export class DocksManagementModule implements OnInit {
  docks: DockDto[] = [];
  filteredDocks: DockDto[] = [];
  resources: Resource[] = [];
  storageAreas: StorageArea[] = [];
  vesselTypes: VesselTypeDTO[] = [];
  isLoading = false;
  isInitialLoad = true;
  showCreateForm = false;
  searchQuery = '';
  editingDockId: string | null = null;
  editingDockBackup: DockDto | null = null;
  showResourcesModal = false;
  selectedDockForResources: DockDto | null = null;
  showStorageAreasModal = false;
  selectedDockForStorageAreas: DockDto | null = null;

  newDock: Partial<DockDto> = {
    name: '',
    dockside: 'NORTH',
    location: 0,
    length: 0,
    depth: 0,
    maxTeu: 0,
    maxDraft: 0,
    resourceIds: [],
    allowedVesselTypeIds: []
  };

  docksides = ['NORTH', 'SOUTH', 'EAST', 'WEST'];

  // Search filters configuration - will be populated dynamically with vessel types
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Nome', type: 'text', placeholder: 'Pesquisar por nome...' },
    { key: 'location', label: 'Localização', type: 'text', placeholder: 'Ex: 1, 2, 3...' },
    {
      key: 'dockside',
      label: 'Lado',
      type: 'select',
      options: [
        { value: 'NORTH', label: 'Norte' },
        { value: 'SOUTH', label: 'Sul' },
        { value: 'EAST', label: 'Este' },
        { value: 'WEST', label: 'Oeste' }
      ]
    },
    {
      key: 'vesselType',
      label: 'Tipo de Navio',
      type: 'select',
      options: [] // Will be populated in ngOnInit
    }
  ];

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private dockService: DockService,
    private resourceService: ResourceManagementService,
    private storageAreaService: StorageAreaService,
    private vesselTypeService: VesselTypeService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('⚓ Docks Management - Current role:', this.permissionsService.getUserRole());
    this.loadVesselTypes();
    this.loadDocks();
    this.loadResources();
    this.loadStorageAreas();
  }

  async loadVesselTypes(): Promise<void> {
    try {
      const types = await this.vesselTypeService.getAllVesselTypes();
      this.vesselTypes = types;
      // Update vessel type filter options
      const vesselTypeFilter = this.searchFilters.find(f => f.key === 'vesselType');
      if (vesselTypeFilter && vesselTypeFilter.options) {
        vesselTypeFilter.options = types.map(vt => ({
          value: vt.name || '',
          label: vt.name || ''
        }));
      }
      console.log('✅ Vessel types loaded successfully:', types);
    } catch (error) {
      console.error('❌ Error loading vessel types:', error);
    }
  }

  loadDocks(): void {
    this.isLoading = true;
    this.dockService.getAllDocks().subscribe({
      next: (docks) => {
        this.docks = docks;
        this.filteredDocks = this.docks;
        this.isLoading = false;
        this.isInitialLoad = false;
        console.log('✅ Docks loaded successfully:', docks);
      },
      error: (error) => {
        console.error('❌ Error loading docks:', error);
        this.isLoading = false;
        this.isInitialLoad = false;
      }
    });
  }

  loadResources(): void {
    this.resourceService.getAllResources().subscribe({
      next: (resources) => {
        this.resources = resources;
        console.log('✅ Resources loaded successfully:', resources);
      },
      error: (error) => {
        console.error('❌ Error loading resources:', error);
        this.resources = [];
      }
    });
  }

  loadStorageAreas(): void {
    this.storageAreaService.getAllStorageAreas().subscribe({
      next: (areas) => {
        this.storageAreas = areas;
        console.log('✅ Storage areas loaded successfully:', areas);
      },
      error: (error) => {
        console.error('❌ Error loading storage areas:', error);
        this.storageAreas = [];
      }
    });
  }

  onSearchChange(result: SearchResult): void {
    const { filterKey, searchValue } = result;

    if (!searchValue) {
      this.filteredDocks = this.docks;
      return;
    }

    // Build search params
    const params: any = {};
    params[filterKey] = searchValue;

    this.dockService.searchDocks(params.name, params.vesselType, params.location || params.dockside).subscribe({
      next: (results) => {
        this.filteredDocks = results;
        console.log(`🔍 Search results for ${filterKey}="${searchValue}":`, results.length);
      },
      error: (error) => {
        console.error('❌ Search error:', error);
        this.filteredDocks = [];
      }
    });
  }

  createDock(): void {
    if (!this.newDock.name || !this.newDock.dockside || this.newDock.location === undefined ||
        this.newDock.maxTeu === undefined || this.newDock.maxDraft === undefined) {
      alert(this.t('fillAllRequiredFields'));
      return;
    }

    const dockToCreate: DockDto = {
      name: this.newDock.name,
      dockside: this.newDock.dockside,
      location: this.newDock.location,
      length: this.newDock.length || 0,
      depth: this.newDock.depth || 0,
      maxTeu: this.newDock.maxTeu,
      maxDraft: this.newDock.maxDraft,
      resourceIds: this.newDock.resourceIds || [],
      allowedVesselTypeIds: this.newDock.allowedVesselTypeIds || []
    };

    this.dockService.createDock(dockToCreate).subscribe({
      next: (created) => {
        console.log('✅ Dock created successfully:', created);
        this.docks.push(created);
        this.filteredDocks = this.docks;
        this.showCreateForm = false;
        this.resetForm();
      },
      error: (error) => {
        console.error('❌ Error creating dock:', error);
        alert(this.t('failedToCreateDock') + ': ' + (error?.error?.message || error?.message || 'Unknown error'));
      }
    });
  }

  editDock(dock: DockDto): void {
    this.editingDockId = dock.id!;
    this.editingDockBackup = JSON.parse(JSON.stringify(dock));
  }

  saveDock(dock: DockDto): void {
    if (!dock.id) return;

    this.dockService.updateDock(dock.id, dock).subscribe({
      next: (updated) => {
        console.log('✅ Dock updated successfully:', updated);
        const index = this.docks.findIndex(d => d.id === dock.id);
        if (index !== -1) {
          this.docks[index] = updated;
          this.filteredDocks = this.docks;
        }
        this.editingDockId = null;
        this.editingDockBackup = null;
      },
      error: (error) => {
        console.error('❌ Error updating dock:', error);
        alert(this.t('failedToUpdateDock') + ': ' + (error?.error?.message || error?.message || 'Unknown error'));
      }
    });
  }

  cancelEdit(): void {
    if (this.editingDockId && this.editingDockBackup) {
      const index = this.docks.findIndex(d => d.id === this.editingDockId);
      if (index !== -1) {
        this.docks[index] = this.editingDockBackup;
        this.filteredDocks = this.docks;
      }
    }
    this.editingDockId = null;
    this.editingDockBackup = null;
  }

  deleteDock(dock: DockDto): void {
    if (!dock.id) return;

    if (confirm(this.t('confirmDeleteDock') || `Are you sure you want to delete dock "${dock.name}"?`)) {
      this.dockService.deleteDock(dock.id).subscribe({
        next: () => {
          console.log('✅ Dock deleted successfully');
          this.docks = this.docks.filter(d => d.id !== dock.id);
          this.filteredDocks = this.docks;
        },
        error: (error) => {
          console.error('❌ Error deleting dock:', error);
          alert(this.t('failedToDeleteDock') + ': ' + (error?.error?.message || error?.message || 'Unknown error'));
        }
      });
    }
  }

  addResourceToDock(dockId: string, resourceId: string): void {
    const dock = this.docks.find(d => d.id === dockId);
    if (!dock) {
      console.error(`❌ Dock ${dockId} not found`);
      return;
    }

    if (!dock.resourceIds) {
      dock.resourceIds = [];
    }

    if (!dock.resourceIds.includes(resourceId)) {
      this.dockService.addResource(dockId, resourceId).subscribe({
        next: (updatedDock) => {
          console.log('✅ Resource added successfully to dock');
          // Update local array
          if (dock.resourceIds && !dock.resourceIds.includes(resourceId)) {
            dock.resourceIds.push(resourceId);
          }
        },
        error: (error: any) => {
          console.error('❌ Error adding resource:', error);
          alert(`Failed to add resource: ${error?.error?.message || error?.message || 'Unknown error'}`);
        }
      });
    }
  }

  removeResourceFromDock(dockId: string, resourceId: string): void {
    const dock = this.docks.find(d => d.id === dockId);
    if (!dock) {
      console.error(`❌ Dock ${dockId} not found`);
      return;
    }

    if (!dock.resourceIds) {
      console.error('❌ Dock has no resources array');
      return;
    }

    if (confirm(this.t('confirmRemoveResource') || 'Are you sure you want to remove this resource?')) {
      this.dockService.removeResource(dockId, resourceId).subscribe({
        next: () => {
          console.log('✅ Resource removed successfully from dock');
          // Remove from local array
          if (dock.resourceIds && dock.resourceIds.includes(resourceId)) {
            dock.resourceIds = dock.resourceIds.filter(id => id !== resourceId);
            console.log('✅ Array updated. Remaining resources:', dock.resourceIds);
          }
        },
        error: (error: any) => {
          console.error('❌ Error removing resource:', error);
          alert(`Failed to remove resource: ${error?.error?.message || error?.message || 'Unknown error'}`);
        }
      });
    }
  }

  openResourcesModal(dock: DockDto): void {
    this.selectedDockForResources = dock;
    this.showResourcesModal = true;
  }

  closeResourcesModal(): void {
    this.showResourcesModal = false;
    this.selectedDockForResources = null;
  }

  hasResource(dockId: string, resourceId: string): boolean {
    const dock = this.docks.find(d => d.id === dockId);
    return dock?.resourceIds?.includes(resourceId) || false;
  }

  getResourceDescription(resourceId: string): string {
    const resource = this.resources.find(r => r.id === resourceId);
    return resource ? resource.description : `Resource ${resourceId.substring(0, 8)}...`;
  }

  // Storage Area Management Methods
  addStorageAreaToDock(dockId: string, storageAreaId: string): void {
    const dock = this.docks.find(d => d.id === dockId);
    if (!dock) {
      console.error(`❌ Dock ${dockId} not found`);
      return;
    }

    if (!dock.storageAreaIds) {
      dock.storageAreaIds = [];
    }

    if (!dock.storageAreaIds.includes(storageAreaId)) {
      this.dockService.addStorageArea(dockId, storageAreaId).subscribe({
        next: (updatedDock) => {
          console.log('✅ Storage area added successfully to dock');
          // Update local array
          if (dock.storageAreaIds && !dock.storageAreaIds.includes(storageAreaId)) {
            dock.storageAreaIds.push(storageAreaId);
          }
        },
        error: (error: any) => {
          console.error('❌ Error adding storage area:', error);
          alert(`Failed to add storage area: ${error?.error?.message || error?.message || 'Unknown error'}`);
        }
      });
    }
  }

  removeStorageAreaFromDock(dockId: string, storageAreaId: string): void {
    const dock = this.docks.find(d => d.id === dockId);
    if (!dock) {
      console.error(`❌ Dock ${dockId} not found`);
      return;
    }

    if (!dock.storageAreaIds) {
      console.error('❌ Dock has no storage areas array');
      return;
    }

    if (confirm(this.t('confirmRemoveStorageArea') || 'Are you sure you want to remove this storage area?')) {
      this.dockService.removeStorageArea(dockId, storageAreaId).subscribe({
        next: () => {
          console.log('✅ Storage area removed successfully from dock');
          // Remove from local array
          if (dock.storageAreaIds && dock.storageAreaIds.includes(storageAreaId)) {
            dock.storageAreaIds = dock.storageAreaIds.filter(id => id !== storageAreaId);
            console.log('✅ Array updated. Remaining storage areas:', dock.storageAreaIds);
          }
        },
        error: (error: any) => {
          console.error('❌ Error removing storage area:', error);
          alert(`Failed to remove storage area: ${error?.error?.message || error?.message || 'Unknown error'}`);
        }
      });
    }
  }

  openStorageAreasModal(dock: DockDto): void {
    this.selectedDockForStorageAreas = dock;
    this.showStorageAreasModal = true;
  }

  closeStorageAreasModal(): void {
    this.showStorageAreasModal = false;
    this.selectedDockForStorageAreas = null;
  }

  hasStorageArea(dockId: string, storageAreaId: string): boolean {
    const dock = this.docks.find(d => d.id === dockId);
    return dock?.storageAreaIds?.includes(storageAreaId) || false;
  }

  getStorageAreaName(storageAreaId: string): string {
    const area = this.storageAreas.find(a => a.id === storageAreaId);
    return area ? area.name : `Storage ${storageAreaId.substring(0, 8)}...`;
  }

  getDocksideIcon(dockside: string): string {
    const iconMap: Record<string, string> = {
      'NORTH': 'fa-arrow-up',
      'SOUTH': 'fa-arrow-down',
      'EAST': 'fa-arrow-right',
      'WEST': 'fa-arrow-left'
    };
    return iconMap[dockside] || 'fa-anchor';
  }

  resetForm(): void {
    this.newDock = {
      name: '',
      dockside: 'NORTH',
      location: 0,
      length: 0,
      depth: 0,
      maxTeu: 0,
      maxDraft: 0,
      resourceIds: [],
      allowedVesselTypeIds: []
    };
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
