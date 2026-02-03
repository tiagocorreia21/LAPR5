import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

/**
 * Standalone component for the Port Authority Officer dashboard.
 *
 * This component exposes placeholder data (number of ships, dock occupancy,
 * storage capacity metrics) and renders a layout composed of a sidebar,
 * top bar and a collection of cards.  It imports the existing `Cube`
 * component so you can display your 3D visualisation inside one of the cards.
 */
@Component({
  selector: 'app-port-authority-officer',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './port-authority.html',
  styleUrls: ['./port-authority.scss']
})
export class PortAuthorityOfficer {

  // Example statistics – replace with real data once backend is connected
  shipsInPort = 24;
  dockOccupancy = 78;
  storage = {
    warehouse: 55,
    yard: 36
  };

  // settings image state: false = image shown (no error). true = show fallback
  settingsImgError = false;

  constructor(private router: Router) {}

  navigateToSAO() {
    this.router.navigate(['/port-authority/shipping-agent-organizations']);
  }

  // called when settings image successfully loads
  onSettingsLoad() {
    this.settingsImgError = false;
  }

  // called when settings image fails to load
  onSettingsError() {
    this.settingsImgError = true;
  }

}
