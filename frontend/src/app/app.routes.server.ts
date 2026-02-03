import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Routes that can be prerendered (no browser-only features)
  {
    path: '',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'login',
    renderMode: RenderMode.Prerender
  },
  {
    path: 'auth0-demo',
    renderMode: RenderMode.Client // Uses Auth0
  },

  // Protected routes - use CSR (require Auth0)
  {
    path: 'admin',
    renderMode: RenderMode.Client
  },
  {
    path: 'admin/**',
    renderMode: RenderMode.Client
  },
  {
    path: 'port-authority',
    renderMode: RenderMode.Client
  },
  {
    path: 'port-authority/**',
    renderMode: RenderMode.Client
  },
  {
    path: 'logistics-operator',
    renderMode: RenderMode.Client
  },
  {
    path: 'logistics-operator/**',
    renderMode: RenderMode.Client
  },
  {
    path: 'shipping-agent',
    renderMode: RenderMode.Client
  },
  {
    path: 'shipping-agent/**',
    renderMode: RenderMode.Client
  },

  // Routes with browser-only features
  {
    path: 'cube',
    renderMode: RenderMode.Client // Uses Three.js
  },

  // Main layout routes - use CSR for safety
  {
    path: 'dashboard',
    renderMode: RenderMode.Client
  },
  {
    path: 'profile',
    renderMode: RenderMode.Client
  },
  {
    path: 'users',
    renderMode: RenderMode.Client
  },
  {
    path: 'docks',
    renderMode: RenderMode.Client
  },
  {
    path: 'settings',
    renderMode: RenderMode.Client
  },
  {
    path: 'vessel-types',
    renderMode: RenderMode.Client
  },
  {
    path: 'vessels',
    renderMode: RenderMode.Client
  },
  {
    path: 'storage-areas',
    renderMode: RenderMode.Client
  },
  {
    path: 'shipping-agents',
    renderMode: RenderMode.Client
  },
  {
    path: 'agent-representatives',
    renderMode: RenderMode.Client
  },
  {
    path: 'vessel-notifications',
    renderMode: RenderMode.Client
  },
  {
    path: 'staff',
    renderMode: RenderMode.Client
  },

  // Default - use CSR for any unmatched routes
  {
    path: '**',
    renderMode: RenderMode.Client
  }
];
