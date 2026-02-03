import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import {
  VesselTypeDTO,
  VesselTypeEditDTO,
  CategoryType
} from '../../models/vessel-type.model';
import { VesselTypeService } from '../../services/vessel-type.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-vessel-type-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './vessel-type-management.html',
  styleUrls: ['./vessel-type-management.scss']
})
export class VesselTypeManagementModule implements OnInit {

  vesselTypes: VesselTypeDTO[] = [];
  isLoading = false;

  // Search filters configuration for SearchBarComponent
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Pesquisar por nome...' },
    {
      key: 'category',
      label: 'Category',
      type: 'select',
      options: [
        { value: 'FeederVessels', label: 'Feeder Vessels' },
        { value: 'PanamaxVessels', label: 'Panamax Vessels' },
        { value: 'PostPanamaxVessels', label: 'Post-Panamax Vessels' },
        { value: 'NewPanamaxVessels', label: 'New Panamax Vessels' },
        { value: 'UltraLargeContainerVessels', label: 'Ultra Large Container Vessels' }
      ]
    }
  ];

  /** CREATE FORM */
  showCreateForm = false;
  newVesselType: VesselTypeEditDTO = {
    name: '',
    description: '',
    capacityValue: 0,
    category: CategoryType.FeederVessels,
    maxRows: 0,
    maxBays: 0,
    maxTiers: 0
  };

  /** EDIT FORM */
  isEditing = false;
  editingVesselType: VesselTypeEditDTO & { uniqueIdentifier?: string } = {};

  /** ENUM ARRAY FOR DROPDOWN */
  categoryTypes = Object.values(CategoryType);

  constructor(
    public permissionsService: PermissionsService,
    private vesselTypeService: VesselTypeService,
    public languageService: LanguageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    this.loadVesselTypes();
  }

  /** LOAD ALL */
  async loadVesselTypes(): Promise<void> {
    this.isLoading = true;
    this.cdr.detectChanges(); // Trigger change detection for loading state
    try {
      this.vesselTypes = await this.vesselTypeService.getAllVesselTypes();
    } catch (err) {
      console.error('Error loading vessel types:', err);
      alert('Failed to load vessel types. Please try again.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges(); // Trigger change detection for loaded state
    }
  }

  /** SEARCH */
  async onSearchChange(result: SearchResult): Promise<void> {
    if (!result.searchValue) {
      await this.loadVesselTypes();
      return;
    }

    this.isLoading = true;
    try {
      let name: string | undefined;
      let category: string | undefined;

      switch (result.filterKey) {
        case 'name':
          name = result.searchValue;
          break;
        case 'category':
          category = result.searchValue;
          break;
      }

      this.vesselTypes = await this.vesselTypeService.searchVesselTypes(name, category);
    } catch (error) {
      console.error('Error searching vessel types:', error);
      this.vesselTypes = [];
    } finally {
      this.isLoading = false;
    }
  }

  /** CREATE */
  async createVesselType(): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can create vessel types');
      return;
    }

    try {
      await this.vesselTypeService.createVesselType(this.newVesselType as VesselTypeDTO);
      this.resetForm();
      this.showCreateForm = false;
      await this.loadVesselTypes();
      alert('Vessel type created successfully!');
    } catch (err: any) {
      console.error('Error creating vessel type:', err);
      alert(err?.message || 'Failed to create vessel type. Please try again.');
    }
  }

  resetForm(): void {
    this.newVesselType = {
      name: '',
      description: '',
      capacityValue: 0,
      category: CategoryType.FeederVessels,
      maxRows: 0,
      maxBays: 0,
      maxTiers: 0
    };
  }

  /** START EDITING */
  startEditing(v: VesselTypeDTO): void {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can update vessel types');
      return;
    }

    this.isEditing = true;
    this.showCreateForm = false;

    this.editingVesselType = { ...v };
  }

  /** SAVE EDIT */
  async saveEdit(): Promise<void> {
    if (!this.editingVesselType.uniqueIdentifier) return;

    try {
      await this.vesselTypeService.updateVesselType(
        this.editingVesselType.uniqueIdentifier,
        this.editingVesselType
      );
      this.isEditing = false;
      this.editingVesselType = {};
      await this.loadVesselTypes();
      alert('Vessel type updated successfully!');
    } catch (err: any) {
      console.error('Error updating vessel type:', err);
      alert(err?.message || 'Failed to update vessel type. Please try again.');
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingVesselType = {};
  }

  /** DELETE */
  async deleteVesselType(id: string): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can delete vessel types');
      return;
    }

    if (!confirm('Are you sure you want to delete this vessel type?')) return;

    try {
      await this.vesselTypeService.deleteVesselType(id);
      await this.loadVesselTypes();
      alert('Vessel type deleted successfully!');
    } catch (err) {
      console.error('Error deleting vessel type:', err);
      alert('Failed to delete vessel type. Please try again.');
    }
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
