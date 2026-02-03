import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PermissionsService } from '../../services/permissions.service';
import { Sar } from '../../components/sar/sar';

@Component({
  selector: 'app-shipping-agent-representatives',
  standalone: true,
  imports: [CommonModule, FormsModule, Sar],
  template: `
    <app-sar></app-sar>
  `,
  styles: []
})
export class ShippingAgentRepresentativesModule implements OnInit {
  constructor(public permissionsService: PermissionsService) {}

  ngOnInit(): void {
    this.permissionsService.setUserRole('PORT_AUTHORITY');
    console.log('👔 Agent Representatives - Module loaded');
  }
}
