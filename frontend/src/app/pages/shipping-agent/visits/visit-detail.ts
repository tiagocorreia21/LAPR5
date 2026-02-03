import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-visit-detail',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="page">
      <aside class="sidebar">
        <div class="logo">
          <img src="assets/logo_bilbaoport.png" alt="Bilbao Port logo" />
          <div class="brand">
            <span class="org">Bilbao Port</span>
            <span class="role">Shipping Agent</span>
          </div>
        </div>
        <button class="back-button" (click)="goBack()">
          ← Back to Visits
        </button>
      </aside>

      <main class="main-content">
        <div class="language-toggle">
          <a href="#">PT</a> | <a href="#">EN</a>
        </div>

        <section class="content-area">
          <div class="page-header">
            <h1><i class="fa fa-eye"></i> Visit Details</h1>
          </div>

          <div class="placeholder-content">
            <p>Visit Detail View - ID: {{ visitId }}</p>
            <p>This page will display comprehensive visit information.</p>
          </div>
        </section>
      </main>
    </div>
  `,
  styles: [`
    .page { display: flex; height: 100vh; background-color: #f5f7fa; }
    .sidebar { width: 260px; background: rgba(1, 45, 90, 0.85); color: white; padding: 1.5rem; }
    .logo { display: flex; align-items: center; gap: 12px; margin-bottom: 40px; padding-bottom: 24px; border-bottom: 1px solid rgba(255, 255, 255, 0.1); }
    .logo img { width: 48px; height: 48px; border-radius: 8px; }
    .brand { display: flex; flex-direction: column; }
    .org { font-size: 18px; font-weight: 700; }
    .role { font-size: 13px; opacity: 0.8; }
    .back-button { width: 100%; padding: 12px 16px; background-color: rgba(66, 153, 225, 0.2); color: white; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 0.3s ease; }
    .back-button:hover { background-color: rgba(66, 153, 225, 0.4); }
    .main-content { flex: 1; display: flex; flex-direction: column; }
    .language-toggle { position: absolute; top: 20px; right: 32px; }
    .language-toggle a { color: #2d3748; text-decoration: none; font-weight: 600; }
    .content-area { flex: 1; padding: 32px; overflow-y: auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 32px; font-weight: 700; color: #2d3748; margin: 0; display: flex; align-items: center; gap: 12px; }
    .page-header h1 i { color: #0172b1; }
    .placeholder-content { background: white; border-radius: 12px; padding: 40px; text-align: center; box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05); }
    .placeholder-content p { font-size: 18px; color: #718096; margin: 12px 0; }
  `]
})
export class VisitDetailComponent implements OnInit {
  visitId: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.visitId = this.route.snapshot.params['id'] || '';
  }

  goBack(): void {
    this.router.navigate(['/shipping-agent/visits']);
  }
}

