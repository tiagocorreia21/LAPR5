import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

// Visit Status Enum
export enum VisitStatus {
  IN_PROGRESS = 'IN_PROGRESS',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

// Visit Interface
export interface VesselVisit {
  id: string;
  visitNumber: string;
  vessel: {
    name: string;
    imo: string;
    type: string;
  };
  eta: Date;
  etd: Date;
  status: VisitStatus;
  dock?: string;
  manifests: {
    hasImport: boolean;
    hasExport: boolean;
  };
  representative: string;
  lastUpdate: Date;
  rejectionReason?: string;
}

/**
 * Vessel Visits List Component
 * Displays and manages vessel visit notifications for shipping agents
 * Follows Port Authority design patterns
 */
@Component({
  selector: 'app-visits-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './visits-list-new.html',
  styleUrls: ['./visits-list-new.scss']
})
export class VisitsListComponent implements OnInit {
  // Make Math and VisitStatus available in template
  Math = Math;
  VisitStatus = VisitStatus;

  // View state
  loading = false;
  errorMessage = '';
  successMessage = '';

  // Visits data
  visits: VesselVisit[] = [];
  filteredVisits: VesselVisit[] = [];

  // Status counters
  statusCounters = {
    inProgress: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  };

  // Filter state
  filters = {
    search: '',
    statuses: [] as VisitStatus[],
    dateFrom: '',
    dateTo: '',
    representative: '',
    manifestType: '' // 'import', 'export', 'none', ''
  };

  // Dropdown states
  showActionsMenu: { [key: string]: boolean } = {};
  selectedVisit: VesselVisit | null = null;
  showRejectionModal = false;

  // Available representatives (mock data)
  representatives = [
    'João Silva',
    'Maria Santos',
    'Pedro Costa',
    'Ana Rodrigues'
  ];

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalPages = 1;

  constructor(
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadVisits();
  }

  loadVisits(): void {
    this.loading = true;
    this.errorMessage = '';

    // Mock data - replace with actual API call
    setTimeout(() => {
      this.visits = this.generateMockVisits();
      this.applyFilters();
      this.updateStatusCounters();
      this.loading = false;
      this.cdr.detectChanges();
    }, 800);
  }

  generateMockVisits(): VesselVisit[] {
    const statuses = [VisitStatus.IN_PROGRESS, VisitStatus.PENDING, VisitStatus.APPROVED, VisitStatus.REJECTED];
    const vesselTypes = ['Container', 'Bulk Carrier', 'Tanker', 'General Cargo'];
    const docks = ['A1', 'A2', 'B1', 'B2', 'C1'];

    return Array.from({ length: 25 }, (_, i) => ({
      id: `v-${i + 1}`,
      visitNumber: `VIS-2025-${String(i + 1).padStart(4, '0')}`,
      vessel: {
        name: `MV ${['Ocean Star', 'Pacific Wind', 'Atlantic Wave', 'Northern Light', 'Southern Cross'][i % 5]}`,
        imo: `IMO${9000000 + i}`,
        type: vesselTypes[i % vesselTypes.length]
      },
      eta: new Date(Date.now() + (i - 12) * 24 * 60 * 60 * 1000),
      etd: new Date(Date.now() + (i - 10) * 24 * 60 * 60 * 1000),
      status: statuses[i % statuses.length],
      dock: i % 4 === 0 ? docks[i % docks.length] : undefined,
      manifests: {
        hasImport: i % 3 !== 0,
        hasExport: i % 2 === 0
      },
      representative: this.representatives[i % this.representatives.length],
      lastUpdate: new Date(Date.now() - i * 60 * 60 * 1000),
      rejectionReason: i % 4 === 3 ? 'Documentation incomplete' : undefined
    }));
  }

  applyFilters(): void {
    let result = [...this.visits];

    // Search filter
    if (this.filters.search) {
      const search = this.filters.search.toLowerCase();
      result = result.filter(v =>
        v.visitNumber.toLowerCase().includes(search) ||
        v.vessel.name.toLowerCase().includes(search) ||
        v.vessel.imo.toLowerCase().includes(search)
      );
    }

    // Status filter
    if (this.filters.statuses.length > 0) {
      result = result.filter(v => this.filters.statuses.includes(v.status));
    }

    // Date filter
    if (this.filters.dateFrom) {
      const fromDate = new Date(this.filters.dateFrom);
      result = result.filter(v => new Date(v.eta) >= fromDate);
    }
    if (this.filters.dateTo) {
      const toDate = new Date(this.filters.dateTo);
      result = result.filter(v => new Date(v.eta) <= toDate);
    }

    // Representative filter
    if (this.filters.representative) {
      result = result.filter(v => v.representative === this.filters.representative);
    }

    // Manifest filter
    if (this.filters.manifestType === 'import') {
      result = result.filter(v => v.manifests.hasImport);
    } else if (this.filters.manifestType === 'export') {
      result = result.filter(v => v.manifests.hasExport);
    } else if (this.filters.manifestType === 'none') {
      result = result.filter(v => !v.manifests.hasImport && !v.manifests.hasExport);
    }

    this.filteredVisits = result;
    this.totalPages = Math.ceil(result.length / this.itemsPerPage);
    this.currentPage = 1;
  }

