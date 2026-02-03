import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SarService } from '../../services/sar/sar-service';
import { ShippingAgentRepresentativeDTO } from '../../models/shipping-agent-representative.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-sar',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './sar.html',
  styleUrl: './sar.scss',
})
export class Sar implements OnInit {

  shippingAgentRepresentatives: ShippingAgentRepresentativeDTO[] = [];
  currentView: 'none' | 'list' | 'register' | 'update' = 'none';
  loading = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';

  // Update flow: step 1 = enter EMAIL, step 2 = edit form
  updateStep: 1 | 2 = 1;
  updateSarEmail: string = '';

  updateSar: Partial<ShippingAgentRepresentativeDTO> = {
    name: '',
    email: '',
    phoneNumber: '',
    citizenId: '',
    shippingAgentOrganizationId: undefined as any
  };

  newSar: Partial<ShippingAgentRepresentativeDTO> = {
    name: '',
    email: '',
    phoneNumber: '',
    citizenId: '',
    shippingAgentOrganizationId: undefined as any
  };

  constructor(
    private sarService: SarService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  loadShippingAgentRepresentatives() {
    this.loading = true;
    this.errorMessage = '';

    this.sarService.getSarList().subscribe({
      next: (data: ShippingAgentRepresentativeDTO[]) => {
        this.shippingAgentRepresentatives = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching SAR:', error);
        this.loading = false;
        this.errorMessage = 'Error loading data.';
        this.cdr.detectChanges();
      }
    });
  }

  showList() {
    this.currentView = 'list';
    this.clearMessages();
    this.loadShippingAgentRepresentatives();
  }

  showRegister() {
    this.currentView = 'register';
    this.clearMessages();
  }

  showUpdate() {
    this.currentView = 'update';
    this.updateStep = 1;
    this.updateSarEmail = '';
    this.clearMessages();
  }

  backToMenu() {
    this.currentView = 'none';
    this.updateStep = 1;
    this.updateSarEmail = '';
    this.clearMessages();
    this.shippingAgentRepresentatives = [];
    this.resetUpdateSar();
  }

  // Step 1: Load SAR data by EMAIL
  loadSarForUpdate() {
    if (!this.updateSarEmail || !this.updateSarEmail.includes('@')) {
      this.errorMessage = 'Please enter a valid email address.';
      return;
    }

    this.loading = true;
    this.clearMessages();

    this.sarService.getSarByEmail(this.updateSarEmail).subscribe({
      next: (data: ShippingAgentRepresentativeDTO) => {
        const { id, ...dataWithoutId } = data;
        this.updateSar = { ...dataWithoutId };
        this.updateStep = 2;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('Error fetching SAR by email:', error);
        this.loading = false;

        let detailedError = 'Error loading representative data. ';
        if (error.status === 404) {
          detailedError = `Representative with email ${this.updateSarEmail} not found.`;
        } else if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }

        this.errorMessage = detailedError;
        this.cdr.detectChanges();
      }
    });
  }

  // Step 2: Submit updated data
  submitUpdate() {
    if (!this.updateSarEmail) {
      this.errorMessage = 'Invalid representative email.';
      return;
    }

    this.submitting = true;
    this.clearMessages();

    this.sarService.updateShippingAgentRepresentativeByEmail(
      this.updateSarEmail,
      this.updateSar as ShippingAgentRepresentativeDTO
    ).subscribe({
      next: (response: ShippingAgentRepresentativeDTO) => {

        console.log('✅ SAR updated successfully:', response);
        this.successMessage = 'Representative updated successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        // Reset form after 2 seconds and go back to menu
        setTimeout(() => {
          this.resetUpdateSar();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {

        let detailedError = 'Error updating representative. ';

        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          } else if (error.error.title) {
            detailedError += error.error.title;
          }
        }

        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  resetUpdateSar() {
    this.updateSar = {
      name: '',
      email: '',
      phoneNumber: '',
      citizenId: '',
      shippingAgentOrganizationId: undefined as any
    };
    this.updateSarEmail = '';
    this.updateStep = 1;
  }

  cancelUpdate() {
    this.updateStep = 1;
    this.updateSarEmail = '';
    this.resetUpdateSar();
    this.clearMessages();
  }

  onSubmit() {
    this.submitting = true;
    this.clearMessages();

    this.sarService.registerNewSar(this.newSar as ShippingAgentRepresentativeDTO).subscribe({
      next: () => {
        this.successMessage = 'Representative registered successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        // Reset form after 2 seconds and go back to menu
        setTimeout(() => {
          this.resetForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        let detailedError = 'Error registering representative. ';
        if (error.error) {
          if (typeof error.error === 'string') {
            detailedError += error.error;
          } else if (error.error.message) {
            detailedError += error.error.message;
          }
        }

        this.errorMessage = detailedError;
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  resetForm(form?: any) {
    this.newSar = {
      name: '',
      email: '',
      phoneNumber: '',
      citizenId: '',
      shippingAgentOrganizationId: undefined as any
    };
    if (form) {
      form.resetForm();
    }
    this.clearMessages();
  }

  clearMessages() {
    this.successMessage = '';
    this.errorMessage = '';
  }
}
