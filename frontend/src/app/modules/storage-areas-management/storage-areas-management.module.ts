import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService } from '../../services/language.service';
import { StorageAreaService, StorageArea, StorageType, CreateStorageAreaRequest, UpdateStorageAreaRequest } from '../../services/storage-area.service';
import { DockService, DockDto } from '../../services/dock.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Storage Areas Management Module
 * Accessible to: PORT_AUTHORITY
 * Handles storage area registration and updates (US 2.2.3)
 */

@Component({
  selector: 'app-storage-areas-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './storage-areas-management.html',
  styleUrls: ['./storage-areas-management.scss']
})
export class StorageAreasManagementModule implements OnInit {
  storageAreas: StorageArea[] = [];
  filteredAreas: StorageArea[] = [];
  docks: DockDto[] = [];
  isLoading = false;
  showCreateForm = false;
  searchQuery = '';
  editingAreaId: string | null = null;
  editingAreaBackup: StorageArea | null = null;
  expandedDocksId: string | null = null;
  showDocksModal = false;
  selectedAreaForDocks: StorageArea | null = null;

  newStorageArea: Partial<CreateStorageAreaRequest> = {
    type: 'WAREHOUSE',
    name: '',
    location: '',
    maxCapacity: 0,
    currentOccupancy: 0,
    servedDockIds: []
  };

  storageTypes = Object.values(StorageType);

