import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-top-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './top-bar.html',
  styleUrls: ['./top-bar.scss']
})
export class TopBar {
  @Input() sectionTitle: string = 'Dashboard';

  settingsImgError = false;

  onSettingsLoad() {
    this.settingsImgError = false;
  }

  onSettingsError() {
    this.settingsImgError = true;
  }
}