  updateStatusCounters(): void {
    this.statusCounters = {
      inProgress: this.visits.filter(v => v.status === VisitStatus.IN_PROGRESS).length,
      pending: this.visits.filter(v => v.status === VisitStatus.PENDING).length,
      approved: this.visits.filter(v => v.status === VisitStatus.APPROVED).length,
      rejected: this.visits.filter(v => v.status === VisitStatus.REJECTED).length
    };
  }

  get paginatedVisits(): VesselVisit[] {
    const start = (this.currentPage - 1) * this.itemsPerPage;
    const end = start + this.itemsPerPage;
    return this.filteredVisits.slice(start, end);
  }

  // Filter methods
  toggleStatusFilter(status: VisitStatus): void {
    const index = this.filters.statuses.indexOf(status);
    if (index > -1) {
      this.filters.statuses.splice(index, 1);
    } else {
      this.filters.statuses.push(status);
    }
    this.applyFilters();
  }

  clearFilters(): void {
    this.filters = {
      search: '',
      statuses: [],
      dateFrom: '',
      dateTo: '',
      representative: '',
      manifestType: ''
    };
    this.applyFilters();
  }

  // Action methods
  createNewVisit(): void {
    this.router.navigate(['/shipping-agent/visits/new']);
  }

  editVisit(visit: VesselVisit): void {
    this.router.navigate(['/shipping-agent/visits/edit', visit.id]);
  }

  viewVisit(visit: VesselVisit): void {
    this.router.navigate(['/shipping-agent/visits', visit.id]);
  }

  submitVisit(visit: VesselVisit): void {
    if (confirm(`Submit visit ${visit.visitNumber} for approval?`)) {
      this.successMessage = `Visit ${visit.visitNumber} submitted successfully!`;
      setTimeout(() => this.successMessage = '', 3000);
      // API call here
    }
    this.closeActionsMenu(visit.id);
  }

  withdrawVisit(visit: VesselVisit): void {
    if (confirm(`Withdraw visit ${visit.visitNumber}?`)) {
      this.successMessage = `Visit ${visit.visitNumber} withdrawn successfully!`;
      setTimeout(() => this.successMessage = '', 3000);
      // API call here
    }
    this.closeActionsMenu(visit.id);
  }

  duplicateVisit(visit: VesselVisit): void {
    this.router.navigate(['/shipping-agent/visits/duplicate', visit.id]);
    this.closeActionsMenu(visit.id);
  }

  deleteVisit(visit: VesselVisit): void {
    if (confirm(`Are you sure you want to delete visit ${visit.visitNumber}?`)) {
      this.successMessage = `Visit ${visit.visitNumber} deleted successfully!`;
      setTimeout(() => this.successMessage = '', 3000);
      // API call here
    }
    this.closeActionsMenu(visit.id);
  }

  viewRejectionReason(visit: VesselVisit): void {
    this.selectedVisit = visit;
    this.showRejectionModal = true;
    this.closeActionsMenu(visit.id);
  }

  closeRejectionModal(): void {
    this.showRejectionModal = false;
    this.selectedVisit = null;
  }

  correctAndEdit(visit: VesselVisit): void {
    this.router.navigate(['/shipping-agent/visits/edit', visit.id]);
    this.closeActionsMenu(visit.id);
  }

  // UI methods
  toggleActionsMenu(visitId: string): void {
    this.showActionsMenu[visitId] = !this.showActionsMenu[visitId];
  }

  closeActionsMenu(visitId: string): void {
    this.showActionsMenu[visitId] = false;
  }

  getStatusBadgeClass(status: VisitStatus): string {
    const classes: { [key in VisitStatus]: string } = {
      [VisitStatus.IN_PROGRESS]: 'badge-in-progress',
      [VisitStatus.PENDING]: 'badge-pending',
      [VisitStatus.APPROVED]: 'badge-approved',
      [VisitStatus.REJECTED]: 'badge-rejected'
    };
    return classes[status];
  }

  getStatusLabel(status: VisitStatus): string {
    const labels: { [key in VisitStatus]: string } = {
      [VisitStatus.IN_PROGRESS]: 'In Progress',
      [VisitStatus.PENDING]: 'Pending',
      [VisitStatus.APPROVED]: 'Approved',
      [VisitStatus.REJECTED]: 'Rejected'
    };
    return labels[status];
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - new Date(date).getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  }

  // Pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  get pageNumbers(): number[] {
    const pages: number[] = [];
    for (let i = 1; i <= this.totalPages; i++) {
      pages.push(i);
    }
    return pages;
  }

  goBack(): void {
    this.router.navigate(['/shipping-agent']);
  }
}

