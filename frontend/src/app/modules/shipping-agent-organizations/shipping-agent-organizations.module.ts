import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { Sao } from '../../components/sao/sao';

@Component({
  selector: 'app-shipping-agent-organizations',
  standalone: true,
  imports: [CommonModule, FormsModule, Sao],
  template: `
    <app-sao></app-sao>
  `,
  styles: []
})
export class ShippingAgentOrganizationsModule implements OnInit {
  constructor(public permissionsService: PermissionsService) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('🏢 Shipping Agent Organizations - Module loaded');
  }
}
