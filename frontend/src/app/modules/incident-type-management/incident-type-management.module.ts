import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import {
  IncidentTypeDTO,
  IncidentTypeEditDTO,
  SeverityType
} from '../../models/incident-type.model';
import { IncidentTypeService } from '../../services/incident-type.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-incident-type-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './incident-type-management.html',
  styleUrls: ['./incident-type-management.scss']
})
export class IncidentTypeManagementModule implements OnInit {

  incidentTypes: IncidentTypeDTO[] = [];
  isLoading = false;

  // Search filters configuration for SearchBarComponent
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Name', type: 'text', placeholder: 'Search by name...' },
    {
      key: 'severity',
      label: 'Severity',
      type: 'select',
      options: [
        { value: 'Minor', label: 'Minor' },
        { value: 'Major', label: 'Major' },
        { value: 'Critical', label: 'Critical' }
      ]
    }
  ];

  /** CREATE FORM */
  showCreateForm = false;
  newIncidentType: IncidentTypeEditDTO = {
    code: '',
    name: '',
    description: '',
    severity: '' as any, // Empty to force selection
    parentTypeId: undefined
  };

  /** EDIT FORM */
  isEditing = false;
  editingIncidentType: IncidentTypeEditDTO & { id?: string } = {};

  /** ENUM ARRAY FOR DROPDOWN */
  severityTypes = Object.values(SeverityType);

  constructor(
    public permissionsService: PermissionsService,
    private incidentTypeService: IncidentTypeService,
    public languageService: LanguageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    this.loadIncidentTypes();
  }

  /** LOAD NEXT CODE */
  async loadNextCode(): Promise<void> {
    try {
      this.newIncidentType.code = await this.incidentTypeService.getNextCode();
    } catch (err) {
      console.error('Error loading next code:', err);
      // Fallback to manual entry
      this.newIncidentType.code = '';
    }
  }

  /** LOAD ALL */
  async loadIncidentTypes(): Promise<void> {
    this.isLoading = true;
    this.cdr.detectChanges(); // Trigger change detection for loading state
    try {
      this.incidentTypes = await this.incidentTypeService.getAllIncidentTypes();
    } catch (err) {
      console.error('Error loading incident types:', err);
      alert('Failed to load incident types. Please try again.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges(); // Trigger change detection for loaded state
    }
  }

  /** SEARCH */
  async onSearchChange(result: SearchResult): Promise<void> {
    if (!result.searchValue) {
      await this.loadIncidentTypes();
      return;
    }

    this.isLoading = true;
    try {
      let name: string | undefined;
      let severity: string | undefined;

      switch (result.filterKey) {
        case 'name':
          name = result.searchValue;
          break;
        case 'severity':
          severity = result.searchValue;
          break;
      }

      this.incidentTypes = await this.incidentTypeService.searchIncidentTypes(name, severity);
    } catch (error) {
      console.error('Error searching incident types:', error);
      this.incidentTypes = [];
    } finally {
      this.isLoading = false;
    }
  }

  /** CREATE */
  async createIncidentType(): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can create incident types');
      return;
    }

    try {
      await this.incidentTypeService.createIncidentType(this.newIncidentType as IncidentTypeDTO);
      this.resetForm();
      this.showCreateForm = false;
      await this.loadIncidentTypes();
      alert('Incident type created successfully!');
    } catch (err: any) {
      console.error('Error creating incident type:', err);
      alert(err?.message || 'Failed to create incident type. Please try again.');
    }
  }

  resetForm(): void {
    this.newIncidentType = {
      code: '',
      name: '',
      description: '',
      severity: '' as any, // Empty to force selection
      parentTypeId: undefined
    };
  }

  /** START EDITING */
  startEditing(v: IncidentTypeDTO): void {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can update incident types');
      return;
    }

    this.isEditing = true;
    this.showCreateForm = false;

    this.editingIncidentType = { ...v };
  }

  /** SAVE EDIT */
  async saveEdit(): Promise<void> {
    if (!this.editingIncidentType.id) return;

    try {
      await this.incidentTypeService.updateIncidentType(
        this.editingIncidentType.id,
        this.editingIncidentType
      );
      this.isEditing = false;
      this.editingIncidentType = {};
      await this.loadIncidentTypes();
      alert('Incident type updated successfully!');
    } catch (err: any) {
      console.error('Error updating incident type:', err);
      alert(err?.message || 'Failed to update incident type. Please try again.');
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIncidentType = {};
  }

  /** DELETE */
  async deleteIncidentType(id: string): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can delete incident types');
      return;
    }

    if (!confirm('Are you sure you want to delete this incident type?')) return;

    try {
      await this.incidentTypeService.deleteIncidentType(id);
      await this.loadIncidentTypes();
      alert('Incident type deleted successfully!');
    } catch (err) {
      console.error('Error deleting incident type:', err);
      alert('Failed to delete incident type. Please try again.');
    }
  }

  /** GET AVAILABLE PARENT TYPES (for editing) - excludes current type and its children */
  getAvailableParentTypes(): IncidentTypeDTO[] {
    if (!this.isEditing || !this.editingIncidentType.id) {
      return this.incidentTypes;
    }

    const currentId = this.editingIncidentType.id;

    // Find all children of the current incident type
    const childrenIds = this.incidentTypes
      .filter(t => t.parentTypeId === currentId)
      .map(t => t.id);

    // Filter out: current type + its direct children
    return this.incidentTypes.filter(t =>
      t.id !== currentId && !childrenIds.includes(t.id)
    );
  }

  /** GET PARENT TYPE NAME */
  getParentTypeName(parentTypeId?: string): string {
    if (!parentTypeId) return 'Root Level';
    const parent = this.incidentTypes.find(t => t.id === parentTypeId);
    return parent ? parent.name : 'Unknown';
  }

  /** GET SEVERITY BADGE CLASS */
  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'Critical': return 'severity-critical';
      case 'Major': return 'severity-major';
      case 'Minor': return 'severity-minor';
      default: return '';
    }
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}