  // Search filters configuration
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Nome', type: 'text', placeholder: 'Pesquisar por nome...' },
    {
      key: 'type',
      label: 'Tipo',
      type: 'select',
      options: [
        { value: 'GENERAL', label: 'Geral' },
        { value: 'REFRIGERATED', label: 'Refrigerado' },
        { value: 'HAZMAT', label: 'Materiais Perigosos' },
        { value: 'CONTAINERS', label: 'Contentores' },
        { value: 'VEHICLES', label: 'Veículos' },
        { value: 'BULK', label: 'A Granel' }
      ]
    },
    { key: 'location', label: 'Localização', type: 'text', placeholder: 'Ex: Pier 1, Section A' }
  ];

  constructor(
    public permissionsService: PermissionsService,
    public languageService: LanguageService,
    private storageAreaService: StorageAreaService,
    private dockService: DockService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('📦 Storage Areas Management - Current role:', this.permissionsService.getUserRole());
    this.loadDocks();
    this.loadStorageAreas();
  }

  loadStorageAreas(): void {
    this.isLoading = true;
    this.storageAreaService.getAllStorageAreas().subscribe({
      next: (areas) => {
        this.storageAreas = areas;
        this.filteredAreas = this.storageAreas;
        this.isLoading = false;
        console.log('✅ Storage areas loaded successfully:', areas);
      },
      error: (error) => {
        console.error('❌ Error loading storage areas:', error);
        this.isLoading = false;
      }
    });
  }

  loadDocks(): void {
    this.dockService.getAllDocks().subscribe({
      next: (docks) => {
        this.docks = docks;
        console.log('✅ Docks loaded successfully:', docks);
      },
      error: (error) => {
        console.error('❌ Error loading docks:', error);
        this.docks = [];
      }
    });
  }

  getDockName(dockId: string): string {
    const dock = this.docks.find(d => d.id === dockId);
    return dock ? dock.name : `Dock ${dockId.substring(0, 8)}...`;
  }

  createStorageArea(): void {
    if (!this.newStorageArea.name || !this.newStorageArea.location || !this.newStorageArea.maxCapacity) {
      alert('Please fill in all required fields');
      return;
    }

    const request: CreateStorageAreaRequest = {
      type: this.newStorageArea.type || 'WAREHOUSE',
      name: this.newStorageArea.name,
      location: this.newStorageArea.location,
      maxCapacity: this.newStorageArea.maxCapacity,
      currentOccupancy: this.newStorageArea.currentOccupancy || 0,
      servedDockIds: this.newStorageArea.servedDockIds || []
    };

    this.storageAreaService.createStorageArea(request).subscribe({
      next: () => {
        console.log('Storage area created successfully');
        this.showCreateForm = false;
        this.resetForm();
        this.loadStorageAreas();
      },
      error: (error) => {
        console.error('Error creating storage area:', error);
        alert('Failed to create storage area. Please try again.');
      }
    });
  }

  filterStorageAreas(): void {
    if (!this.searchQuery.trim()) {
      this.filteredAreas = this.storageAreas;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredAreas = this.storageAreas.filter((area: StorageArea) =>
      area.type?.toLowerCase().includes(query) ||
      area.name?.toLowerCase().includes(query) ||
      area.location?.toLowerCase().includes(query)
    );
  }

  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.filteredAreas = this.storageAreas;
      return;
    }

    const value = result.searchValue.toString().toLowerCase();

    this.filteredAreas = this.storageAreas.filter((area: StorageArea) => {
      switch (result.filterKey) {
        case 'name':
          return area.name?.toLowerCase().includes(value);
        case 'type':
          return area.type === result.searchValue;
        case 'location':
          return area.location?.toLowerCase().includes(value);
        default:
          return true;
      }
    });
  }

  editStorageArea(area: StorageArea): void {
    console.log('🔧 Editing storage area:', area);
    this.editingAreaId = area.id || null;
    this.editingAreaBackup = JSON.parse(JSON.stringify(area));
  }

  saveStorageArea(area: StorageArea): void {
    if (!area.id) return;

    const request: UpdateStorageAreaRequest = {
      name: area.name,
      location: area.location,
      maxCapacity: area.maxCapacity,
      currentOccupancy: area.currentOccupancy,
      servedDockIds: area.servedDockIds || []
    };

    this.storageAreaService.updateStorageArea(area.id, request).subscribe({
      next: (updated) => {
        console.log('✅ Storage area updated successfully:', updated);
        const index = this.storageAreas.findIndex(a => a.id === area.id);
        if (index !== -1) {
          this.storageAreas[index] = updated;
          this.filteredAreas = [...this.storageAreas];
        }
        this.editingAreaId = null;
        this.editingAreaBackup = null;
      },
      error: (error) => {
        console.error('❌ Error updating storage area:', error);
        const errorMsg = error?.error?.message || error?.error?.title || error?.message || 'Unknown error';
        alert(this.t('failedToUpdateStorageArea') + ': ' + errorMsg);
      }
    });
  }

  cancelEdit(): void {
    if (this.editingAreaId && this.editingAreaBackup) {
      const index = this.storageAreas.findIndex(a => a.id === this.editingAreaId);
      if (index !== -1) {
        this.storageAreas[index] = this.editingAreaBackup;
        this.filteredAreas = this.storageAreas;
      }
    }
    this.editingAreaId = null;
    this.editingAreaBackup = null;
  }

  deleteStorageArea(areaId: string, name: string): void {
    if (confirm(`Are you sure you want to delete storage area "${name}"? This action cannot be undone.`)) {
      this.storageAreaService.deleteStorageArea(areaId).subscribe({
        next: () => {
          console.log('Storage area deleted successfully');
          this.loadStorageAreas();
        },
        error: (error) => {
          console.error('Error deleting storage area:', error);
          alert('Failed to delete storage area. Please try again.');
        }
      });
    }
  }

  getOccupancyPercentage(occupancy: number, capacity: number): number {
    if (capacity === 0) return 0;
    return Math.round((occupancy / capacity) * 100);
  }

  getOccupancyClass(percentage: number): string {
    if (percentage >= 90) return 'occupancy-critical';
    if (percentage >= 70) return 'occupancy-high';
    if (percentage >= 40) return 'occupancy-medium';
    return 'occupancy-low';
  }

  getTypeIcon(type: string): string {
    const iconMap: Record<string, string> = {
      'GENERAL': 'fa-warehouse',
      'REFRIGERATED': 'fa-snowflake',
      'HAZMAT': 'fa-exclamation-triangle',
      'CONTAINERS': 'fa-cube',
      'VEHICLES': 'fa-car',
      'BULK': 'fa-oil-can'
    };
    return iconMap[type] || 'fa-warehouse';
  }

  toggleDocksPanel(areaId: string): void {
    this.expandedDocksId = this.expandedDocksId === areaId ? null : areaId;
  }

  openDocksModal(area: StorageArea): void {
    console.log('🔧 openDocksModal called');
    console.log('   - area parameter:', area);
    console.log('   - Before: showDocksModal =', this.showDocksModal);
    console.log('   - Before: selectedAreaForDocks =', this.selectedAreaForDocks);

    if (!area) {
      console.error('❌ No area provided to openDocksModal');
      alert('Error: Cannot open docks modal - invalid storage area');
      return;
    }

    if (!area.id) {
      console.error('❌ Area has no ID:', area);
      alert('Error: Cannot open docks modal - storage area has no ID');
      return;
    }

    // Get the latest version of the area from the array
    const latestArea = this.storageAreas.find(a => a.id === area.id);
    if (!latestArea) {
      console.error('❌ Could not find area in storageAreas array:', area.id);
      this.selectedAreaForDocks = { ...area };
    } else {
      this.selectedAreaForDocks = { ...latestArea };
    }

    // Ensure servedDockIds is initialized
    if (!this.selectedAreaForDocks.servedDockIds) {
      this.selectedAreaForDocks.servedDockIds = [];
      console.log('⚠️ Initialized empty servedDockIds array');
    }

    this.showDocksModal = true;

    console.log('✅ After setting values:');
    console.log('   - showDocksModal =', this.showDocksModal);
    console.log('   - selectedAreaForDocks =', this.selectedAreaForDocks);
    console.log('   - selectedAreaForDocks.name =', this.selectedAreaForDocks.name);
    console.log('   - selectedAreaForDocks.id =', this.selectedAreaForDocks.id);
    console.log('   - selectedAreaForDocks.servedDockIds =', this.selectedAreaForDocks.servedDockIds);
    console.log('   - docks array length =', this.docks.length);

    // Force change detection
    setTimeout(() => {
      console.log('⏰ After timeout - showDocksModal =', this.showDocksModal);
    }, 100);
  }

  closeDocksModal(): void {
    this.showDocksModal = false;
    this.selectedAreaForDocks = null;
    // Refresh the list to ensure UI is in sync
    this.filteredAreas = [...this.storageAreas];
  }

  addDockToStorageArea(areaId: string | undefined, dockId: string | undefined): void {
    if (!areaId || !dockId) return;

    const area = this.storageAreas.find(a => a.id === areaId);
    if (!area) {
      console.error(`❌ Storage area ${areaId} not found`);
      return;
    }

    if (area.servedDockIds?.includes(dockId)) {
      console.log('⚠️ Dock already assigned to this storage area');
      return;
    }

    this.storageAreaService.addDock(areaId, dockId).subscribe({
      next: (updatedArea) => {
        console.log('✅ Dock added successfully to storage area:', updatedArea);

        // Update the local storage area with the backend response
        const index = this.storageAreas.findIndex(a => a.id === areaId);
        if (index !== -1) {
          this.storageAreas[index] = updatedArea;
          this.filteredAreas = [...this.storageAreas];
        }

        // Update the selected area in modal
        if (this.selectedAreaForDocks?.id === areaId) {
          this.selectedAreaForDocks = updatedArea;
        }
      },
      error: (error: any) => {
        console.error('❌ Error adding dock:', error);
        const errorMsg = error?.error?.message || error?.error?.title || error?.message || 'Unknown error';
        alert(this.t('failedToAddDock') + ': ' + errorMsg);
      }
    });
  }

  removeDockFromStorageArea(areaId: string | undefined, dockId: string): void {
    if (!areaId) return;

    const area = this.storageAreas.find(a => a.id === areaId);
    if (!area) {
      console.error(`❌ Storage area ${areaId} not found`);
      return;
    }

    if (!area.servedDockIds?.includes(dockId)) {
      console.log('⚠️ Dock is not assigned to this storage area');
      return;
    }

    if (confirm(this.t('confirmRemoveDock') || 'Are you sure you want to remove this dock?')) {
      this.storageAreaService.removeDock(areaId, dockId).subscribe({
        next: (updatedArea) => {
          console.log('✅ Dock removed successfully from storage area:', updatedArea);

          // Update the local storage area with the backend response
          const index = this.storageAreas.findIndex(a => a.id === areaId);
          if (index !== -1) {
            this.storageAreas[index] = updatedArea;
            this.filteredAreas = [...this.storageAreas];
          }

          // Update the selected area in modal
          if (this.selectedAreaForDocks?.id === areaId) {
            this.selectedAreaForDocks = updatedArea;
          }
        },
        error: (error: any) => {
          console.error('❌ Error removing dock:', error);
          const errorMsg = error?.error?.message || error?.error?.title || error?.message || 'Unknown error';
          alert(this.t('failedToRemoveDock') + ': ' + errorMsg);
        }
      });
    }
  }

  hasDock(areaId: string | undefined, dockId: string | undefined): boolean {
    if (!areaId || !dockId) return false;
    const area = this.storageAreas.find(a => a.id === areaId);
    return area?.servedDockIds?.includes(dockId) || false;
  }

  resetForm(): void {
    this.newStorageArea = {
      type: 'WAREHOUSE',
      name: '',
      location: '',
      maxCapacity: 0,
      currentOccupancy: 0,
      servedDockIds: []
    };
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
