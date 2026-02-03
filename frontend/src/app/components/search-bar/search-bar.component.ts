import { Component, EventEmitter, Input, Output, OnInit, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface SearchFilter {
  key: string;
  label: string;
  type: 'text' | 'select' | 'number';
  options?: { value: string; label: string }[];
  placeholder?: string;
}

export interface SearchResult {
  filterKey: string;
  searchValue: any;
}

@Component({
  selector: 'app-search-bar',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="search-container">
      <div class="search-bar">
        <!-- Main search input -->
        <div class="search-input-wrapper">
          <i class="fa fa-search search-icon"></i>

          @if (activeFilter.type === 'text' || activeFilter.type === 'number') {
            <input
              [type]="activeFilter.type"
              class="search-input"
              [(ngModel)]="searchValue"
              (ngModelChange)="onSearchChange()"
              [placeholder]="activeFilter.placeholder || 'Pesquisar...'"
            />
          }

          @if (activeFilter.type === 'select' && activeFilter.options) {
            <select
              class="search-select"
              [(ngModel)]="searchValue"
              (ngModelChange)="onSearchChange()"
            >
              <option value="">Selecione...</option>
              @for (option of activeFilter.options; track option.value) {
                <option [value]="option.value">{{ option.label }}</option>
              }
            </select>
          }

          @if (searchValue) {
            <button class="clear-btn" (click)="clearSearch()" type="button">
              <i class="fa fa-times"></i>
            </button>
          }
        </div>

        <!-- Filter selector dropdown -->
        <div class="filter-selector">
          <button
            class="filter-dropdown-btn"
            (click)="toggleDropdown()"
            type="button"
            [class.active]="showDropdown"
          >
            <i class="fa fa-filter"></i>
            <span>{{ activeFilter.label }}</span>
            <i class="fa fa-chevron-down chevron-icon" [class.rotated]="showDropdown"></i>
          </button>

          @if (showDropdown) {
            <div class="filter-dropdown-menu">
              @for (filter of allFilters; track filter.key) {
                <button
                  type="button"
                  class="filter-option"
                  [class.active]="activeFilter.key === filter.key"
                  (click)="selectFilter(filter)"
                >
                  <i class="fa fa-check check-icon" [class.visible]="activeFilter.key === filter.key"></i>
                  <span>{{ filter.label }}</span>
                </button>
              }
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .search-container {
      margin-bottom: 24px;
    }

    .search-bar {
      display: flex;
      gap: 12px;
      align-items: stretch;
    }

    .search-input-wrapper {
      flex: 1;
      position: relative;
      display: flex;
      align-items: center;
    }

    .search-icon {
      position: absolute;
      left: 16px;
      color: #8ab1d4;
      pointer-events: none;
      z-index: 1;
    }

    .search-input,
    .search-select {
      width: 100%;
      padding: 12px 45px 12px 45px;
      background: rgba(0, 0, 0, 0.3);
      border: 1px solid rgba(0, 176, 240, 0.3);
      border-radius: 8px 0 0 8px;
      color: #cce4ff;
      font-size: 14px;
      transition: all 0.3s ease;
    }

    .search-input:focus,
    .search-select:focus {
      outline: none;
      border-color: rgba(0, 176, 240, 0.6);
      background: rgba(0, 0, 0, 0.4);
      box-shadow: 0 0 0 3px rgba(0, 176, 240, 0.1);
    }

    .search-input::placeholder {
      color: #6b8ba8;
    }

    .search-select {
      cursor: pointer;
      appearance: none;
    }

    .clear-btn {
      position: absolute;
      right: 12px;
      background: rgba(255, 255, 255, 0.1);
      border: none;
      border-radius: 50%;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      color: #8ab1d4;
      transition: all 0.2s ease;
      z-index: 2;
    }

    .clear-btn:hover {
      background: rgba(255, 255, 255, 0.2);
      color: #cce4ff;
    }

    .filter-selector {
      position: relative;
    }

    .filter-dropdown-btn {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 12px 20px;
      background: rgba(0, 176, 240, 0.15);
      border: 1px solid rgba(0, 176, 240, 0.3);
      border-left: none;
      border-radius: 0 8px 8px 0;
      color: #cce4ff;
      cursor: pointer;
      font-size: 14px;
      font-weight: 500;
      transition: all 0.3s ease;
      white-space: nowrap;
      min-width: 180px;
      height: 100%;
    }

    .filter-dropdown-btn:hover {
      background: rgba(0, 176, 240, 0.25);
      border-color: rgba(0, 176, 240, 0.5);
    }

    .filter-dropdown-btn.active {
      background: rgba(0, 176, 240, 0.3);
      border-color: rgba(0, 176, 240, 0.6);
    }

    .chevron-icon {
      margin-left: auto;
      font-size: 12px;
      transition: transform 0.3s ease;
    }

    .chevron-icon.rotated {
      transform: rotate(180deg);
    }

    .filter-dropdown-menu {
      position: absolute;
      top: calc(100% + 8px);
      right: 0;
      min-width: 220px;
      background: rgba(0, 0, 0, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(0, 176, 240, 0.3);
      border-radius: 8px;
      padding: 8px;
      z-index: 1000;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
      animation: slideDown 0.2s ease;
    }

    @keyframes slideDown {
      from {
        opacity: 0;
        transform: translateY(-10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .filter-option {
      width: 100%;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 10px 14px;
      background: transparent;
      border: none;
      border-radius: 6px;
      color: #cce4ff;
      font-size: 14px;
      cursor: pointer;
      transition: all 0.2s ease;
      text-align: left;
    }

    .filter-option:hover {
      background: rgba(0, 176, 240, 0.2);
    }

    .filter-option.active {
      background: rgba(0, 176, 240, 0.25);
      color: #00b0f0;
      font-weight: 500;
    }

    .check-icon {
      font-size: 12px;
      color: #00b0f0;
      opacity: 0;
      transition: opacity 0.2s ease;
    }

    .check-icon.visible {
      opacity: 1;
    }

    @media (max-width: 768px) {
      .search-bar {
        flex-direction: column;
      }

      .search-input,
      .search-select {
        border-radius: 8px 8px 0 0;
      }

      .filter-dropdown-btn {
        border-left: 1px solid rgba(0, 176, 240, 0.3);
        border-radius: 0 0 8px 8px;
        width: 100%;
        justify-content: center;
      }

      .filter-dropdown-menu {
        left: 0;
        right: 0;
      }
    }
  `]
})
export class SearchBarComponent implements OnInit {
  @Input() filters: SearchFilter[] = [];
  @Input() defaultFilterKey: string = 'name';
  @Output() searchChange = new EventEmitter<SearchResult>();

  showDropdown = false;
  activeFilter!: SearchFilter;
  allFilters: SearchFilter[] = [];
  searchValue: any = '';

  ngOnInit(): void {
    // Combine all filters
    this.allFilters = this.filters;

    // Set default active filter
    this.activeFilter = this.allFilters.find(f => f.key === this.defaultFilterKey) || this.allFilters[0];
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    const clickedInside = target.closest('.filter-selector');

    if (!clickedInside && this.showDropdown) {
      this.showDropdown = false;
    }
  }

  toggleDropdown(): void {
    this.showDropdown = !this.showDropdown;
  }

  selectFilter(filter: SearchFilter): void {
    this.activeFilter = filter;
    this.searchValue = '';
    this.showDropdown = false;
    this.onSearchChange();
  }

  onSearchChange(): void {
    this.searchChange.emit({
      filterKey: this.activeFilter.key,
      searchValue: this.searchValue
    });
  }

  clearSearch(): void {
    this.searchValue = '';
    this.onSearchChange();
  }
}
