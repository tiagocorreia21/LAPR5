import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { PermissionsService } from '../../services/permissions.service';
import { LanguageService, Language } from '../../services/language.service';

/**
 * Enhanced Navbar with Language Selection
 */
@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <nav class="navbar">
      <div class="navbar-brand">
        <i class="fa fa-anchor"></i>
        <span>Bilbao Port Authority</span>
      </div>

      <div class="language-selector">
        <a href="#" class="lang-option" [class.active]="currentLanguage === 'PT'" (click)="setLanguage('PT', $event)">PT</a>
        <span class="separator">|</span>
        <a href="#" class="lang-option" [class.active]="currentLanguage === 'EN'" (click)="setLanguage('EN', $event)">EN</a>
        <span class="separator">|</span>
        <a href="#" class="lang-option" [class.active]="currentLanguage === 'ES'" (click)="setLanguage('ES', $event)">ES</a>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background: rgba(255, 255, 255, 0.04);
      backdrop-filter: blur(8px) saturate(120%);
      -webkit-backdrop-filter: blur(8px) saturate(120%);
      border-bottom: 1px solid rgba(255, 255, 255, 0.06);
      color: white;
      padding: 1rem 1.5rem;
      display: flex;
      align-items: center;
      justify-content: space-between;
      position: fixed;
      top: 0;
      left: 250px;
      right: 0;
      z-index: 100;
      letter-spacing: 0.05em;
    }

    .navbar-brand {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 0.9rem;
      font-weight: 600;
      text-transform: uppercase;
      color: #000000;
      font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
    }

    .navbar-brand i {
      font-size: 1.3rem;
      color: #0172b1;
    }

    .language-selector {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0.5rem 1rem;
      background: rgba(255, 255, 255, 0.08);
      border-radius: 0.5rem;
      border: 1px solid rgba(255, 255, 255, 0.1);
    }

    .lang-option {
      color: #8ab1d4;
      text-decoration: none;
      font-weight: 600;
      font-size: 0.9rem;
      padding: 0.25rem 0.5rem;
      border-radius: 0.25rem;
      transition: all 0.2s ease;
    }

    .lang-option:hover {
      color: #fff;
      background: rgba(255, 255, 255, 0.1);
    }

    .lang-option.active {
      color: #00b0f0;
      font-weight: 700;
    }

    .separator {
      color: rgba(255, 255, 255, 0.3);
      font-weight: 300;
    }

    @media (max-width: 768px) {
      .navbar {
        left: 60px;
      }

      .navbar-brand span {
        display: none;
      }
    }
  `]
})
export class NavbarEnhanced implements OnInit {
  currentLanguage: Language = 'PT';

  constructor(
    public permissionsService: PermissionsService,
    private languageService: LanguageService
  ) {}

  ngOnInit(): void {
    // Subscribe to language changes
    this.languageService.currentLanguage$.subscribe(lang => {
      this.currentLanguage = lang;
    });
  }

  setLanguage(lang: Language, event: Event): void {
    event.preventDefault();
    this.languageService.setLanguage(lang);
  }
}
