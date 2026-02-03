import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { StaffManagementService, Staff } from '../../services/staff-management.service';
import { QualificationManagementService, Qualification } from '../../services/qualification-management.service';
import { LanguageService } from '../../services/language.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Staff Management Module
 * Accessible to: PORT_AUTHORITY
 * Handles staff members (operating staff with qualifications)
 */

@Component({
  selector: 'app-staff-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './staff-management.html',
  styleUrls: ['./staff-management.scss']
})
export class StaffManagementModule implements OnInit {
  staff: Staff[] = [];
  filteredStaff: Staff[] = [];
  qualifications: Qualification[] = [];
  isLoading = false;
  isInitialLoad = true;
  showCreateForm = false;
  searchQuery = '';
  editingStaffId: string | null = null;
  editingStaffBackup: Staff | null = null;
  showQualificationsModal = false;
  selectedStaffForQuals: Staff | null = null;

  // Search filters configuration
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Nome', type: 'text', placeholder: 'Pesquisar por nome...' },
    { key: 'mecanographicNumber', label: 'Número Mecanográfico', type: 'text', placeholder: 'Ex: M12345' },
    { key: 'shortName', label: 'Nome Curto', type: 'text', placeholder: 'Ex: João S.' },
    { key: 'email', label: 'Email', type: 'text', placeholder: 'Ex: joao@example.com' },
    { key: 'phone', label: 'Telefone', type: 'text', placeholder: 'Ex: 912345678' },
    {
      key: 'status',
      label: 'Estado',
      type: 'select',
      options: [
        { value: 'AVAILABLE', label: 'Disponível' },
        { value: 'UNAVAILABLE', label: 'Indisponível' },
        { value: 'ASSIGNED', label: 'Atribuído' },
        { value: 'TRAINING', label: 'Em Formação' }
      ]
    }
  ];

  newStaff: Partial<Staff> = {
    mecanographicNumber: '',
    name: '',
    shortName: '',
    email: '',
    phone: '',
    status: 'AVAILABLE',
    qualifications: []
  };

  staffStatuses = ['AVAILABLE', 'UNAVAILABLE', 'ASSIGNED', 'TRAINING'];

  constructor(
    public permissionsService: PermissionsService,
    private staffService: StaffManagementService,
    private qualificationService: QualificationManagementService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('👥 Staff Management - Current role:', this.permissionsService.getUserRole());
    this.loadQualifications();
    this.loadStaff();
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

  loadStaff(): void {
    this.isLoading = !this.isInitialLoad;
    this.staffService.getAllStaff().subscribe({
      next: (staff) => {
        this.staff = staff;
        this.filteredStaff = this.staff;
        this.isLoading = false;
        this.isInitialLoad = false;
      },
      error: (error) => {
        console.error('Error loading staff from DB:', error);
        this.isLoading = false;
        this.isInitialLoad = false;
      }
    });
  }

  createStaff(): void {
    this.staffService.createStaff(this.newStaff as Staff).subscribe({
      next: () => {
        console.log('✅ Staff member created successfully');
        this.showCreateForm = false;
        this.resetForm();
        this.loadStaff();
      },
      error: (error) => {
        console.error('❌ Error creating staff member:', error);
        alert('Failed to create staff member. Please try again.');
      }
    });
  }

  filterStaff(): void {
    if (!this.searchQuery.trim()) {
      this.filteredStaff = this.staff;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredStaff = this.staff.filter((member: Staff) =>
      member.mecanographicNumber?.toLowerCase().includes(query) ||
      member.name?.toLowerCase().includes(query) ||
      member.shortName?.toLowerCase().includes(query) ||
      member.email?.toLowerCase().includes(query) ||
      member.phone?.toLowerCase().includes(query)
    );
  }

  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.loadStaff();
      return;
    }

    // Map filter keys to search parameters
    const params: any = {};

    switch (result.filterKey) {
      case 'mecanographicNumber':
        params.id = result.searchValue;
        break;
      case 'name':
        params.name = result.searchValue;
        break;
      case 'shortName':
        params.name = result.searchValue;
        break;
      case 'email':
        params.name = result.searchValue;
        break;
      case 'phone':
        params.name = result.searchValue;
        break;
      case 'status':
        params.status = result.searchValue;
        break;
    }

    // Use search API with strict filtering (backend handles exact/partial matching)
    this.staffService.searchStaff(params).subscribe({
      next: (staff) => {
        this.filteredStaff = staff;
      },
      error: (error) => {
        console.error('Error searching staff:', error);
        this.filteredStaff = [];
      }
    });
  }

  editStaff(staff: Staff): void {
    console.log('✏️ editStaff() called with:', staff);
    // Create a deep copy for rollback on cancel
    this.editingStaffBackup = JSON.parse(JSON.stringify(staff));
    this.editingStaffId = staff.mecanographicNumber || null;
    console.log('✏️ editingStaffId set to:', this.editingStaffId);
    console.log('✏️ editingStaffBackup created:', this.editingStaffBackup);
  }

  saveStaff(staff: Staff): void {
    console.log('💾 saveStaff() called with:', staff);
    console.log('💾 editingStaffId before:', this.editingStaffId);

    if (!staff.mecanographicNumber) {
      console.error('❌ No mecanographicNumber found');
      return;
    }

    console.log('💾 Sending updateStaff request for:', staff.mecanographicNumber);
    this.staffService.updateStaff(staff.mecanographicNumber, staff).subscribe({
      next: (response) => {
        console.log('✅ Staff member updated successfully');
        console.log('✅ Response from backend:', response);
        // Exit editing mode by clearing the ID
        this.editingStaffId = null;
        this.editingStaffBackup = null;
        // Update the local array instead of reloading
        const index = this.staff.findIndex(s => s.mecanographicNumber === staff.mecanographicNumber);
        if (index !== -1) {
          this.staff[index] = { ...staff };
          this.filterStaff();
        }
        console.log('✅ UI updated. editingStaffId now:', this.editingStaffId);
      },
      error: (error) => {
        console.error('❌ Error updating staff member:', error);
        alert('Failed to update staff member. Please try again.');
      }
    });
  }

  cancelEdit(): void {
    console.log('🔄 cancelEdit() called');
    console.log('🔄 editingStaffId:', this.editingStaffId);
    console.log('🔄 editingStaffBackup:', this.editingStaffBackup);

    if (this.editingStaffId && this.editingStaffBackup) {
      // Restore the backup to the original staff object
      const staff = this.staff.find(s => s.mecanographicNumber === this.editingStaffId);
      console.log('🔄 Found staff to restore:', staff);
      if (staff) {
        console.log('🔄 Before restore:', staff);
        Object.assign(staff, this.editingStaffBackup);
        console.log('🔄 After restore:', staff);
      } else {
        console.error('❌ Staff not found for mecanographicNumber:', this.editingStaffId);
      }
    }
    this.editingStaffId = null;
    this.editingStaffBackup = null;
    console.log('🔄 cancelEdit() completed. editingStaffId now:', this.editingStaffId);
  }

  deleteStaff(staffMecanographicNumber: string, staffName: string): void {
    if (confirm(`Are you sure you want to delete ${staffName}? This action cannot be undone.`)) {
      this.staffService.deleteStaff(staffMecanographicNumber).subscribe({
        next: () => {
          console.log('✅ Staff member deleted successfully');
          this.loadStaff();
        },
        error: (error) => {
          console.error('❌ Error deleting staff member:', error);
          alert('Failed to delete staff member. Please try again.');
        }
      });
    }
  }

  resetForm(): void {
    this.newStaff = {
      mecanographicNumber: '',
      name: '',
      shortName: '',
      email: '',
      phone: '',
      status: 'AVAILABLE',
      qualifications: []
    };
  }

  getStatusClass(status: string): string {
    const statusMap: Record<string, string> = {
      'AVAILABLE': 'status-available',
      'UNAVAILABLE': 'status-unavailable',
      'ASSIGNED': 'status-assigned',
      'TRAINING': 'status-training'
    };
    return statusMap[status] || '';
  }

  addQualificationToStaff(staffMecanographicNumber: string, qualificationCode: string): void {
    const staff = this.staff.find(s => s.mecanographicNumber === staffMecanographicNumber);
    if (staff) {
      if (!staff.qualifications) {
        staff.qualifications = [];
      }
      if (!staff.qualifications.includes(qualificationCode)) {
        staff.qualifications.push(qualificationCode);
      }
    }
  }

  removeQualificationFromStaff(staffMecanographicNumber: string, qualificationCode: string): void {
    console.log('🗑️ Attempting to remove qualification:', { staffMecanographicNumber, qualificationCode });
    const staff = this.staff.find(s => s.mecanographicNumber === staffMecanographicNumber);

    if (!staff) {
      console.error('❌ Staff not found:', staffMecanographicNumber);
      return;
    }

    if (!staff.qualifications) {
      console.error('❌ Staff has no qualifications array');
      return;
    }

    if (confirm('Are you sure you want to remove this qualification?')) {
      this.staffService.removeQualification(staffMecanographicNumber, qualificationCode).subscribe({
        next: () => {
          console.log('✅ Qualification removed successfully from API');
          // Remove from array
          if (staff.qualifications && staff.qualifications.includes(qualificationCode)) {
            staff.qualifications = staff.qualifications.filter(q => q !== qualificationCode);
            console.log('✅ Array updated. Remaining qualifications:', staff.qualifications);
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

  openQualificationsModal(staff: Staff): void {
    this.selectedStaffForQuals = staff;
    this.showQualificationsModal = true;
  }

  closeQualificationsModal(): void {
    this.showQualificationsModal = false;
    this.selectedStaffForQuals = null;
  }

  hasQualification(staffMecanographicNumber: string, qualificationCode: string): boolean {
    const staff = this.staff.find(s => s.mecanographicNumber === staffMecanographicNumber);
    return staff?.qualifications?.includes(qualificationCode) || false;
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
