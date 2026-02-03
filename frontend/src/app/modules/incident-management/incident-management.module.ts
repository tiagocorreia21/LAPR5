import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import {
  IncidentDTO,
  IncidentEditDTO,
  IncidentSeverity,
  IncidentStatus
} from '../../models/incident.model';
import { IncidentService } from '../../services/incident.service';
import { IncidentTypeService } from '../../services/incident-type.service';
import { IncidentTypeDTO } from '../../models/incident-type.model';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';
import { LanguageService } from '../../services/language.service';

@Component({
  selector: 'app-incident-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './incident-management.html',
  styleUrls: ['./incident-management.scss']
})
export class IncidentManagementModule implements OnInit {

  incidents: IncidentDTO[] = [];
  incidentTypes: IncidentTypeDTO[] = [];
  isLoading = false;

  // Search filters configuration for SearchBarComponent
  searchFilters: SearchFilter[] = [
    { key: 'identifier', label: 'Identifier', type: 'text', placeholder: 'Search by identifier...' },
    {
      key: 'severity',
      label: 'Severity',
      type: 'select',
      options: [
        { value: 'Minor', label: 'Minor' },
        { value: 'Major', label: 'Major' },
        { value: 'Critical', label: 'Critical' }
      ]
    },
    {
      key: 'status',
      label: 'Status',
      type: 'select',
      options: [
        { value: 'ACTIVE', label: 'Active' },
        { value: 'RESOLVED', label: 'Resolved' }
      ]
    },
    { key: 'vve', label: 'VVE', type: 'text', placeholder: 'Search by VVE identifier...' }
  ];

  /** CREATE FORM */
  showCreateForm = false;
  newIncident: IncidentEditDTO & { identifier?: string } = {
    identifier: '',
    incidentTypeId: '',
    startTime: new Date().toISOString().slice(0, 16),
    endTime: undefined,
    severity: '' as any, // Empty to force selection
    description: '',
    responsibleUserId: 'operator-001',
    status: '' as any, // Empty to force selection
    affectedVVEs: [],
    affectsAllOngoing: false,
    affectsUpcoming: false
  };

  /** EDIT FORM */
  isEditing = false;
  editingIncident: IncidentEditDTO & { id?: string; identifier?: string } = {};

  /** VIEW DETAILS */
  viewingIncident: IncidentDTO | null = null;

  /** VVE MANAGEMENT */
  newVVEIdentifier = '';

  /** SEVERITY AND STATUS ARRAYS */
  severityTypes: IncidentSeverity[] = ['Minor', 'Major', 'Critical'];
  statusTypes: IncidentStatus[] = ['ACTIVE', 'RESOLVED'];

  constructor(
    public permissionsService: PermissionsService,
    private incidentService: IncidentService,
    private incidentTypeService: IncidentTypeService,
    public languageService: LanguageService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    this.loadIncidents();
    this.loadIncidentTypes();
  }

  /** LOAD NEXT IDENTIFIER */
  async loadNextIdentifier(): Promise<void> {
    try {
      this.newIncident.identifier = await this.incidentService.getNextIdentifier();
    } catch (err) {
      console.error('Error loading next identifier:', err);
      // Fallback to manual entry
      this.newIncident.identifier = '';
    }
  }

