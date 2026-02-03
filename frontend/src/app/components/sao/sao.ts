import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { SaoService } from '../../services/sao/sao-service';
import { ShippingAgentOrganizationDTO } from '../../models/shipping-agent-organization.model';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {Router, RouterModule} from '@angular/router';

@Component({
  selector: 'app-sao',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './sao.html',
  styleUrl: './sao.scss',
})
export class Sao implements OnInit {

  shippingAgentOrganizations: ShippingAgentOrganizationDTO[] = [];
  currentView: 'none' | 'list' | 'register' = 'none';
  loading = false;
  submitting = false;
  successMessage = '';
  errorMessage = '';
  backRoute: string = '/port-authority';
  backLabel: string = 'Port Authority Menu';

  newSao: Partial<ShippingAgentOrganizationDTO> = {
    legalName: '',
    alternativeName: '',
    identifier: '',
    street: '',
    postalCode: '',
    taxNumber: ''
  };

  constructor(
    private saoService: SaoService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {}

  goBack() {
    this.router.navigate(['/port-authority']);
  }

  loadShippingAgentOrganizations() {

    this.loading = true;
    this.errorMessage = '';

    this.saoService.getSaoList().subscribe({

      next: (data: ShippingAgentOrganizationDTO[]) => {

        this.shippingAgentOrganizations = data;
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: (error: any) => {

        console.error('Error fetching SAO:', error);

        this.loading = false;
        this.errorMessage = 'Error loading data.';
        this.cdr.detectChanges();
      }
    });
  }

  showList() {
    this.currentView = 'list';
    this.clearMessages();
    this.loadShippingAgentOrganizations();
  }

  showRegister() {
    this.currentView = 'register';
    this.clearMessages();
  }

  backToMenu() {
    this.currentView = 'none';
    this.clearMessages();
    this.shippingAgentOrganizations = [];
  }

  onSubmit() {

    this.submitting = true;
    this.clearMessages();

    this.saoService.registerNewSao(this.newSao as ShippingAgentOrganizationDTO).subscribe({

      next: (response: ShippingAgentOrganizationDTO) => {

        console.log('SAO registered successfully:', response);

        this.successMessage = 'Organization registered successfully!';
        this.submitting = false;
        this.cdr.detectChanges();

        // Reset form after 2 seconds and go back to menu
        setTimeout(() => {
          this.resetForm();
          this.backToMenu();
        }, 2000);
      },
      error: (error: any) => {
        this.errorMessage = 'Error registering organization. Please try again.';
        this.submitting = false;
        this.cdr.detectChanges();
      }
    });
  }

  resetForm(form?: any) {
    this.newSao = {
      legalName: '',
      alternativeName: '',
      identifier: '',
      street: '',
      postalCode: '',
      taxNumber: ''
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
