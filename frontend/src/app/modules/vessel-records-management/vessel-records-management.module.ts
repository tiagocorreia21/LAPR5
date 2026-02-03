import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { VesselRecordService } from '../../services/vessel-record.service';
import { VesselTypeService } from '../../services/vessel-type.service';
import { VesselRecordDTO, VesselRecordEditDTO } from '../../models/vessel-record.model';
import { VesselTypeDTO } from '../../models/vessel-type.model';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Vessel Records Management Module
 * Accessible to: PORT_AUTHORITY
 * Handles vessel registration and updates
 */
@Component({
  selector: 'app-vessel-records-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './vessel-records-management.html',
  styleUrls: ['./vessel-records-management.scss']
})
export class VesselRecordsManagementModule implements OnInit {
  vessels: VesselRecordDTO[] = [];
  vesselTypes: VesselTypeDTO[] = [];
  isLoading = false;
  showCreateForm = false;

  // Edit form properties
  isEditing = false;
  editingVessel: VesselRecordDTO | null = null;

  // Search filters configuration for SearchBarComponent
  searchFilters: SearchFilter[] = [
    { key: 'imoNumber', label: 'IMO Number', type: 'text', placeholder: 'Ex: 9074729' },
    { key: 'vesselName', label: 'Vessel Name', type: 'text', placeholder: 'Pesquisar por nome...' },
    { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Pesquisar por operador...' }
  ];

  newVessel = {
    vesselName: '',
    imoNumber: '',
    vesselTypeId: '',
    operator: ''
  };

  constructor(
    public permissionsService: PermissionsService,
    private vesselRecordService: VesselRecordService,
    private vesselTypeService: VesselTypeService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('🚢 Vessel Records Management - Current role:', this.permissionsService.getUserRole());
    this.loadVesselTypes();
    this.loadVessels();
  }

  async loadVesselTypes(): Promise<void> {
    try {
      this.vesselTypes = await this.vesselTypeService.getAllVesselTypes();
      console.log('Loaded vessel types:', this.vesselTypes);
    } catch (error) {
      console.error('Error loading vessel types:', error);
      alert('Failed to load vessel types. Please try again.');
    }
  }

  async loadVessels(): Promise<void> {
    this.isLoading = true;
    try {
      this.vessels = await this.vesselRecordService.getAllVesselRecords();
      console.log('Loaded vessels:', this.vessels);
    } catch (error) {
      console.error('Error loading vessels:', error);
      alert('Failed to load vessels. Please try again.');
    } finally {
      this.isLoading = false;
    }
  }

  async onSearchChange(result: SearchResult): Promise<void> {
    if (!result.searchValue) {
      await this.loadVessels();
      return;
    }

    this.isLoading = true;
    try {
      // Map filter keys to search parameters
      let imoNumber: string | undefined;
      let vesselName: string | undefined;
      let operator: string | undefined;

      switch (result.filterKey) {
        case 'imoNumber':
          imoNumber = result.searchValue;
          break;
        case 'vesselName':
          vesselName = result.searchValue;
          break;
        case 'operator':
          operator = result.searchValue;
          break;
      }

      console.log('Searching with params:', { imoNumber, vesselName, operator });
      this.vessels = await this.vesselRecordService.searchVesselRecords(
        imoNumber,
        vesselName,
        operator
      );
      console.log('Search results:', this.vessels);

      // If no results, show message but don't throw error
      if (this.vessels.length === 0) {
        console.log('No vessels found matching search criteria');
      }
    } catch (error: any) {
      console.error('Error searching vessels:', error);
      console.error('Error details:', error?.error || error?.message);

      // Check if it's a 404 (no results) or actual error
      if (error?.status === 404) {
        this.vessels = [];
        console.log('No vessels found (404 response)');
      } else {
        this.vessels = [];
        alert(`Failed to search vessels: ${error?.error?.Message || error?.message || 'Unknown error'}`);
      }
    } finally {
      this.isLoading = false;
    }
  }

  async createVessel(): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can create vessel records');
      return;
    }

    try {
      const dto: VesselRecordDTO = {
        uniqueIdentifier: '',
        imoNumber: this.newVessel.imoNumber,
        vesselName: this.newVessel.vesselName,
        vesselTypeId: this.newVessel.vesselTypeId,
        operator: this.newVessel.operator
      };

      await this.vesselRecordService.createVesselRecord(dto);
      console.log('Vessel created successfully');
      this.showCreateForm = false;
      this.resetForm();
      await this.loadVessels();
      alert('Vessel registered successfully!');
    } catch (error: any) {
      console.error('Error creating vessel:', error);
      alert(error?.message || 'Failed to create vessel. Please check IMO number format (7 digits with valid check digit).');
    }
  }

  editVessel(vessel: VesselRecordDTO): void {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can update vessel records');
      return;
    }

    this.isEditing = true;
    this.showCreateForm = false;
    this.editingVessel = { ...vessel };
  }

  async updateVessel(): Promise<void> {
    if (!this.editingVessel) return;

    try {
      const editDto: VesselRecordEditDTO = {
        imoNumber: this.editingVessel.imoNumber,
        vesselName: this.editingVessel.vesselName,
        vesselTypeId: this.editingVessel.vesselTypeId,
        operator: this.editingVessel.operator
      };

      await this.vesselRecordService.updateVesselRecord(this.editingVessel.uniqueIdentifier, editDto);
      console.log('Vessel updated successfully');
      this.cancelEdit();
      await this.loadVessels();
      alert('Vessel updated successfully!');
    } catch (error: any) {
      console.error('Error updating vessel:', error);
      alert(error?.message || 'Failed to update vessel. Please check IMO number format.');
    }
  }

  cancelEdit(): void {
    this.isEditing = false;
    this.editingVessel = null;
  }

  async deleteVessel(vesselId: string): Promise<void> {
    const currentRole = this.permissionsService.getUserRole();
    if (currentRole !== 'ADMIN' && currentRole !== 'PORT_AUTHORITY') {
      alert('Only ADMIN and Port Authority Officers can delete vessel records');
      return;
    }

    if (confirm('Are you sure you want to delete this vessel record?')) {
      try {
        await this.vesselRecordService.deleteVesselRecord(vesselId);
        console.log('Vessel deleted successfully');
        await this.loadVessels();
        alert('Vessel deleted successfully!');
      } catch (error) {
        console.error('Error deleting vessel:', error);
        alert('Failed to delete vessel. Please try again.');
      }
    }
  }

  getVesselTypeName(vesselTypeId: string): string {
    const vesselType = this.vesselTypes.find(vt => vt.uniqueIdentifier === vesselTypeId);
    return vesselType ? `${vesselType.name} (${vesselType.category})` : 'Unknown';
  }

  resetForm(): void {
    this.newVessel = {
      vesselName: '',
      imoNumber: '',
      vesselTypeId: '',
      operator: ''
    };
  }
}