  /** LOAD ALL */
  async loadIncidents(): Promise<void> {
    this.isLoading = true;
    this.cdr.detectChanges();
    try {
      this.incidents = await this.incidentService.getAllIncidents();
    } catch (err) {
      console.error('Error loading incidents:', err);
      alert('Failed to load incidents. Please try again.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async loadActiveIncidents(): Promise<void> {
    this.isLoading = true;
    this.cdr.detectChanges();
    try {
      this.incidents = await this.incidentService.getActiveIncidents();
    } catch (err) {
      console.error('Error loading active incidents:', err);
      alert('Failed to load active incidents. Please try again.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async loadResolvedIncidents(): Promise<void> {
    this.isLoading = true;
    this.cdr.detectChanges();
    try {
      this.incidents = await this.incidentService.getResolvedIncidents();
    } catch (err) {
      console.error('Error loading resolved incidents:', err);
      alert('Failed to load resolved incidents. Please try again.');
    } finally {
      this.isLoading = false;
      this.cdr.detectChanges();
    }
  }

  async loadIncidentTypes(): Promise<void> {
    try {
      this.incidentTypes = await this.incidentTypeService.getAllIncidentTypes();
    } catch (err) {
      console.error('Error loading incident types:', err);
    }
  }

  /** SEARCH */
  async onSearchChange(result: SearchResult): Promise<void> {
    if (!result.searchValue) {
      await this.loadIncidents();
      return;
    }

    this.isLoading = true;
    try {
      let severity: string | undefined;
      let status: string | undefined;
      let vveIdentifier: string | undefined;

      switch (result.filterKey) {
        case 'severity':
          severity = result.searchValue;
          break;
        case 'status':
          status = result.searchValue;
          break;
        case 'vve':
          vveIdentifier = result.searchValue;
          break;
        case 'identifier':
          // Search by identifier - filter locally for now
          this.incidents = this.incidents.filter(i =>
            i.identifier.toLowerCase().includes(result.searchValue.toLowerCase())
          );
          this.isLoading = false;
          return;
      }

      this.incidents = await this.incidentService.searchIncidents(severity, status, vveIdentifier);
    } catch (error) {
      console.error('Error searching incidents:', error);
      this.incidents = [];
    } finally {
      this.isLoading = false;
    }
  }

  /** CREATE */
  async createIncident(): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'LOGISTICS_OPERATOR' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only Admin, Logistics Operators, and Port Authority can create incidents');
      return;
    }

    // Validate description is not empty
    if (!this.newIncident.description || this.newIncident.description.trim() === '') {
      alert('Description is required');
      return;
    }

    try {
      // Prepare data according to backend validation
      const incidentData = {
        identifier: this.newIncident.identifier,
        incidentTypeId: this.newIncident.incidentTypeId,
        startTime: this.newIncident.startTime,
        severity: this.newIncident.severity,
        description: this.newIncident.description.trim(),
        responsibleUserId: this.newIncident.responsibleUserId,
        affectedVVEs: this.newIncident.affectedVVEs || [],
        affectsAllOngoing: this.newIncident.affectsAllOngoing || false,
        affectsUpcoming: this.newIncident.affectsUpcoming || false
      };

      await this.incidentService.createIncident(incidentData as IncidentDTO);
      this.resetForm();
      this.showCreateForm = false;
      await this.loadIncidents();
      alert('Incident created successfully!');
    } catch (err: any) {
      console.error('Error creating incident:', err);
      alert(err?.error?.message || 'Failed to create incident. Please try again.');
    }
  }

  resetForm(): void {
    this.newIncident = {
      identifier: '',
      incidentTypeId: '',
      startTime: new Date().toISOString().slice(0, 16),
      endTime: undefined,
      severity: '' as any, // Empty to force selection
      description: '',
      responsibleUserId: 'operator-001',
      status: '' as any, // Empty to force selection
      affectedVVEs: [],
      affectsAllOngoing: false,
      affectsUpcoming: false
    };
  }

  /** START EDITING */
  startEditing(incident: IncidentDTO): void {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'LOGISTICS_OPERATOR' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only Admin, Logistics Operators, and Port Authority can update incidents');
      return;
    }

    this.isEditing = true;
    this.showCreateForm = false;
    this.viewingIncident = null;

    this.editingIncident = {
      ...incident,
      startTime: incident.startTime ? new Date(incident.startTime).toISOString().slice(0, 16) : undefined,
      endTime: incident.endTime ? new Date(incident.endTime).toISOString().slice(0, 16) : undefined
    };
  }

  /** SAVE EDIT */
  async saveEdit(): Promise<void> {
    if (!this.editingIncident.identifier) return;

    // Validate description is not empty
    if (!this.editingIncident.description || this.editingIncident.description.trim() === '') {
      alert('Description is required');
      return;
    }

    try {
      // Prepare data according to backend validation (only allowed fields)
      const updateData: IncidentEditDTO = {
        identifier: this.editingIncident.identifier,
        incidentTypeId: this.editingIncident.incidentTypeId,
        severity: this.editingIncident.severity,
        description: this.editingIncident.description.trim(),
        affectsAllOngoing: this.editingIncident.affectsAllOngoing,
        affectsUpcoming: this.editingIncident.affectsUpcoming
      };

      await this.incidentService.updateIncident(
        this.editingIncident.identifier,
        updateData
      );
      this.isEditing = false;
      this.editingIncident = {};
      await this.loadIncidents();
      alert('Incident updated successfully!');
    } catch (err: any) {
      console.error('Error updating incident:', err);
      alert(err?.error?.message || 'Failed to update incident. Please try again.');
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingIncident = {};
  }

  /** VIEW DETAILS */
  viewDetails(incident: IncidentDTO): void {
    this.viewingIncident = incident;
    this.isEditing = false;
    this.showCreateForm = false;
  }

  closeDetails(): void {
    this.viewingIncident = null;
  }

  /** RESOLVE INCIDENT */
  async resolveIncident(incident: IncidentDTO): Promise<void> {
    if (!confirm('Mark this incident as resolved?')) return;

    try {
      await this.incidentService.resolveIncident(incident.identifier);
      await this.loadIncidents();
      alert('Incident resolved successfully!');
    } catch (err: any) {
      console.error('Error resolving incident:', err);
      alert(err?.error?.message || 'Failed to resolve incident. Please try again.');
    }
  }

  /** REOPEN INCIDENT */
  async reopenIncident(incident: IncidentDTO): Promise<void> {
    if (!confirm('Reopen this incident?')) return;

    try {
      await this.incidentService.reopenIncident(incident.identifier);
      await this.loadIncidents();
      alert('Incident reopened successfully!');
    } catch (err: any) {
      console.error('Error reopening incident:', err);
      alert(err?.error?.message || 'Failed to reopen incident. Please try again.');
    }
  }

  /** ADD VVE TO INCIDENT */
  async addVVEToIncident(incident: IncidentDTO): Promise<void> {
    if (!this.newVVEIdentifier.trim()) {
      alert('Please enter a VVE identifier');
      return;
    }

    try {
      await this.incidentService.addVVEToIncident(incident.identifier, this.newVVEIdentifier);
      this.newVVEIdentifier = '';
      await this.loadIncidents();
      if (this.viewingIncident && this.viewingIncident.identifier === incident.identifier) {
        this.viewingIncident = this.incidents.find(i => i.identifier === incident.identifier) || null;
      }
      alert('VVE added to incident successfully!');
    } catch (err: any) {
      console.error('Error adding VVE to incident:', err);
      alert(err?.error?.message || 'Failed to add VVE to incident. Please try again.');
    }
  }

  /** REMOVE VVE FROM INCIDENT */
  async removeVVEFromIncident(incident: IncidentDTO, vveIdentifier: string): Promise<void> {
    if (!confirm(`Remove VVE ${vveIdentifier} from this incident?`)) return;

    try {
      await this.incidentService.removeVVEFromIncident(incident.identifier, vveIdentifier);
      await this.loadIncidents();
      if (this.viewingIncident && this.viewingIncident.identifier === incident.identifier) {
        this.viewingIncident = this.incidents.find(i => i.identifier === incident.identifier) || null;
      }
      alert('VVE removed from incident successfully!');
    } catch (err: any) {
      console.error('Error removing VVE from incident:', err);
      alert(err?.error?.message || 'Failed to remove VVE from incident. Please try again.');
    }
  }

  /** DELETE */
  async deleteIncident(identifier: string): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'LOGISTICS_OPERATOR' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only Admin, Logistics Operators, and Port Authority can delete incidents');
      return;
    }

    if (!confirm('Are you sure you want to delete this incident?')) return;

    try {
      await this.incidentService.deleteIncident(identifier);
      await this.loadIncidents();
      if (this.viewingIncident && this.viewingIncident.identifier === identifier) {
        this.viewingIncident = null;
      }
      alert('Incident deleted successfully!');
    } catch (err: any) {
      console.error('Error deleting incident:', err);
      alert(err?.error?.message || 'Failed to delete incident. Please try again.');
    }
  }

  /** HELPER METHODS */
  getStatusClass(status: string): string {
    return status === 'ACTIVE' ? 'status-active' : 'status-resolved';
  }

  getSeverityClass(severity: string): string {
    switch (severity) {
      case 'Critical': return 'severity-critical';
      case 'Major': return 'severity-major';
      case 'Minor': return 'severity-minor';
      default: return '';
    }
  }

  formatDuration(minutes: number | undefined): string {
    if (!minutes) return 'N/A';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }

  formatDate(date: string | Date | undefined): string {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString();
  }

  /** Translation helper */
  t(key: string): string {
    return this.languageService.translate(key as any);
  }

  getIncidentTypeName(incidentTypeId: string): string {
    const type = this.incidentTypes.find(t => t.id === incidentTypeId);
    return type ? type.name : incidentTypeId;
  }
}

