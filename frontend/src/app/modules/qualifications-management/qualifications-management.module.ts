import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { QualificationManagementService, Qualification } from '../../services/qualification-management.service';
import { LanguageService } from '../../services/language.service';
import { SearchBarComponent, SearchFilter, SearchResult } from '../../components/search-bar/search-bar.component';

/**
 * Qualifications Management Module
 * Accessible to: LOGISTICS_OPERATOR
 * Handles staff qualifications and certifications
 */

@Component({
  selector: 'app-qualifications-management',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchBarComponent],
  templateUrl: './qualifications-management.html',
  styleUrls: ['./qualifications-management.scss']
})
export class QualificationsManagementModule implements OnInit {
  qualifications: Qualification[] = [];
  filteredQualifications: Qualification[] = [];
  isLoading = false;
  isInitialLoad = true;
  showCreateForm = false;
  searchQuery = '';
  editingQualificationCode: string | null = null;

  newQualification: Partial<Qualification> = {
    code: '',
    designation: '',
    description: ''
  };

  // Search filters configuration
  searchFilters: SearchFilter[] = [
    { key: 'name', label: 'Designação', type: 'text', placeholder: 'Pesquisar por designação...' },
    { key: 'code', label: 'Código', type: 'text', placeholder: 'Ex: CRANE-OP' },
    { key: 'description', label: 'Descrição', type: 'text', placeholder: 'Ex: Operação de gruas' }
  ];

  constructor(
    public permissionsService: PermissionsService,
    private qualificationService: QualificationManagementService,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('LOGISTICS_OPERATOR');
    console.log('🎓 Qualifications Management - Current role:', this.permissionsService.getUserRole());
    this.loadQualifications();
  }

  loadQualifications(): void {
    this.isLoading = !this.isInitialLoad;
    this.qualificationService.getAllQualifications().subscribe({
      next: (qualifications) => {
        this.qualifications = qualifications;
        this.filteredQualifications = this.qualifications;
        this.isLoading = false;
        this.isInitialLoad = false;
      },
      error: (error) => {
        console.error('Error loading qualifications from DB:', error);
        this.isLoading = false;
        this.isInitialLoad = false;
      }
    });
  }

  createQualification(): void {
    this.qualificationService.createQualification(this.newQualification as Qualification).subscribe({
      next: () => {
        console.log('✅ Qualification created successfully');
        this.showCreateForm = false;
        this.resetForm();
        this.loadQualifications();
      },
      error: (error) => {
        console.error('❌ Error creating qualification:', error);
        alert('Failed to create qualification. Please try again.');
      }
    });
  }

  filterQualifications(): void {
    if (!this.searchQuery.trim()) {
      this.filteredQualifications = this.qualifications;
      return;
    }

    const query = this.searchQuery.toLowerCase();
    this.filteredQualifications = this.qualifications.filter((qual: Qualification) =>
      qual.code?.toLowerCase().includes(query) ||
      qual.designation?.toLowerCase().includes(query) ||
      qual.description?.toLowerCase().includes(query)
    );
  }

  onSearchChange(result: SearchResult): void {
    if (!result.searchValue) {
      this.loadQualifications();
      return;
    }

    // Map filter keys to search parameters
    const params: any = {};

    switch (result.filterKey) {
      case 'name':
        params.name = result.searchValue;
        break;
      case 'code':
        params.code = result.searchValue;
        break;
      case 'description':
        params.name = result.searchValue;
        break;
    }

    // Use search API with strict filtering (backend handles exact/partial matching)
    this.qualificationService.searchQualifications(params).subscribe({
      next: (qualifications) => {
        this.filteredQualifications = qualifications;
      },
      error: (error) => {
        console.error('Error searching qualifications:', error);
        this.filteredQualifications = [];
      }
    });
  }

  editQualification(qualification: Qualification): void {
    this.editingQualificationCode = qualification.code || null;
  }

  saveQualification(qualification: Qualification): void {
    const code = qualification.code;
    if (!code) return;

    if (confirm('Are you sure you want to save these changes?')) {
      this.qualificationService.updateQualification(code, qualification).subscribe({
        next: () => {
          console.log('✅ Qualification updated successfully');
          this.editingQualificationCode = null;
          // Update the local array instead of reloading
          const index = this.qualifications.findIndex(q => q.code === code);
          if (index !== -1) {
            this.qualifications[index] = { ...qualification };
            this.filterQualifications();
          }
        },
        error: (error) => {
          console.error('❌ Error updating qualification:', error);
          alert('Failed to update qualification. Please try again.');
        }
      });
    }
  }

  cancelEdit(): void {
    this.editingQualificationCode = null;
  }

  resetForm(): void {
    this.newQualification = {
      code: '',
      designation: '',
      description: ''
    };
  }

  t(key: string): string {
    return this.languageService.translate(key as any);
  }
}
